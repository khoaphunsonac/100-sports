import { useEffect, useMemo, useState, type SVGProps } from 'react';
import { Badge } from '@/components/ui/badge';
import { DiscreteTabs } from '@/components/ui/discrete-tabs';
import { Drawer, type DrawerSide } from '@/components/ui/drawer';
import { SmoothInput } from '@/components/ui/smooth-input';
import type { SportSummary } from '@/lib/sports';
import { STATUS } from '@/lib/status';
import { cn } from '@/lib/utils';

const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');

const line = (d: string) => (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d={d} />
  </svg>
);
const TABS = [
  { value: 'all', label: 'Tất cả', icon: line('M4 4h6v6h-6zM14 4h6v6h-6zM4 14h6v6h-6zM14 14h6v6h-6z'), empty: 'Chưa có môn nào.' },
  { value: 'du-dinh', label: STATUS['du-dinh'], icon: line('M6 4h12v16l-6 -4l-6 4z'), empty: 'Không còn môn nào đang chờ. Thêm môn mới bằng lệnh npm run new.' },
  { value: 'da-hen', label: STATUS['da-hen'], icon: line('M4 6h16v14h-16zM16 3v5M8 3v5M4 11h16'), empty: 'Chưa hẹn lịch môn nào. Chọn một môn, đổi status thành da-hen và điền date.' },
  { value: 'da-choi', label: STATUS['da-choi'], icon: line('M5 12l5 5l10 -10'), empty: 'Chưa chơi môn nào. Chơi xong môn đầu tiên thì đổi status thành da-choi.' },
];

const Icon = ({ svg, className }: { svg: string; className?: string }) => (
  <span className={cn('block shrink-0 [&>svg]:size-full', className)} dangerouslySetInnerHTML={{ __html: svg }} />
);

function SportList({ sports, empty }: { sports: SportSummary[]; empty: string }) {
  if (!sports.length) return <p className="border-t-2 border-foreground py-8">{empty}</p>;
  const groups = new Map<string, SportSummary[]>();
  for (const s of sports) groups.set(s.category, [...(groups.get(s.category) ?? []), s]);
  return [...groups].map(([category, items]) => (
    <section key={category} className="grid gap-x-10 border-t-2 border-foreground pt-4 pb-10 lg:grid-cols-[11rem_1fr]">
      <h3 className="m-0 mb-2 self-start font-display text-xl font-bold lg:sticky lg:top-4">{category}</h3>
      <ul className="grid gap-x-10 md:grid-cols-2">
        {items.map((s) => (
          <li key={s.number} className="border-b">
            <a href={s.url} className="group flex h-full gap-4 py-4 text-foreground no-underline">
              <Icon svg={s.icon} className="mt-0.5 size-9 text-primary" />
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <b className="text-lg leading-snug font-semibold decoration-2 underline-offset-4 group-hover:underline">{s.name}</b>
                  {s.status !== 'du-dinh' && <Badge variant={s.status}>{s.statusLabel}</Badge>}
                </span>
                {s.description && <span className="mt-1 line-clamp-2 text-[0.95rem] leading-relaxed text-muted-foreground">{s.description}</span>}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  ));
}

export default function SportBrowser({ sports }: { sports: SportSummary[] }) {
  const [tab, setTab] = useState('all');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState<DrawerSide>('right');
  const [picked, setPicked] = useState<SportSummary>();

  // Bảng 100 ô là HTML tĩnh; bấm thường thì mở ngăn xem nhanh, Ctrl+bấm vẫn mở trang như link.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const cell = (event.target as Element).closest<HTMLElement>('.board a[data-number]');
      const sport = cell && sports.find((s) => s.number === Number(cell.dataset.number));
      if (!sport) return;
      event.preventDefault();
      setSide(window.matchMedia('(min-width: 800px)').matches ? 'right' : 'bottom');
      setPicked(sport);
      setOpen(true);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [sports]);

  const indexed = useMemo(
    () => sports.map((sport) => ({ sport, text: fold([sport.name, sport.category, ...sport.places.map((p) => p.name)].join(' ')) })),
    [sports],
  );
  const needle = fold(query.trim());
  const found = indexed.filter((s) => s.text.includes(needle)).map((s) => s.sport);
  const items = TABS.map(({ value, label, icon, empty }) => {
    const list = value === 'all' ? found : found.filter((s) => s.status === value);
    return {
      value, label, icon,
      count: list.length,
      content: <SportList sports={list} empty={needle ? `Không có môn nào khớp "${query.trim()}". Thử từ khóa ngắn hơn hoặc mục Tất cả.` : empty} />,
    };
  });

  return (
    <div className="relative">
      <div className="mb-5 md:absolute md:top-0 md:right-0 md:mb-0 md:w-72">
        <SmoothInput type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm tên môn, nhóm, địa điểm" aria-label="Tìm môn" className="h-12 bg-white" />
      </div>
      <DiscreteTabs items={items} value={tab} onValueChange={setTab} listLabel="Lọc theo trạng thái" size="sm" className="w-full" listClassName="w-full flex-wrap gap-2" triggerClassName="max-sm:min-w-0 max-sm:gap-1.5 max-sm:px-2.5" contentClassName="mt-6" />

      <Drawer
        open={open}
        onOpenChange={setOpen}
        side={side}
        width={460}
        height={620}
        showHandle={side === 'bottom'}
        closeLabel="Đóng"
        title={
          <span className={cn('flex items-center gap-4', side === 'bottom' && 'pt-3')}>
            {picked && <Icon svg={picked.icon} className="size-11 text-primary" />}
            <span className="font-display text-3xl leading-tight font-bold">{picked?.name}</span>
          </span>
        }
        footerAlignment="left"
        footer={
          picked && (
            <a href={picked.url} className="inline-flex min-h-11 items-center rounded-sm bg-primary px-5 font-semibold text-primary-foreground no-underline hover:bg-court-deep">
              Xem trang {picked.name}
            </a>
          )
        }
      >
        {picked && (
          <div className="grid gap-6">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant={picked.status}>{picked.statusLabel}</Badge>
              <span className="text-sm text-muted-foreground">Môn số {picked.number}, nhóm {picked.category}</span>
            </div>
            {picked.description && <p className="text-lg leading-relaxed">{picked.description}</p>}
            {picked.tip && (
              <div><h3 className="mb-1 font-semibold">Lần đầu chơi</h3><p>{picked.tip}</p></div>
            )}
            {picked.gear.length > 0 && (
              <div><h3 className="mb-1 font-semibold">Cần những gì</h3><ul className="list-disc pl-5">{picked.gear.map((g) => <li key={g}>{g}</li>)}</ul></div>
            )}
            <div>
              <h3 className="mb-1 font-semibold">Chơi ở đâu</h3>
              {picked.places.length ? (
                <ul className="grid gap-2">{picked.places.map((p) => <li key={p.name}><a href={p.url} target="_blank" rel="noopener">{p.name}</a></li>)}</ul>
              ) : (
                <p>Chưa chọn chỗ chơi. <a href={picked.searchUrl} target="_blank" rel="noopener">Tìm trên Google Maps</a></p>
              )}
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
