import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const own = join(process.cwd(), 'src/icons');
const tabler = join(process.cwd(), 'node_modules/@tabler/icons/icons/outline');

/** "x-boxing" là biểu tượng tự vẽ ở src/icons, còn lại lấy từ Tabler Icons. */
export function iconSvg(name = 'trophy', id = '') {
  const file = name.startsWith('x-') ? join(own, `${name.slice(2)}.svg`) : join(tabler, `${name}.svg`);
  if (!existsSync(file))
    throw new Error(`sports/${id}: không có biểu tượng "${name}". Tìm tên đúng ở https://tabler.io/icons.`);
  return readFileSync(file, 'utf8')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\s*class="[^"]*"/, '')
    .replace(/\s*\n\s*/g, ' ')
    .replace('<svg', '<svg aria-hidden="true"')
    .trim();
}
