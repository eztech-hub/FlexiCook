const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');

const root = path.resolve(__dirname, '..');
const catalogPath = path.join(root, 'src', 'data', 'globalRecipes.ts');
const stagingDir = path.join(root, '.photo-staging');
const userAgent = 'FlexiCookCatalog/1.0 (https://github.com/eztech-hub/FlexiCook)';
const concurrency = 2;

const articleOverrides = {
  'arepas-reina-pepiada': 'Arepa',
  'argentine-beef-empanadas': 'Empanada',
  'baked-macaroni-cheese': 'Macaroni and cheese',
  'bbq-pulled-pork': 'Pulled pork',
  'beef-chili': 'Chili con carne',
  'brazilian-moqueca': 'Moqueca',
  'beef-broccoli': 'Beef and broccoli',
  'buttermilk-pancakes': 'Pancake',
  'chicken-suya': 'Suya',
  'chicken-fesenjan': 'Fesenjan',
  'cajun-jambalaya': 'Jambalaya',
  'classic-cheeseburger': 'Cheeseburger',
  'classic-ceviche': 'Ceviche',
  'classic-meatloaf': 'Meatloaf',
  'chimichurri-steak': 'Steak chimichurri',
  'colombian-sancocho': 'Sancocho',
  'cuban-black-beans-rice': 'Moros y Cristianos food',
  'cuban-ropa-vieja': 'Ropa vieja',
  'fresh-spring-rolls': 'Gỏi cuốn',
  'georgian-khachapuri': 'Khachapuri',
  'georgian-khinkali': 'Khinkali',
  'gnocchi-pomodoro': 'Gnocchi',
  'greek-moussaka': 'Moussaka',
  'guacamole': 'Guacamole',
  'hawaiian-loco-moco': 'Loco moco',
  'lebanese-tabbouleh': 'Tabbouleh',
  'malaysian-laksa': 'Laksa',
  'maori-boil-up': 'Boil up',
  'nigerian-jollof-rice': 'Jollof rice',
  'pakistani-chicken-karahi': 'Chicken karahi',
  'peruvian-lomo-saltado': 'Lomo saltado',
  'pesto-genovese-pasta': 'Pesto alla Genovese',
  'puerto-rican-arroz-con-gandules': 'Arroz con gandules',
  'pork-dumplings': 'Jiaozi',
  'south-african-bobotie': 'Bobotie',
  'spanish-paella': 'Paella',
  'swiss-cheese-fondue': 'Fondue',
  'thai-basil-chicken': 'Phat kaphrao',
  'thai-green-curry': 'Green curry',
  'trinidadian-chickpea-doubles': 'Doubles food',
  'vietnamese-pho': 'Pho',
  'west-african-groundnut-stew': 'Peanut stew',
};

const photoSearchOverrides = {
  'arepas-reina-pepiada': 'reina pepiada arepa chicken avocado',
  'banh-mi': 'Vietnamese banh mi sandwich',
  'beef-birria': 'birria',
  'beef-gyudon': 'gyudon beef bowl',
  'beef-rendang': 'beef rendang plated rice',
  'brazilian-feijoada': 'Brazilian feijoada plate',
  'butter-chicken': 'butter chicken',
  'canadian-poutine': 'poutine fries cheese curds gravy',
  'char-siu': 'char siu',
  'chicken-teriyaki': 'chicken teriyaki rice',
  'dal-tadka': 'dal tadka',
  'egusi-soup': 'egusi soup',
  'fattoush': 'fattoush',
  'fish-and-chips': 'fish and chips plate',
  'georgian-khachapuri': 'Adjarian khachapuri',
  'gnocchi-pomodoro': 'gnocchi tomato sauce',
  'goan-fish-curry': 'Goan fish curry',
  'japanese-curry': 'Japanese curry rice',
  'kimchi-jjigae': 'kimchi jjigae',
  'kofta-kebabs': 'kofta kebab dish meat',
  'mujadara': 'mujadara rice lentils',
  'pesto-genovese-pasta': 'pasta al pesto',
  'ratatouille': 'ratatouille',
  'spanakopita': 'spanakopita',
  'swedish-meatballs': 'Swedish meatballs cream sauce',
  'ukrainian-borscht': 'borscht soup',
};

const preferredFiles = {
  'kofta-kebabs': 'Grilled Kefta Skewers.jpg',
  'mujadara': 'Liat Portal for Foodie Disorder - Mujaddara.jpg',
  'spanakopita': 'Spanakopita - Kouzina 2025-01-27.jpg',
};

const rejectedSourceFiles = new Set([
  'Arepitas_Food_Macro.jpg',
  'Bánh mì cá sấu (Crocodile bread).jpg',
  'Beef birria burrito with sauces to taste.jpg',
  'Japanese curry with shredded beef of Nakau.JPG',
  'Rendang_daging_sapi_asli_Padang.JPG',
  'Brazilian food Feijoada.jpg',
  'Butter_Chicken_&_Butter_Naan_-_Home_-_Chandigarh_-_India_-_0006.jpg',
  'Pierogi Poutine.jpg',
  'Char Siu by daxiang stef.jpg',
  '22nd_June_2012_Teriyaki_Duck.jpg',
  '3_types_of_lentil.png',
  'Yellow garri (Eba) (cropped).jpg',
  'Fattoush.jpg',
  'Fish and Chips - geograph.org.uk - 601700.jpg',
  'Old_Tbilisi,_Georgian_khachapuri,_Georgia.jpg',
  'Gnocchi_di_ricotta_burro_e_salvia.jpg',
  'Goan fish curry preparation, underway.jpg',
  'Curry Beef Pepper Rice.jpg',
  'Korean.food-Bibimbap.Kimchi.Jjigae.Banchan.jpg',
  'Nargisi Kofta.JPG',
  'Mujaddara.jpg',
  'BasilPesto.JPG',
  "Tian à la ratatouille et tranche d'agneau.jpg",
  '2010 Greek Fest 060.JPG',
  'Soup_with_meatballs-01.jpg',
  'Червоний український борщ (Ukrainian borsch).jpg',
  'Feijoada 01.jpg',
  'Nigerian egusi soup, okra soup, catfish stew, and cooked pepper mix.jpg',
  'Adjarian khachapuri on a wooden tray.jpg',
  "Best 'Crab Curry & Rice' East of Suez in Mumbai.Goan style.Cooked by Miss Sabina.Dias.JPG",
  'Kofta or Kebab^ - geograph.org.uk - 3443200.jpg',
  'Liat Portal for Foodie Disorder - Roasted Chicken with Mujadara and Israeli Salad.jpg',
  'Trenette Col Pesto Genovese.jpg',
  'Spanakopita (spinach pie).jpg',
  'Ukrainian borscht ingredients.jpg',
]);

const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

const fetchWithRetry = async (url, options = {}) => {
  for (let attempt = 0; attempt < 7; attempt += 1) {
    const response = await fetch(url, options);
    if (response.ok || (response.status !== 429 && response.status < 500)) return response;
    const retryAfter = Number(response.headers.get('retry-after')) * 1000;
    await sleep(Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : 1500 * (attempt + 1));
  }
  return fetch(url, options);
};

const rejectedTerms = /\b(ai[- ]generated|artificial intelligence|midjourney|stable diffusion|dall[-· ]?e|illustration|drawing|diagram|logo|icon|map|poster|painting|advertisement)\b/i;

const stripHtml = (value = '') => value
  .replace(/<br\s*\/?>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/&quot;/g, '"')
  .replace(/&#0?39;/g, "'")
  .replace(/\s+/g, ' ')
  .trim();

const api = async (host, params) => {
  const url = new URL(`https://${host}/w/api.php`);
  Object.entries({ action: 'query', format: 'json', origin: '*', ...params })
    .forEach(([key, value]) => url.searchParams.set(key, String(value)));
  const response = await fetchWithRetry(url, { headers: { 'User-Agent': userAgent } });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.json();
};

const pagesOf = (payload) => Object.values(payload.query?.pages ?? {});

const licenseIsReusable = (metadata) => {
  const name = stripHtml(metadata?.LicenseShortName?.value);
  return /^(CC0|CC BY(?:-SA)?(?: |$)|Public domain|PD)/i.test(name);
};

const metadataLooksPhotographic = (metadata, filename) => {
  const combined = [
    filename,
    metadata?.ImageDescription?.value,
    metadata?.Categories?.value,
    metadata?.Credit?.value,
  ].map(stripHtml).join(' ');
  return !rejectedTerms.test(combined);
};

const fileInfo = async (host, filename) => {
  const payload = await api(host, {
    titles: `File:${filename}`,
    prop: 'imageinfo',
    iiprop: 'url|size|mime|extmetadata',
    iiurlwidth: 1600,
  });
  const page = pagesOf(payload)[0];
  const info = page?.imageinfo?.[0];
  if (!info || !licenseIsReusable(info.extmetadata) || !metadataLooksPhotographic(info.extmetadata, filename)) return null;
  if (!/^image\/(jpeg|png|webp)$/i.test(info.mime ?? '')) return null;
  return { filename, info };
};

const normalizedWords = (value) => stripHtml(value).toLowerCase()
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((word) => word.length > 2);

const titleScore = (wanted, candidate) => {
  const desired = new Set(normalizedWords(wanted));
  const actual = new Set(normalizedWords(candidate));
  let score = 0;
  desired.forEach((word) => { if (actual.has(word)) score += 3; });
  if (stripHtml(candidate).toLowerCase() === stripHtml(wanted).toLowerCase()) score += 20;
  if (/list of|disambiguation/i.test(candidate)) score -= 30;
  return score;
};

const articleCandidate = async (recipe) => {
  const wanted = articleOverrides[recipe.id] ?? recipe.title;
  const payload = await api('en.wikipedia.org', {
    generator: 'search',
    gsrsearch: `intitle:"${wanted}"`,
    gsrnamespace: 0,
    gsrlimit: 8,
    prop: 'pageimages|info',
    piprop: 'name|original',
    inprop: 'url',
  });
  const candidates = pagesOf(payload)
    .filter((page) => page.pageimage)
    .sort((a, b) => titleScore(wanted, b.title) - titleScore(wanted, a.title));
  for (const page of candidates) {
    const file = await fileInfo('en.wikipedia.org', page.pageimage);
    if (file) return { ...file, articleTitle: page.title, articleUrl: page.fullurl, searchMethod: 'Wikipedia article' };
  }
  return null;
};

const commonsCandidate = async (recipe) => {
  const wanted = photoSearchOverrides[recipe.id] ?? articleOverrides[recipe.id] ?? recipe.title;
  const payload = await api('commons.wikimedia.org', {
    generator: 'search',
    gsrsearch: wanted,
    gsrnamespace: 6,
    gsrlimit: 15,
    prop: 'imageinfo',
    iiprop: 'url|size|mime|extmetadata',
    iiurlwidth: 1600,
  });
  const pages = pagesOf(payload)
    .filter((page) => page.imageinfo?.[0])
    .sort((a, b) => titleScore(wanted, b.title) - titleScore(wanted, a.title));
  for (const page of pages) {
    const info = page.imageinfo[0];
    const filename = page.title.replace(/^File:/, '');
    if (rejectedSourceFiles.has(filename)) continue;
    if (!licenseIsReusable(info.extmetadata) || !metadataLooksPhotographic(info.extmetadata, filename)) continue;
    if (!/^image\/(jpeg|png|webp)$/i.test(info.mime ?? '')) continue;
    return { filename, info, articleTitle: null, articleUrl: null, searchMethod: 'Wikimedia Commons search' };
  }
  return null;
};

const sourceRecipe = async (recipe) => {
  let selected = null;
  if (preferredFiles[recipe.id]) {
    const preferred = await fileInfo('commons.wikimedia.org', preferredFiles[recipe.id]);
    if (preferred) selected = { ...preferred, articleTitle: null, articleUrl: null, searchMethod: 'Curated Wikimedia Commons file' };
  }
  selected ??= photoSearchOverrides[recipe.id]
    ? await commonsCandidate(recipe)
    : await articleCandidate(recipe) ?? await commonsCandidate(recipe);
  if (!selected) return { recipeId: recipe.id, recipeTitle: recipe.title, status: 'missing' };

  const { info } = selected;
  const downloadUrl = info.thumburl ?? info.url;
  await sleep(750);
  const response = await fetchWithRetry(downloadUrl, { headers: { 'User-Agent': userAgent } });
  if (!response.ok) throw new Error(`${response.status} downloading ${downloadUrl}`);
  const input = Buffer.from(await response.arrayBuffer());
  const outputPath = path.join(stagingDir, `${recipe.id}.webp`);
  await sharp(input).rotate().resize(960, 640, { fit: 'cover', position: 'attention' }).webp({ quality: 84 }).toFile(outputPath);

  const metadata = info.extmetadata ?? {};
  return {
    recipeId: recipe.id,
    recipeTitle: recipe.title,
    status: 'ready',
    localFile: `assets/images/recipes/global/${recipe.id}.webp`,
    sourceFile: selected.filename,
    sourceFileUrl: info.descriptionurl,
    sourceArticleTitle: selected.articleTitle,
    sourceArticleUrl: selected.articleUrl,
    creator: stripHtml(metadata.Artist?.value) || 'Unknown creator',
    credit: stripHtml(metadata.Credit?.value) || null,
    license: stripHtml(metadata.LicenseShortName?.value),
    licenseUrl: stripHtml(metadata.LicenseUrl?.value) || null,
    searchMethod: selected.searchMethod,
    originalWidth: info.width,
    originalHeight: info.height,
  };
};

const main = async () => {
  const catalog = await fs.readFile(catalogPath, 'utf8');
  const recipes = [...catalog.matchAll(/id: '([^']+)', title: '([^']+)'[^\n]+cuisine: \[([^\]]+)\]/g)]
    .map((match) => ({ id: match[1], title: match[2], cuisine: match[3].replaceAll("'", '').split(',')[0].trim() }));
  if (recipes.length !== 150) throw new Error(`Expected 150 recipes, found ${recipes.length}`);

  const resolvedStaging = path.resolve(stagingDir);
  if (!resolvedStaging.startsWith(`${root}${path.sep}`) || path.basename(resolvedStaging) !== '.photo-staging') {
    throw new Error(`Refusing to clear unsafe staging path: ${resolvedStaging}`);
  }
  const resume = process.argv.includes('--resume');
  let previous = [];
  if (resume) {
    try {
      previous = JSON.parse(await fs.readFile(path.join(stagingDir, 'photo-credits.json'), 'utf8'));
    } catch {
      previous = [];
    }
  } else {
    await fs.rm(resolvedStaging, { recursive: true, force: true });
  }
  await fs.mkdir(stagingDir, { recursive: true });
  const previousById = new Map(previous.map((result) => [result.recipeId, result]));
  const results = recipes.map((recipe) => previousById.get(recipe.id));
  let next = 0;
  const worker = async () => {
    while (next < recipes.length) {
      const index = next++;
      const recipe = recipes[index];
      if (results[index]?.status === 'ready') continue;
      try {
        results[index] = await sourceRecipe(recipe);
      } catch (error) {
        results[index] = { recipeId: recipe.id, recipeTitle: recipe.title, status: 'error', error: String(error) };
      }
      process.stdout.write(`${index + 1}/150 ${recipe.id}: ${results[index].status}\n`);
    }
  };
  await Promise.all(Array.from({ length: concurrency }, worker));
  await fs.writeFile(path.join(stagingDir, 'photo-credits.json'), `${JSON.stringify(results, null, 2)}\n`);
  const ready = results.filter((result) => result.status === 'ready').length;
  console.log(`Ready ${ready}/150; review ${path.join(stagingDir, 'photo-credits.json')}`);
  if (ready !== 150) process.exitCode = 2;
};

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
