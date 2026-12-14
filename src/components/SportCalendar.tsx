import { useEffect, useState, type MouseEvent } from 'react';
import { Badge } from '@/components/ui/badge';
import { Drawer } from '@/components/ui/drawer';
import { SmoothInput } from '@/components/ui/smooth-input';
import type { SportSummary } from '@/lib/sports';
import { SITE } from '@/lib/site';
import { STATUS, type Status } from '@/lib/status';
import { cn } from '@/lib/utils';
import '@/styles/calendar.css';

const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');

const Icon = ({ svg, className }: { svg: string; className?: string }) => (
  <span className={cn('block shrink-0 [&>svg]:size-full', className)} dangerouslySetInnerHTML={{ __html: svg }} />
);
const Line = ({ d }: { d: string }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.75"><path d={d} /></svg>
);

function toggle<T>(set: ReadonlySet<T>, value: T) {
  const next = new Set(set);
  if (!next.delete(value)) next.add(value);
  return next;
}

export default function SportCalendar({ sports, total }: { sports: SportSummary[]; total: number }) {
  const categories = [...new Set(sports.map((s) => s.category))];
  const statuses = Object.keys(STATUS) as Status[];

  const [sidebar, setSidebar] = useState(false);
  // narrow: sidebar trượt đè lên bảng. short: điện thoại cầm ngang.
  const [narrow, setNarrow] = useState(false);
  const [short, setShort] = useState(false);
  const [offCategories, setOffCategories] = useState<ReadonlySet<string>>(new Set());
  const [offStatuses, setOffStatuses] = useState<ReadonlySet<Status>>(new Set());
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<SportSummary>();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const width = window.matchMedia('(max-width: 900px)');
    const height = window.matchMedia('(max-height: 480px)');
    const update = () => {
      setNarrow(width.matches || height.matches);
      setShort(height.matches);
    };
    update();
    width.addEventListener('change', update);
    height.addEventListener('change', update);
    return () => {
      width.removeEventListener('change', update);
      height.removeEventListener('change', update);
    };
  }, []);

  const sheet = narrow && !short;
  const needle = fold(query.trim());
  const matches = (s: SportSummary) => !needle || fold([s.name, s.category, ...s.places.map((p) => p.name)].join(' ')).includes(needle);
  const visible = new Map(
    sports.filter((s) => !offCategories.has(s.category) && !offStatuses.has(s.status) && matches(s)).map((s) => [s.number, s]),
  );
  const filtered = visible.size < sports.length;
  const done = sports.filter((s) => s.status === 'da-choi').length;
  const next = sports.filter((s) => s.status === 'da-hen' && s.time).sort((a, b) => a.time! - b.time!)[0];

  const reset = () => {
    setOffCategories(new Set());
    setOffStatuses(new Set());
    setQuery('');
  };
  const show = (sport: SportSummary) => {
    setPicked(sport);
    setOpen(true);
  };
  // Vẫn là link thật: Ctrl+bấm hoặc khi chưa tải xong JavaScript thì mở trang của môn.
  const peek = (sport: SportSummary) => (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (narrow && sidebar) {
      setSidebar(false);
      // Đợi sidebar trả lại tiêu điểm rồi mới mở ngăn kế tiếp.
      setTimeout(() => show(sport), 60);
    } else show(sport);
  };

  const panel = (
    <div className="side">
      <SmoothInput type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm môn, nhóm, địa điểm" aria-label="Tìm môn" />
      <p role="status" className="-my-2 flex min-h-11 items-center justify-between gap-2 font-semibold">
        {visible.size ? `Đang hiện ${visible.size}/${sports.length} môn` : 'Không có môn nào khớp.'}
        {filtered && <button type="button" className="side-mini" onClick={reset}>Hiện tất cả</button>}
      </p>
      <section>
        <h2>Nhóm môn</h2>
        <ul>
          {categories.map((name) => {
            const all = sports.filter((s) => s.category === name);
            const items = needle ? all.filter(matches) : all;
            if (!items.length) return null;
            const isOpen = needle !== '' || expanded.has(name);
            return (
              <li key={name}>
                <div className="side-row">
                  <label>
                    <input type="checkbox" checked={!offCategories.has(name)} onChange={() => setOffCategories(toggle(offCategories, name))} />
                    <span>{name} <span className="side-count">{items.length}</span></span>
                  </label>
                  <button type="button" className="side-mini" aria-label={`Chỉ hiện nhóm ${name}`} onClick={() => setOffCategories(new Set(categories.filter((c) => c !== name)))}>Chỉ</button>
                  <button type="button" className="side-mini" aria-expanded={isOpen} aria-label={`Các môn trong nhóm ${name}`} onClick={() => setExpanded(toggle(expanded, name))}><Line d="M5 9l7 7l7 -7" /></button>
                </div>
                {isOpen && (
                  <ul className="side-sports">
                    {items.map((s) => <li key={s.number}><a href={s.url} onClick={peek(s)}><Icon svg={s.icon} /><span>{s.name}</span></a></li>)}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </section>
      <section>
        <h2>Trạng thái</h2>
        <ul>
          {statuses.map((status) => (
            <li key={status} className={cn('side-row', status)}>
              <label>
                <input type="checkbox" checked={!offStatuses.has(status)} onChange={() => setOffStatuses(toggle(offStatuses, status))} />
                <span>{STATUS[status]} <span className="side-count">{sports.filter((s) => s.status === status).length}</span></span>
              </label>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );

  return (
    <div className="cal">
      <header className="cal-bar">
        <button type="button" className="btn" aria-expanded={sidebar} aria-label="Nhóm môn và bộ lọc" onClick={() => setSidebar(!sidebar)}>
          <Line d="M3 6h18M3 12h18M3 18h18" /><span className="label">Nhóm môn</span>
        </button>
        <h1>{SITE}</h1>
        <div className="end">
          {filtered && !sidebar && (
            <button type="button" className="btn cal-reset" onClick={reset} aria-label={`Đang hiện ${visible.size} môn, bấm để hiện tất cả`}>
              {visible.size}<span className="label">môn đang hiện</span><Line d="M5 5l14 14M19 5l-14 14" />
            </button>
          )}
          {next && (
            <button type="button" className="btn cal-next" onClick={() => show(next)} aria-label={`Sắp tới: ${next.name}, ${next.day}`}>
              <span className="label">Sắp tới: {next.name}</span><span>{next.day}</span>
            </button>
          )}
          <p className="cal-score"><b>{done}/{total}</b><span className="label"> đã chơi</span></p>
        </div>
      </header>

      <aside className="cal-side" aria-label="Nhóm môn và bộ lọc" hidden={!sidebar || narrow}>{!narrow && sidebar && panel}</aside>

      <ol className="cal-board" style={{ gridColumn: sidebar && !narrow ? 2 : '1 / -1' }} aria-label={`Bảng ${total} môn`}>
        {Array.from({ length: total }, (_, i) => i + 1).map((n) => {
          const s = visible.get(n);
          return (
            <li key={n}>
              {s ? (
                <a
                  href={s.url}
                  className={cn('cal-cell is-sport', s.status)}
                  style={{ viewTransitionName: `mon-${n}` }}
                  aria-label={`${n}. ${s.name}, ${s.statusLabel.toLowerCase()}`}
                  title={s.name}
                  onClick={peek(s)}
                >
                  <span className="cal-top">
                    <span className="cal-num">{n}</span>
                    {s.status !== 'du-dinh' && <span className={cn('cal-tag', s.status === 'da-hen' && s.day && 'cal-date')}>{s.status === 'da-choi' ? 'Đã chơi' : (s.day ?? 'Đã hẹn')}</span>}
                    <span className="cal-icon" dangerouslySetInnerHTML={{ __html: s.icon }} />
                  </span>
                  <span className="cal-name"><span>{s.name}</span></span>
                </a>
              ) : (
                <span className="cal-cell cal-empty"><span className="cal-top">{n}</span></span>
              )}
            </li>
          );
        })}
      </ol>

      <Drawer open={sidebar && narrow} onOpenChange={setSidebar} side="left" width={340} title={<span className="text-xl font-black">Nhóm môn</span>} headerStyle={{ background: 'var(--planned)' }} closeLabel="Đóng" contentClassName="p-0">
        {panel}
      </Drawer>

      <Drawer
        open={open}
        onOpenChange={setOpen}
        side={sheet ? 'bottom' : 'right'}
        width={460}
        height={620}
        showHandle={sheet}
        closeLabel="Đóng"
        headerStyle={{ background: picked && { 'du-dinh': 'var(--planned)', 'da-hen': 'var(--paper)', 'da-choi': 'var(--ball)' }[picked.status] }}
        title={
          <span className={cn('flex items-center gap-3', sheet && 'pt-2')}>
            {picked && <Icon svg={picked.icon} className="size-11" />}
            <span className="text-[1.7rem] leading-tight font-black">{picked?.name}</span>
          </span>
        }
        footerAlignment="left"
        footer={picked && <a href={picked.url} className="btn btn-main">Xem trang {picked.name}</a>}
      >
        {picked && (
          <div className="grid gap-6">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant={picked.status}>{picked.statusLabel}</Badge>
              <span>Môn số {picked.number}, nhóm {picked.category}</span>
            </div>
            {(picked.cost || picked.rating) && (
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
                {picked.cost && <><dt>Chi phí</dt><dd className="font-bold">{picked.cost}</dd></>}
                {picked.rating && <><dt>Đánh giá</dt><dd className="font-bold">{picked.rating}</dd></>}
              </dl>
            )}
            {picked.description && <p className="text-lg leading-relaxed">{picked.description}</p>}
            {picked.tip && <div><h3 className="mb-1">Lần đầu chơi</h3><p>{picked.tip}</p></div>}
            {picked.gear.length > 0 && (
              <div><h3 className="mb-1">Cần những gì</h3><ul className="list-[square] pl-5">{picked.gear.map((g) => <li key={g}>{g}</li>)}</ul></div>
            )}
            <div>
              <h3 className="mb-1">Chơi ở đâu</h3>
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
