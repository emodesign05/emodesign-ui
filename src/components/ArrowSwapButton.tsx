import type { ComponentPropsWithoutRef, CSSProperties, MouseEvent } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';

/* =========================================================
 * 矢印スワップボタン（Arrow Swap Button）
 * - ホバーすると、いまの矢印が進行方向へ抜けていき、反対側から次の矢印が入ってくるアンカーリンク
 * - 仕組み：
 *   1. 丸い枠（overflow: hidden）の中に同じ矢印を 2 本、重ねて置く
 *   2. 1 本目はホバーで進行方向へ translate して枠の外へ、2 本目は反対側の外から中央へ戻す
 *   3. 2 本目に少し transition-delay を付けると「抜けてから入る」リズムになる
 *   4. 向き（右 / 右上 / 下）ごとに移動量を CSS 変数 --ax / --ay で切り替える
 * - 丸い枠はホバーで塗りが広がり、ラベルは少しだけ右へ寄る
 * - prefers-reduced-motion: reduce のときは矢印を動かさない
 * ========================================================= */

const CSS = `
.asb-icon{transition:transform var(--asb-d) cubic-bezier(.65,0,.35,1)}
.asb-icon--a{transform:translate(0,0)}
.asb-icon--b{transform:translate(calc(var(--ax) * -1),calc(var(--ay) * -1));transition-delay:0ms}
.asb:hover .asb-icon--a,.asb:focus-visible .asb-icon--a{transform:translate(var(--ax),var(--ay))}
.asb:hover .asb-icon--b,.asb:focus-visible .asb-icon--b{transform:translate(0,0);transition-delay:calc(var(--asb-d) * .35)}
.asb-disc{transform:scale(0);transition:transform var(--asb-d) cubic-bezier(.22,1,.36,1)}
.asb:hover .asb-disc,.asb:focus-visible .asb-disc{transform:scale(1)}
@media (prefers-reduced-motion: reduce){.asb-icon,.asb-disc{transition:none!important}.asb-icon--b{display:none}.asb:hover .asb-icon--a{transform:none}}
`;

type Direction = 'right' | 'up-right' | 'down';

const ICONS = { right: ArrowRight, 'up-right': ArrowUpRight, down: ArrowDown } as const;
const OFFSET: Record<Direction, [string, string]> = {
  right: ['160%', '0%'],
  'up-right': ['160%', '-160%'],
  down: ['0%', '160%'],
};

type Props = Omit<ComponentPropsWithoutRef<'a'>, 'children'> & {
  label?: string;
  /** 矢印の向き（抜けていく方向） */
  direction?: Direction;
  /** 動きの時間（ms） */
  duration?: number;
  /** 丸い枠の塗り色 */
  accent?: string;
  /** pill：ボタン型 / text：文字リンク型 */
  variant?: 'pill' | 'text';
};

export function ArrowSwapButton({
  label = '詳しく見る',
  direction = 'right',
  duration = 450,
  accent = '#4f46e5',
  variant = 'pill',
  href = '#',
  className = '',
  style,
  ...rest
}: Props) {
  const Icon = ICONS[direction];
  const [ax, ay] = OFFSET[direction];
  const vars = { '--asb-d': `${duration}ms`, '--ax': ax, '--ay': ay, ...style } as CSSProperties;

  const shell =
    variant === 'pill'
      ? 'h-14 rounded-full border border-slate-200 bg-white pl-7 pr-2 shadow-sm hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
      : 'h-12 pr-1';

  return (
    <a
      href={href}
      style={vars}
      className={`asb group inline-flex items-center gap-4 text-sm font-semibold text-slate-900 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:text-white dark:focus-visible:ring-offset-slate-950 ${variant === 'text' ? 'rounded-md' : ''} ${shell} ${className}`}
      {...rest}
    >
      <style>{CSS}</style>
      <span className="transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none">{label}</span>
      <span
        aria-hidden
        className="relative isolate flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-slate-300 text-slate-900 transition-colors duration-300 group-hover:border-transparent group-hover:text-white dark:border-slate-600 dark:text-white"
      >
        <span className="asb-disc absolute inset-0 -z-10 rounded-full" style={{ background: accent }} />
        <Icon className="asb-icon asb-icon--a h-4 w-4" />
        <Icon className="asb-icon asb-icon--b absolute h-4 w-4" />
      </span>
    </a>
  );
}

const stop = (e: MouseEvent) => e.preventDefault();

export default function App() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-12 bg-slate-50 px-6 py-20 dark:bg-slate-950">
      <header className="text-center">
        <p className="text-xs font-semibold tracking-[0.3em] text-indigo-600 dark:text-indigo-400">ARROW SWAP</p>
        <h1 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">矢印が抜けて、次の矢印が入る</h1>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">ボタンにカーソルを乗せてみてください。</p>
      </header>
      <div className="flex flex-wrap items-center justify-center gap-6">
        <ArrowSwapButton onClick={stop} />
        <ArrowSwapButton onClick={stop} label="実績を見る" direction="up-right" accent="#0f172a" />
        <ArrowSwapButton onClick={stop} label="スクロール" direction="down" variant="text" accent="#e11d48" />
      </div>
    </main>
  );
}
