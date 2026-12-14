import type { ComponentPropsWithoutRef, CSSProperties, MouseEvent } from 'react';
import { ArrowRight } from 'lucide-react';

/* =========================================================
 * テキストロールボタン（Rolling Text Button）
 * - ホバーすると、ラベルが縦に転がって同じ文字（または別の文字）と入れ替わるアンカーリンク
 * - 仕組み：
 *   1. 1 文字ずつ「縦に 2 段重ねた箱」に分け、箱の高さを 1 行分にして overflow: hidden で 1 段だけ見せる
 *   2. ホバーで中身を translateY(-100%) し、下の段（同じ文字）を見せる
 *   3. transition-delay を文字番号 × stagger にずらすと、文字が順番に転がる（stagger = 0 なら一斉）
 *   4. hoverLabel を指定したときは 1 行まるごと入れ替える（文字数が違っても崩れない）
 * - 見た目の文字は aria-hidden、読み上げ用のラベルは sr-only で 1 回だけ
 * - prefers-reduced-motion: reduce のときは転がさず、色だけ変える
 * ========================================================= */

const CSS = `
.rtb-box{display:inline-flex;flex-direction:column;height:1.3em;line-height:1.3em;overflow:hidden;vertical-align:top}
.rtb-box>span{display:block;white-space:pre;transition:transform var(--rtb-d) cubic-bezier(.76,0,.24,1);transition-delay:calc(var(--i,0) * var(--rtb-s))}
.rtb:hover .rtb-box>span,.rtb:focus-visible .rtb-box>span{transform:translateY(-100%)}
.rtb--down .rtb-box{flex-direction:column-reverse}
.rtb--down .rtb-box>span{transform:translateY(-100%)}
.rtb--down:hover .rtb-box>span,.rtb--down:focus-visible .rtb-box>span{transform:translateY(0)}
@media (prefers-reduced-motion: reduce){.rtb-box>span{transition:none!important;transform:none!important}}
`;

type Variant = 'dark' | 'light' | 'outline';

type Props = Omit<ComponentPropsWithoutRef<'a'>, 'children'> & {
  /** ラベル */
  label?: string;
  /** ホバー後のラベル（省略時は同じ文字が転がる） */
  hoverLabel?: string;
  /** 転がる向き */
  direction?: 'up' | 'down';
  /** 1 文字ごとの遅れ（ms）。0 で一斉 */
  stagger?: number;
  /** 1 文字が転がる時間（ms） */
  duration?: number;
  variant?: Variant;
  /** 右に矢印を付ける */
  showArrow?: boolean;
};

const VARIANTS: Record<Variant, string> = {
  dark: 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200',
  light: 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-white dark:ring-slate-700',
  outline: 'border border-current text-slate-900 hover:bg-slate-900/5 dark:text-white dark:hover:bg-white/10',
};

export function RollingTextButton({
  label = 'View Projects',
  hoverLabel,
  direction = 'up',
  stagger = 25,
  duration = 500,
  variant = 'dark',
  showArrow = true,
  href = '#',
  className = '',
  style,
  ...rest
}: Props) {
  const chars = Array.from(label);
  const vars = { '--rtb-d': `${duration}ms`, '--rtb-s': `${hoverLabel ? 0 : stagger}ms`, ...style } as CSSProperties;

  return (
    <a
      href={href}
      style={vars}
      className={`rtb ${direction === 'down' ? 'rtb--down' : ''} group inline-flex h-14 items-center gap-3 rounded-full px-8 text-sm font-semibold tracking-wide outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-950 ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      <style>{CSS}</style>
      <span className="sr-only">{label}</span>
      <span aria-hidden className="inline-flex">
        {hoverLabel ? (
          <span className="rtb-box">
            <span>{label}</span>
            <span>{hoverLabel}</span>
          </span>
        ) : (
          chars.map((c, i) => (
            <span key={i} className="rtb-box" style={{ '--i': i } as CSSProperties}>
              <span>{c}</span>
              <span>{c}</span>
            </span>
          ))
        )}
      </span>
      {showArrow && (
        <ArrowRight aria-hidden className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" />
      )}
    </a>
  );
}

const stop = (e: MouseEvent) => e.preventDefault();

export default function App() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-12 bg-white px-6 py-20 dark:bg-slate-950">
      <header className="text-center">
        <p className="text-xs font-semibold tracking-[0.3em] text-indigo-600 dark:text-indigo-400">ROLLING TEXT</p>
        <h1 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">文字が縦に転がるボタン</h1>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">ボタンにカーソルを乗せてみてください。</p>
      </header>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <RollingTextButton onClick={stop} />
        <RollingTextButton onClick={stop} variant="light" label="資料をダウンロード" direction="down" stagger={40} />
        <RollingTextButton onClick={stop} variant="outline" label="Contact" hoverLabel="Let's talk →" showArrow={false} />
      </div>
    </main>
  );
}
