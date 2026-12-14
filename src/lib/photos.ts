import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import { join } from 'node:path';
import sharp from 'sharp';

const files = import.meta.glob<{ default: ImageMetadata }>(
  '/sports/*/images/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG}',
  { eager: true },
);

export interface Photo {
  src: ImageMetadata;
  /** Kích thước sau khi bỏ dải đen. */
  width: number;
  height: number;
}

/**
 * Ảnh chụp màn hình điện thoại hay có dải đen trên dưới (hoặc hai bên).
 * Trả về phần dải dày hơn ở mỗi chiều, tính theo tỉ lệ 0..0.5, để cắt đều hai phía.
 */
async function blackBars(path: string) {
  const { data, info } = await sharp(path)
    .rotate()
    .resize(400, 400, { fit: 'inside' })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const black = (x: number, y: number) => data[(y * w + x) * info.channels] <= 10;
  const range = (n: number) => Array.from({ length: n }, (_, i) => i);
  const row = (y: number) => range(w).every((x) => black(x, y));
  const column = (x: number) => range(h).every((y) => black(x, y));
  const depth = (line: (i: number) => boolean, n: number) => {
    const limit = Math.floor(n * 0.4);
    let a = 0;
    let b = 0;
    while (a < limit && line(a)) a++;
    while (b < limit && line(n - 1 - b)) b++;
    // Dưới 2% thường chỉ là mép tối của ảnh; thêm 1 điểm để bỏ hết viền nhòe.
    const bar = Math.max(a, b);
    return bar / n < 0.02 ? 0 : (bar + 1) / n;
  };
  return { x: depth(column, w), y: depth(row, h) };
}

export async function photosOf(id: string): Promise<Photo[]> {
  const own = Object.entries(files)
    .filter(([path]) => path.startsWith(`/sports/${id}/`))
    .sort(([a], [b]) => a.localeCompare(b));
  return Promise.all(
    own.map(async ([path, { default: src }]) => {
      const bars = await blackBars(join(process.cwd(), path));
      return {
        src,
        width: Math.round(src.width * (1 - 2 * bars.x)),
        height: Math.round(src.height * (1 - 2 * bars.y)),
      };
    }),
  );
}

/** Link ảnh đã cắt dải đen, rộng tối đa maxWidth. */
export async function photoUrl({ src, width, height }: Photo, maxWidth: number) {
  const scale = Math.min(1, maxWidth / width);
  const image = await getImage({
    src,
    width: Math.round(width * scale),
    height: Math.round(height * scale),
    fit: 'cover',
  });
  return image.src;
}
