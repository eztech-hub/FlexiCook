import { z } from 'zod';
import type { SavedPost } from '@/domain/savedPost';
import { createSavedPost, normalizeSavedPostUrl } from '@/domain/savedPost';
import { runtimeConfig } from '@/config/runtime';

const previewResponseSchema = z.object({
  preview: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    thumbnailUrl: z.string().url().optional(),
    creator: z.string().optional(),
  }),
});

export type SavedPostPreviewResult = {
  post: SavedPost;
  warning?: string;
};

export class LocalPostPreviewService {
  constructor(private readonly endpoint = runtimeConfig.localImportEndpoint) {}

  async fromUrl(value: string): Promise<SavedPostPreviewResult> {
    const url = normalizeSavedPostUrl(value);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15_000);
    try {
      const response = await fetch(`${this.endpoint}/preview`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
        signal: controller.signal,
      });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          payload && typeof payload === 'object' && 'error' in payload && typeof payload.error === 'string'
            ? payload.error
            : 'The post preview could not be loaded.';
        return {
          post: createSavedPost({ url }),
          warning: `${message} The link was saved without a thumbnail.`,
        };
      }
      const parsed = previewResponseSchema.safeParse(payload);
      if (!parsed.success) {
        return {
          post: createSavedPost({ url }),
          warning: 'The site returned an unreadable preview. The link was saved without a thumbnail.',
        };
      }
      const post = createSavedPost({ url, ...parsed.data.preview });
      return {
        post,
        warning: post.thumbnailUrl
          ? undefined
          : 'This site did not expose a public thumbnail. The link was still saved.',
      };
    } catch (error) {
      const reason =
        error instanceof Error && error.name === 'AbortError'
          ? 'The preview request timed out.'
          : 'The local preview service is unavailable.';
      return {
        post: createSavedPost({ url }),
        warning: `${reason} The link was saved without a thumbnail.`,
      };
    } finally {
      clearTimeout(timeout);
    }
  }
}
