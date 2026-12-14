import { useLayoutEffect, useRef, useState } from 'react';
import type { ComponentPropsWithoutRef, CSSProperties, MouseEvent } from 'react';

/* =========================================================
 * ボーダードローボタン（Border Draw Button）
 * - ホバーすると、枠線がボタンの周りをぐるっと描かれるアンカーリンク
 *   draw：1 本の線が一周して枠が閉じる / split：左上から 2 本の線が左右に分かれて伸び、右下で出会う /
 *   loop：短い光の線が枠の上を回り続ける
 * - 仕組み：
 *   1. ボタンと同じ大きさの SVG を重ね、角丸の <rect> に枠線を引く
 *   2. pathLength="100" で枠の全長を 100 として扱い、stroke-dasharray / stroke-dashoffset で
 *      「どこまで描くか」を指定する（実寸に関係なく同じ数値で書ける）
 *   3. ボタンの大きさは ResizeObserver で測って rect に渡す（線の太さの半分だけ内側に寄せる）
 *   4. split は同じ rect を 2 枚重ね、1 枚は始点から前へ、もう 1 枚は始点から後ろへ半周ずつ描く
 * - 下地には薄い枠線を常に出しておき、ホバー前でもボタンだと分かるようにする
 * - prefers-reduced-motion: reduce のときは描画アニメーションをせず、枠の色だけ変える
 * ========================================================= */

const CSS = `
.bdb-line{fill:none;stroke:var(--bdb-c);transition:stroke-dashoffset var(--bdb-d) cubic-bezier(.65,0,.35,1)}
.bdb--draw .bdb-line{stroke-dasharray:100 100;stroke-dashoffset:100}
.bdb--split .bdb-line{stroke-dasharray:50 150;stroke-dashoffset:50}
.bdb--split .bdb-line--b{stroke-dashoffset:-100}
.bdb--split:hover .bdb-line--b,.bdb--split:focus-visible .bdb-line--b{stroke-dashoffset:-50}
.bdb--draw:hover .bdb-line,.bdb--draw:focus-visible .bdb-line,.bdb--split:hover .bdb-line--a,.bdb--split:focus-visible .bdb-line--a{stroke-dashoffset:0}
.bdb--loop .bdb-line{stroke-dasharray:22 78;opacity:0;transition:opacity .3s;animation:bdb-run var(--bdb-d) linear infinite paused}
.bdb--loop:hover .bdb-line,.bdb--loop:focus-visible .bdb-line{opacity:1;animation-play-state:running}
@keyframes bdb-run{to{stroke-dashoffset:-100}}
@media (prefers-reduced-motion: reduce){.bdb-line{transition:none!important;animation:none!important;stroke-dasharray:none!important;opacity:0}.bdb:hover .bdb-line,.bdb:focus-visible .bdb-line{opacity:1}}
`;

type Mode = 'draw' | 'split' | 'loop';

type Props = Omit<ComponentPropsWithoutRef<'a'>, 'children'> & {
  label?: string;
  /** 描き方 */
  mode?: Mode;
  /** 線の色 */
  color?: string;
  /** 線の太さ（px） */
  strokeWidth?: number;
  /** 角の丸み（px）。高さの半分以上で完全な丸 */
  radius?: number;
  /** 一周にかかる時間（ms） */
  duration?: number;
};

export function BorderDrawButton({
  label = 'Read the Story',
  mode = 'draw',
  color = '#4f46e5',
  strokeWidth = 2,
  radius = 0,
  duration = 900,
  href = '#',
  className = '',
  style,
  ...rest
}: Props) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.offsetWidth, h: el.offsetHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const half = strokeWidth / 2;
  const w = Math.max(0, size.w - strokeWidth);
  const h = Math.max(0, size.h - strokeWidth);
  const rx = Math.min(radius, h / 2, w / 2);
  const rect = { x: half, y: half, width: w, height: h, rx, pathLength: 100, strokeWidth };
  const vars = { '--bdb-c': color, '--bdb-d': `${duration}ms`, borderRadius: radius, ...style } as CSSProperties;

  return (
    <a
      ref={ref}
      href={href}
      style={vars}
      className={`bdb bdb--${mode} relative inline-flex h-14 items-center justify-center px-9 text-sm font-semibold tracking-wide text-slate-900 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-4 focus-visible:ring-offset-white dark:text-white dark:focus-visible:ring-offset-slate-950 ${className}`}
      {...rest}
    >
      <style>{CSS}</style>
      {size.w > 0 && (
        <svg aria-hidden className="pointer-events-none absolute inset-0 overflow-visible" width={size.w} height={size.h}>
          {/* 下地の薄い枠 */}
          <rect {...rect} fill="none" className="stroke-slate-300 dark:stroke-slate-700" />
          <rect {...rect} className="bdb-line bdb-line--a" />
          {mode === 'split' && <rect {...rect} className="bdb-line bdb-line--b" />}
        </svg>
      )}
      <span className="relative">{label}</span>
    </a>
  );
}

const stop = (e: MouseEvent) => e.preventDefault();

export default function App() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-12 bg-white px-6 py-20 dark:bg-slate-950">
      <header className="text-center">
        <p className="text-xs font-semibold tracking-[0.3em] text-indigo-600 dark:text-indigo-400">BORDER DRAW</p>
        <h1 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">枠線が一周して描かれるボタン</h1>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">ボタンにカーソルを乗せてみてください。</p>
      </header>
      <div className="flex flex-wrap items-center justify-center gap-6">
        <BorderDrawButton onClick={stop} />
        <BorderDrawButton onClick={stop} mode="split" label="サービス一覧" radius={12} color="#0891b2" />
        <BorderDrawButton onClick={stop} mode="loop" label="Join the Waitlist" radius={999} color="#e11d48" duration={1600} />
      </div>
    </main>
  );
}
