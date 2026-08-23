const dns = require('node:dns').promises;
const net = require('node:net');

const maxRecipePageBytes = 2 * 1024 * 1024;

const isPrivateAddress = (address) => {
  const normalized = address.toLowerCase().replace(/^::ffff:/, '');
  if (net.isIPv4(normalized)) {
    const parts = normalized.split('.').map(Number);
    return (
      parts[0] === 0 ||
      parts[0] === 10 ||
      parts[0] === 127 ||
      (parts[0] === 169 && parts[1] === 254) ||
      (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) ||
      (parts[0] === 192 && parts[1] === 168) ||
      parts[0] >= 224
    );
  }
  return (
    normalized === '::' ||
    normalized === '::1' ||
    normalized.startsWith('fc') ||
    normalized.startsWith('fd') ||
    normalized.startsWith('fe8') ||
    normalized.startsWith('fe9') ||
    normalized.startsWith('fea') ||
    normalized.startsWith('feb')
  );
};

const assertPublicUrl = async (value) => {
  const url = new URL(value);
  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('Only http and https URLs are supported.');
  }
  if (url.username || url.password) {
    throw new Error('URLs containing credentials are not supported.');
  }
  const hostname = url.hostname.toLowerCase();
  if (hostname === 'localhost' || hostname.endsWith('.local')) {
    throw new Error('Local and private URLs are blocked.');
  }
  const addresses = net.isIP(hostname)
    ? [{ address: hostname }]
    : await dns.lookup(hostname, { all: true, verbatim: true });
  if (!addresses.length || addresses.some((entry) => isPrivateAddress(entry.address))) {
    throw new Error('Local and private URLs are blocked.');
  }
  return url;
};

const fetchRecipePage = async (initialUrl) => {
  let current = await assertPublicUrl(initialUrl);
  for (let redirect = 0; redirect < 5; redirect += 1) {
    const response = await fetch(current, {
      redirect: 'manual',
      signal: AbortSignal.timeout(12_000),
      headers: {
        Accept: 'text/html,application/xhtml+xml',
        'User-Agent': 'FlexiCookLocal/1.0 (+local recipe importer)',
      },
    });
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (!location) throw new Error('The recipe page redirected without a destination.');
      current = await assertPublicUrl(new URL(location, current).toString());
      continue;
    }
    if (!response.ok) throw new Error(`The recipe page returned HTTP ${response.status}.`);
    const contentLength = Number(response.headers.get('content-length') || 0);
    if (contentLength > maxRecipePageBytes) {
      throw new Error('The recipe page is too large to import safely.');
    }
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length > maxRecipePageBytes) {
      throw new Error('The recipe page is too large to import safely.');
    }
    return bytes.toString('utf8');
  }
  throw new Error('The recipe page redirected too many times.');
};

const findRecipeNode = (value) => {
  if (!value || typeof value !== 'object') return undefined;
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findRecipeNode(item);
      if (found) return found;
    }
    return undefined;
  }
  const types = Array.isArray(value['@type']) ? value['@type'] : [value['@type']];
  if (types.some((type) => typeof type === 'string' && type.toLowerCase() === 'recipe')) {
    return value;
  }
  for (const nested of Object.values(value)) {
    const found = findRecipeNode(nested);
    if (found) return found;
  }
  return undefined;
};

const extractJsonLdRecipe = (html) => {
  const scriptPattern = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  for (const match of html.matchAll(scriptPattern)) {
    const raw = match[1]
      .trim()
      .replace(/&quot;|&#34;/g, '"')
      .replace(/&#39;|&#x27;/gi, "'")
      .replace(/&amp;/g, '&');
    try {
      const recipe = findRecipeNode(JSON.parse(raw));
      if (recipe) return recipe;
    } catch {
      // Ignore unrelated malformed JSON-LD blocks and keep looking.
    }
  }
  throw new Error(
    'No structured Recipe data was found on this page. Paste the recipe text as a fallback.',
  );
};

const flattenInstructions = (value) => {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(flattenInstructions);
  if (!value || typeof value !== 'object') return [];
  if (typeof value.text === 'string') return [value.text];
  if (value.itemListElement) return flattenInstructions(value.itemListElement);
  return [];
};

const parseDurationMinutes = (value) => {
  if (typeof value !== 'string') return undefined;
  const match = value.match(/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/i);
  if (!match) return undefined;
  return Math.round(
    Number(match[1] || 0) * 1440 +
      Number(match[2] || 0) * 60 +
      Number(match[3] || 0) +
      Number(match[4] || 0) / 60,
  );
};

const firstString = (value) => {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return firstString(value[0]);
  if (value && typeof value === 'object') return firstString(value.url || value.name);
  return undefined;
};

const stringList = (value) => {
  if (Array.isArray(value)) return value.flatMap(stringList).filter(Boolean);
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

const decodeHtml = (value) =>
  value
    .replace(/&quot;|&#34;/gi, '"')
    .replace(/&#39;|&#x27;|&apos;/gi, "'")
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#(\d+);/g, (_match, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_match, code) => String.fromCodePoint(Number.parseInt(code, 16)))
    .replace(/\s+/g, ' ')
    .trim();

const attributesFromTag = (tag) => {
  const attributes = {};
  const pattern = /([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;
  for (const match of tag.matchAll(pattern)) {
    attributes[match[1].toLowerCase()] = decodeHtml(match[2] ?? match[3] ?? match[4] ?? '');
  }
  return attributes;
};

const extractPagePreview = (html, pageUrl) => {
  const metadata = {};
  for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attributes = attributesFromTag(match[0]);
    const key = (attributes.property || attributes.name || '').toLowerCase();
    if (key && attributes.content && metadata[key] === undefined) {
      metadata[key] = attributes.content;
    }
  }
  const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const rawThumbnail =
    metadata['og:image:secure_url'] ||
    metadata['og:image'] ||
    metadata['twitter:image'] ||
    metadata['twitter:image:src'];
  let thumbnailUrl;
  if (rawThumbnail) {
    try {
      const candidate = new URL(rawThumbnail, pageUrl);
      if (['http:', 'https:'].includes(candidate.protocol)) thumbnailUrl = candidate.toString();
    } catch {
      // Keep the bookmark usable even when a page publishes a malformed image URL.
    }
  }
  const hostname = new URL(pageUrl).hostname.replace(/^www\./, '');
  return {
    title: decodeHtml(metadata['og:title'] || metadata['twitter:title'] || titleMatch?.[1] || hostname),
    description: decodeHtml(
      metadata['og:description'] || metadata['twitter:description'] || metadata.description || '',
    ) || undefined,
    thumbnailUrl,
    creator: decodeHtml(metadata.author || metadata['og:site_name'] || hostname) || undefined,
  };
};

const isTikTokHost = (hostname) =>
  hostname === 'tiktok.com' || hostname.endsWith('.tiktok.com');

const tiktokPreviewFromOEmbed = (payload) => {
  if (!payload || typeof payload !== 'object') {
    throw new Error('TikTok returned an unreadable preview.');
  }
  const caption = typeof payload.title === 'string' ? payload.title.trim() : '';
  const creator = typeof payload.author_name === 'string' ? payload.author_name.trim() : '';
  const thumbnailUrl =
    typeof payload.thumbnail_url === 'string' && /^https?:\/\//i.test(payload.thumbnail_url)
      ? payload.thumbnail_url
      : undefined;
  return {
    title: creator ? `${creator} on TikTok` : caption || 'TikTok post',
    description: caption || undefined,
    thumbnailUrl,
    creator: creator || 'TikTok',
  };
};

const fetchTikTokPreview = async (value) => {
  const postUrl = await assertPublicUrl(value);
  if (!isTikTokHost(postUrl.hostname.toLowerCase())) {
    throw new Error('The supplied link is not a TikTok URL.');
  }
  const endpoint = new URL('https://www.tiktok.com/oembed');
  endpoint.searchParams.set('url', postUrl.toString());
  const response = await fetch(endpoint, {
    signal: AbortSignal.timeout(12_000),
    headers: {
      Accept: 'application/json',
      'User-Agent': 'FlexiCookLocal/1.0 (+local saved-post preview)',
    },
  });
  if (!response.ok) throw new Error(`TikTok preview returned HTTP ${response.status}.`);
  return tiktokPreviewFromOEmbed(await response.json());
};

const toDocument = (recipe) => {
  const ingredients = Array.isArray(recipe.recipeIngredient)
    ? recipe.recipeIngredient.filter((item) => typeof item === 'string')
    : [];
  const instructions = flattenInstructions(recipe.recipeInstructions)
    .map((item) => item.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  if (!ingredients.length || !instructions.length) {
    throw new Error('The page has Recipe data, but its ingredients or instructions are incomplete.');
  }
  const servingsText = firstString(recipe.recipeYield);
  const servingsMatch = servingsText?.match(/\d+(?:\.\d+)?/);
  return {
    title: firstString(recipe.name) || 'Imported recipe',
    description: firstString(recipe.description),
    imageUrl: firstString(recipe.image),
    creator: firstString(recipe.author),
    servings: servingsMatch ? Number(servingsMatch[0]) : undefined,
    prepTimeMinutes: parseDurationMinutes(recipe.prepTime),
    cookTimeMinutes: parseDurationMinutes(recipe.cookTime),
    cuisine: stringList(recipe.recipeCuisine),
    tags: [...new Set([...stringList(recipe.recipeCategory), ...stringList(recipe.keywords)])],
    ingredients,
    instructions,
  };
};

const proxyOllama = async (body, ollamaUrl) => {
  if (!body || !Array.isArray(body.messages) || typeof body.model !== 'string') {
    throw new Error('Invalid Ollama request.');
  }
  const response = await fetch(`${ollamaUrl.replace(/\/$/, '')}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: body.model,
      messages: body.messages,
      format: body.format,
      stream: false,
      options: { temperature: 0.2 },
    }),
    signal: AbortSignal.timeout(65_000),
  });
  const payload = await response.json().catch(() => ({ error: 'Ollama returned invalid JSON.' }));
  if (!response.ok) {
    throw new Error(payload.error || `Ollama returned HTTP ${response.status}.`);
  }
  return payload;
};

const handleLocalServiceRequest = async ({
  method,
  pathname,
  body,
  ollamaUrl = process.env.OLLAMA_URL || 'http://127.0.0.1:11434',
}) => {
  try {
    if (method === 'GET' && pathname === '/health') {
      return { status: 200, payload: { status: 'ok', mode: 'local' } };
    }
    if (method === 'POST' && pathname === '/extract') {
      if (!body || typeof body.url !== 'string') throw new Error('A recipe URL is required.');
      const html = await fetchRecipePage(body.url);
      const document = toDocument(extractJsonLdRecipe(html));
      return {
        status: 200,
        payload: {
          document,
          warnings: [
            'Imported locally from the page\u2019s structured Recipe data. Review before saving.',
          ],
        },
      };
    }
    if (method === 'POST' && pathname === '/preview') {
      if (!body || typeof body.url !== 'string') throw new Error('A post URL is required.');
      let postUrl;
      try {
        postUrl = new URL(body.url);
      } catch {
        throw new Error('Enter a complete post URL beginning with https://');
      }
      if (isTikTokHost(postUrl.hostname.toLowerCase())) {
        try {
          return { status: 200, payload: { preview: await fetchTikTokPreview(body.url) } };
        } catch {
          // Fall back to public page metadata for unsupported or unavailable TikTok posts.
        }
      }
      const html = await fetchRecipePage(body.url);
      return {
        status: 200,
        payload: { preview: extractPagePreview(html, body.url) },
      };
    }
    if (method === 'POST' && pathname === '/ollama/chat') {
      return { status: 200, payload: await proxyOllama(body, ollamaUrl) };
    }
    return { status: 404, payload: { error: 'Not found.' } };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'The local service failed.';
    return { status: 400, payload: { error: message } };
  }
};

module.exports = { extractPagePreview, handleLocalServiceRequest, tiktokPreviewFromOEmbed };
