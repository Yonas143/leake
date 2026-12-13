import sharp from 'sharp';

export const imageLimit = 768 * 1024;

export async function portfolioImage(file) {
  const types = new Map([
    ['image/jpeg', 'jpeg'],
    ['image/png', 'png'],
    ['image/webp', 'webp'],
  ]);
  if (!file?.size || file.size > imageLimit || !types.has(file.type)) throw Error('file type or size');
  const input = sharp(Buffer.from(await file.arrayBuffer()), {
    limitInputPixels: 12000000,
    failOn: 'warning',
  });
  const meta = await input.metadata();
  if (meta.format !== types.get(file.type) || (meta.pages ?? 1) > 1) throw Error('invalid image');
  // Re-encode one frame and discard the original filename, EXIF and GPS metadata.
  return input
    .rotate()
    .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();
}

export function workPath(owner, id) {
  return 'portfolio/' + owner + '/' + id + '.webp';
}
