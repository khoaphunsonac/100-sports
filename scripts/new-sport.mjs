// Dùng: npm run new -- "Cầu lông"
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

const name = process.argv.slice(2).join(' ').trim();
if (!name) {
  console.error('Thiếu tên môn. Ví dụ: npm run new -- "Cầu lông"');
  process.exit(1);
}

const slug = name
  .toLowerCase()
  .normalize('NFD')
  .replace(/\p{M}/gu, '')
  .replace(/đ/g, 'd')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');
if (!slug) {
  console.error('Tên môn cần có ít nhất một chữ cái hoặc chữ số.');
  process.exit(1);
}

const root = new URL('../sports/', import.meta.url);
const existing = readdirSync(root).filter((d) => /^\d{3}-/.test(d));
const duplicate = existing.find((d) => d.slice(4) === slug);
if (duplicate) {
  console.error(`Môn này đã có ở sports/${duplicate}`);
  process.exit(1);
}

const used = new Set(existing.map((d) => Number(d.slice(0, 3))));
let number = 1;
while (used.has(number)) number++;
if (number > 100) {
  console.error('Đã đủ 100 môn.');
  process.exit(1);
}

const id = `${String(number).padStart(3, '0')}-${slug}`;
const template = readFileSync(new URL('_template/index.md', root), 'utf8');
mkdirSync(new URL(`${id}/images/`, root), { recursive: true });
writeFileSync(new URL(`${id}/images/.gitkeep`, root), '');
writeFileSync(new URL(`${id}/index.md`, root), template.replace(/^name:.*$/m, () => `name: ${JSON.stringify(name)}`));
console.log(`Đã tạo sports/${id}/index.md`);
