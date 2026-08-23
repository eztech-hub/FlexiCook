import { afterEach, describe, expect, it, vi } from 'vitest';
import { LocalPostPreviewService } from './LocalPostPreviewService';

describe('local saved-post previews', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('creates a deduplicatable Instagram bookmark from public preview metadata', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({
      preview: {
        title: 'Summer pasta from the test kitchen',
        description: 'A quick weeknight dinner.',
        thumbnailUrl: 'https://cdn.example.com/pasta.jpg',
        creator: 'Test Kitchen',
      },
    }), { status: 200, headers: { 'Content-Type': 'application/json' } })));

    const result = await new LocalPostPreviewService('http://127.0.0.1:8787').fromUrl(
      'https://www.instagram.com/p/example/?utm_source=share&igsh=tracking#comments',
    );

    expect(result.warning).toBeUndefined();
    expect(result.post).toMatchObject({
      platform: 'instagram',
      title: 'Summer pasta from the test kitchen',
      thumbnailUrl: 'https://cdn.example.com/pasta.jpg',
      canonicalUrl: 'https://www.instagram.com/p/example/',
    });
  });

  it('still saves a valid link when its public preview is blocked', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(
      JSON.stringify({ error: 'The page returned HTTP 403.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } },
    )));

    const result = await new LocalPostPreviewService('http://127.0.0.1:8787').fromUrl(
      'https://www.tiktok.com/@cook/video/123',
    );

    expect(result.post).toMatchObject({ platform: 'tiktok', title: 'TikTok post' });
    expect(result.post.thumbnailUrl).toBeUndefined();
    expect(result.warning).toContain('saved without a thumbnail');
  });
});
