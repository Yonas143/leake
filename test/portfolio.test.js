import { test } from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { portfolioImage, imageLimit } from '../src/portfolio.js';
test('uploads enforce actual format, size and metadata stripping', async () => {
  const img = await sharp({ create: { width: 12, height: 12, channels: 3, background: 'blue' } })
    .withMetadata()
    .jpeg()
    .toBuffer();
  const meta = await sharp(
    await portfolioImage(new File([img], 'private.jpg', { type: 'image/jpeg' })),
  ).metadata();
  assert.equal(meta.format, 'webp');
  assert.equal(meta.exif, undefined);
  await assert.rejects(portfolioImage(new File([img], 'wrong.png', { type: 'image/png' })));
  await assert.rejects(portfolioImage(new File(['<svg/>'], 'not.png', { type: 'image/png' })));
  await assert.rejects(
    portfolioImage(new File([Buffer.alloc(imageLimit + 1)], 'large.jpg', { type: 'image/jpeg' })),
  );
});
