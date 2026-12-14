import type { ComponentPropsWithoutRef, CSSProperties, MouseEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';

/* =========================================================
 * 文字ウェーブボタン（Wave Text Button）
 * - ホバーすると、ラベルの文字が 1 文字ずつ順番に跳ねて、波が走るように見えるアンカーリンク
 * - 仕組み：
 *   1. ラベルを 1 文字ずつ span に分け、文字番号を CSS 変数 --i に入れる
 *   2. ホバー中だけ @keyframes（上へ跳ねて戻る）を付け、animation-delay を --i × stagger にずらす。
 *      animation はホバーした瞬間に付くので、乗せるたびに頭から再生される
 *   3. loop を ON にすると、波がホバー中ずっと繰り返す（1 周 = 文字数 × stagger ＋ 跳ねる時間。
 *      跳ねる時間が変わらないよう、keyframes の % を 1 周に対する割合で作り直す）
 *   4. 跳ね方は style で選ぶ：jump（上下）/ scale（膨らむ）/ color（色が走る）
 * - 見た目の文字は aria-hidden、読み上げ用は sr-only で 1 回だけ
 * - prefers-reduced-motion: reduce のときは跳ねさせない
 * ========================================================= */

const CSS = `
.wtb-ch{display:inline-block;white-space:pre;will-change:transform}
.wtb:hover .wtb-ch,.wtb:focus-visible .wtb-ch{animation:var(--wtb-k) var(--wtb-cycle) cubic-bezier(.33,0,.2,1) both;animation-delay:calc(var(--i) * var(--wtb-s))}
.wtb--loop:hover .wtb-ch,.wtb--loop:focus-visible .wtb-ch{animation-iteration-count:infinite}
@media (prefers-reduced-motion: reduce){.wtb .wtb-ch{animation:none!important}}
`;

/**
 * 跳ね方ごとの @keyframes を作る。f は「1 周のうち跳ねている割合」（loop 以外は 1）。
 * loop では 1 周 = 波が最後の文字まで届く時間 ＋ 跳ねる時間 にして、跳ねたあとは静止して次の波を待つ
 */
function keyframes(effect: Effect, f: number) {
  const p = (n: number) => `${+(n * f).toFixed(2)}%`;
  const name = `wtb-${effect}-${Math.round(f * 1000)}`;
  const body = {
    jump: `0%{transform:translateY(0)}${p(20)}{transform:translateY(calc(var(--wtb-a) * -1px))}${p(45)}{transform:translateY(calc(var(--wtb-a) * .15px))}${p(60)},100%{transform:translateY(0)}`,
    scale: `0%{transform:scale(1)}${p(20)}{transform:scale(calc(1 + var(--wtb-a) * .04))}${p(50)},100%{transform:scale(1)}`,
    color: `${p(20)}{color:var(--wtb-c);transform:translateY(calc(var(--wtb-a) * -.3px))}${p(55)},100%{transform:none}`,
  }[effect];
  return { name, css: `@keyframes ${name}{${body}}` };
}

type Effect = 'jump' | 'scale' | 'color';

type Props = Omit<ComponentPropsWithoutRef<'a'>, 'children'> & {
  label?: string;
  /** 跳ね方 */
  effect?: Effect;
  /** 跳ねる高さ（px）。scale では膨らみの強さ */
  amplitude?: number;
  /** 1 文字ごとの遅れ（ms） */
  stagger?: number;
  /** 1 文字が跳ねる時間（ms） */
  duration?: number;
  /** ホバー中ずっと繰り返す */
  loop?: boolean;
  /** color のときの色 */
  accent?: string;
};

export function WaveTextButton({
  label = 'Start Your Journey',
  effect = 'jump',
  amplitude = 8,
  stagger = 35,
  duration = 600,
  loop = false,
  accent = '#f472b6',
  href = '#',
  className = '',
  style,
  ...rest
}: Props) {
  const chars = Array.from(label);
  const cycle = loop ? chars.length * stagger + duration : duration;
  const kf = keyframes(effect, duration / cycle);
  const vars = {
    '--wtb-k': kf.name,
    '--wtb-a': amplitude,
    '--wtb-s': `${stagger}ms`,
    '--wtb-cycle': `${cycle}ms`,
    '--wtb-c': accent,
    ...style,
  } as CSSProperties;

  return (
    <a
      href={href}
      style={vars}
      className={`wtb ${loop ? 'wtb--loop' : ''} group inline-flex h-14 items-center gap-3 rounded-full bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-8 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 outline-none transition-shadow duration-300 hover:shadow-xl hover:shadow-fuchsia-600/30 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-950 ${className}`}
      {...rest}
    >
      <style>{CSS + kf.css}</style>
      <span className="sr-only">{label}</span>
      <span aria-hidden className="inline-flex">
        {chars.map((c, i) => (
          <span key={i} className="wtb-ch" style={{ '--i': i } as CSSProperties}>
            {c}
          </span>
        ))}
      </span>
      <ArrowUpRight
        aria-hidden
        className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
      />
    </a>
  );
}

const stop = (e: MouseEvent) => e.preventDefault();

export default function App() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-12 bg-white px-6 py-20 dark:bg-slate-950">
      <header className="text-center">
        <p className="text-xs font-semibold tracking-[0.3em] text-indigo-600 dark:text-indigo-400">WAVE TEXT</p>
        <h1 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">文字が波打つボタン</h1>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">ボタンにカーソルを乗せるたびに、文字が順番に跳ねます。</p>
      </header>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <WaveTextButton onClick={stop} />
        <WaveTextButton onClick={stop} label="無料で試してみる" effect="scale" amplitude={6} stagger={45} />
        <WaveTextButton onClick={stop} label="Explore Collection" effect="color" accent="#fde047" loop />
      </div>
    </main>
  );
}
