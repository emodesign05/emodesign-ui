import { useRef } from 'react';
import type { ComponentPropsWithoutRef, CSSProperties, MouseEvent, PointerEvent } from 'react';
import { Sparkles } from 'lucide-react';

/* =========================================================
 * スポットライトボタン（Spotlight Button）
 * - ボタンの上でカーソルを動かすと、カーソル位置に柔らかい光が当たり、枠線もその近くだけ光るアンカーリンク
 * - 仕組み：
 *   1. pointermove でボタン内のカーソル座標を CSS 変数 --x / --y に書き込む（React の再描画なし）
 *   2. 背景の光：radial-gradient(circle at var(--x) var(--y), 光の色, transparent) の層を重ね、
 *      ホバー中だけ opacity を上げる
 *   3. 枠の光：同じグラデーションを padding 1px の層に描き、mask の「content-box を抜く」指定で
 *      内側をくり抜いて、枠線の部分だけを残す
 *   4. キーボードでフォーカスしたときは光を中央に置く
 * - prefers-reduced-motion: reduce でも光は出す（位置が追従するだけで動きは小さいため）。フェードは短くする
 * ========================================================= */

const CSS = `
.slb-glow,.slb-ring{opacity:0;transition:opacity .35s ease;pointer-events:none}
.slb:hover .slb-glow,.slb:focus-visible .slb-glow,.slb:hover .slb-ring,.slb:focus-visible .slb-ring{opacity:1}
.slb-glow{background:radial-gradient(circle var(--slb-size) at var(--x,50%) var(--y,50%),var(--slb-c),transparent 70%)}
.slb-ring{padding:1px;background:radial-gradient(circle calc(var(--slb-size) * .9) at var(--x,50%) var(--y,50%),var(--slb-c),transparent 75%);
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}
@media (prefers-reduced-motion: reduce){.slb-glow,.slb-ring{transition-duration:.1s}}
`;

type Props = Omit<ComponentPropsWithoutRef<'a'>, 'children'> & {
  label?: string;
  /** 光の色 */
  color?: string;
  /** 光の半径（px） */
  size?: number;
  /** 光の濃さ（0〜1） */
  intensity?: number;
  /** 左にアイコンを付ける */
  showIcon?: boolean;
};

/** #rrggbb を rgba() にする（光の濃さを透明度で表す） */
function withAlpha(hex: string, a: number) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

export function SpotlightButton({
  label = 'Get Early Access',
  color = '#a78bfa',
  size = 90,
  intensity = 0.55,
  showIcon = true,
  href = '#',
  className = '',
  style,
  onPointerMove,
  onFocus,
  ...rest
}: Props) {
  const ref = useRef<HTMLAnchorElement>(null);

  const move = (e: PointerEvent<HTMLAnchorElement>) => {
    const el = ref.current;
    if (el) {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--x', `${e.clientX - r.left}px`);
      el.style.setProperty('--y', `${e.clientY - r.top}px`);
    }
    onPointerMove?.(e);
  };

  const vars = { '--slb-c': withAlpha(color, intensity), '--slb-size': `${size}px`, ...style } as CSSProperties;

  return (
    <a
      ref={ref}
      href={href}
      style={vars}
      onPointerMove={move}
      onFocus={(e) => {
        // キーボード操作のときは中央に光を置く
        if (e.currentTarget.matches(':focus-visible')) {
          e.currentTarget.style.setProperty('--x', '50%');
          e.currentTarget.style.setProperty('--y', '50%');
        }
        onFocus?.(e);
      }}
      className={`slb relative isolate inline-flex h-14 items-center gap-2.5 overflow-hidden rounded-xl bg-slate-900 px-8 text-sm font-semibold text-white outline-none ring-1 ring-white/10 focus-visible:ring-2 focus-visible:ring-violet-400 ${className}`}
      {...rest}
    >
      <style>{CSS}</style>
      <span aria-hidden className="slb-glow absolute inset-0 -z-10" />
      <span aria-hidden className="slb-ring absolute inset-0 rounded-[inherit]" />
      {showIcon && <Sparkles aria-hidden className="h-4 w-4 text-violet-300" />}
      {label}
    </a>
  );
}

const stop = (e: MouseEvent) => e.preventDefault();

export default function App() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-12 bg-slate-950 px-6 py-20 text-white">
      <header className="text-center">
        <p className="text-xs font-semibold tracking-[0.3em] text-violet-400">SPOTLIGHT BUTTON</p>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">カーソルに光がついてくるボタン</h1>
        <p className="mt-3 text-sm text-slate-400">ボタンの上でカーソルを動かしてみてください。</p>
      </header>
      <div className="flex flex-wrap items-center justify-center gap-6">
        <SpotlightButton onClick={stop} />
        <SpotlightButton onClick={stop} label="デモを予約する" color="#22d3ee" size={120} showIcon={false} />
      </div>
    </main>
  );
}
