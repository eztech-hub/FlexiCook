import { z } from 'zod';

export const savedPostPlatformSchema = z.enum(['instagram', 'tiktok', 'youtube', 'web']);
export type SavedPostPlatform = z.infer<typeof savedPostPlatformSchema>;

export const savedPostSchema = z.object({
  id: z.string().min(1),
  url: z.string().url(),
  canonicalUrl: z.string().url(),
  platform: savedPostPlatformSchema,
  title: z.string().min(1),
  description: z.string().optional(),
  thumbnailUrl: z.string().url().optional(),
  creator: z.string().optional(),
  savedAt: z.string(),
});

export type SavedPost = z.infer<typeof savedPostSchema>;

const trackingParameters = [
  'fbclid',
  'gclid',
  'igsh',
  'igshid',
  'mc_cid',
  'mc_eid',
  'utm_campaign',
  'utm_content',
  'utm_medium',
  'utm_source',
  'utm_term',
];

export const normalizeSavedPostUrl = (value: string): string => {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    throw new Error('Enter a complete post URL beginning with https://');
  }
  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('Only public http and https post links can be saved.');
  }
  url.hash = '';
  trackingParameters.forEach((parameter) => url.searchParams.delete(parameter));
  return url.toString();
};

export const detectSavedPostPlatform = (value: string): SavedPostPlatform => {
  const host = new URL(value).hostname.toLowerCase();
  if (host === 'instagram.com' || host.endsWith('.instagram.com')) return 'instagram';
  if (host === 'tiktok.com' || host.endsWith('.tiktok.com')) return 'tiktok';
  if (
    host === 'youtube.com' ||
    host.endsWith('.youtube.com') ||
    host === 'youtu.be' ||
    host.endsWith('.youtu.be')
  ) {
    return 'youtube';
  }
  return 'web';
};

const fallbackTitles: Record<SavedPostPlatform, string> = {
  instagram: 'Instagram post',
  tiktok: 'TikTok post',
  youtube: 'YouTube video',
  web: 'Saved link',
};

export const createSavedPost = ({
  url,
  title,
  description,
  thumbnailUrl,
  creator,
}: {
  url: string;
  title?: string;
  description?: string;
  thumbnailUrl?: string;
  creator?: string;
}): SavedPost => {
  const canonicalUrl = normalizeSavedPostUrl(url);
  const platform = detectSavedPostPlatform(canonicalUrl);
  return savedPostSchema.parse({
    id: `post-${Date.now()}`,
    url: canonicalUrl,
    canonicalUrl,
    platform,
    title: title?.trim() || fallbackTitles[platform],
    description: description?.trim() || undefined,
    thumbnailUrl: thumbnailUrl?.trim() || undefined,
    creator: creator?.trim() || undefined,
    savedAt: new Date().toISOString(),
  });
};
