import { getCollection, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { iconSvg } from './icons';
import { STATUS } from './status';

export const TOTAL = 100;
export const REPO = 'https://github.com/khoaphunsonac/100-sports';

export type Sport = CollectionEntry<'sports'> & { number: number };

/** Số thứ tự lấy từ tên thư mục (001-gym là môn số 1) nên không phải ghi lại trong file. */
export async function getSports(): Promise<Sport[]> {
  const sports = (await getCollection('sports'))
    .map((s) => ({ ...s, number: Number(s.id.slice(0, 3)) }))
    .sort((a, b) => a.number - b.number);

  const seen = new Map<number, string>();
  for (const { number, id } of sports) {
    if (number < 1 || number > TOTAL) throw new Error(`sports/${id}: số thứ tự phải từ 001 đến ${TOTAL}.`);
    if (seen.has(number)) throw new Error(`Trùng số thứ tự: sports/${seen.get(number)} và sports/${id}.`);
    seen.set(number, id);
  }
  return sports;
}

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const homeUrl = `${base}/`;
export const sportUrl = (s: Sport) => `${base}/mon/${s.id}/`;
export const pad = (n: number) => String(n).padStart(3, '0');

// Ngày trong YAML là nửa đêm UTC, phải hiển thị theo UTC để không lệch ngày.
export const formatDate = (d: Date) =>
  d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });

export const iconOf = (s: Sport) => iconSvg(s.data.icon, s.id);

const files = import.meta.glob<{ default: ImageMetadata }>(
  '/sports/*/images/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG}',
  { eager: true },
);
export const imagesOf = (id: string) =>
  Object.entries(files)
    .filter(([path]) => path.startsWith(`/sports/${id}/`))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, m]) => m.default);

export function youtubeEmbed(url: string) {
  const u = new URL(url);
  const host = u.hostname.replace(/^(www|m)\./, '');
  let id: string | null | undefined;
  if (host === 'youtu.be') id = u.pathname.slice(1);
  else if (host === 'youtube.com')
    id = u.searchParams.get('v') ?? u.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)/)?.[1];
  return id && /^[\w-]{6,}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : undefined;
}

export const searchUrl = (q: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
export const mapUrl = (p: Sport['data']['places'][number]) => p.maps ?? searchUrl(`${p.name}, TP.HCM`);

/** Dữ liệu gọn của một môn, gửi xuống trình duyệt cho danh sách và ngăn xem nhanh. */
export function summarize(s: Sport) {
  const { name, category, description, tip, status, date, gear, places } = s.data;
  return {
    number: s.number,
    name,
    category: category ?? 'Khác',
    description,
    tip,
    status,
    statusLabel: STATUS[status] + (date ? `, ${formatDate(date)}` : ''),
    gear,
    places: places.map((p) => ({ name: p.name, note: p.note, url: mapUrl(p) })),
    searchUrl: searchUrl(`${name} TP.HCM`),
    icon: iconOf(s),
    url: sportUrl(s),
  };
}
export type SportSummary = ReturnType<typeof summarize>;
