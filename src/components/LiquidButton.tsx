import { useEffect, useId, useRef } from 'react';
import type { ComponentPropsWithoutRef, CSSProperties, MouseEvent } from 'react';

/* =========================================================
 * リキッドボタン（Liquid Button）
 * - ホバーすると、ボタンの背景が液体のようにぷるぷると波打って形を変えるアンカーリンク
 * - 仕組み：
 *   1. 背景だけを別の span にして、SVG フィルター（feTurbulence → feDisplacementMap）をかける。
 *      feTurbulence が作る「ゆらぎ模様」の明るさに応じて、背景のピクセルを上下左右にずらす
 *   2. requestAnimationFrame で、ホバー中は displacement の scale を strength へ、離れたら 0 へ
 *      なめらかに近づけ、同時に baseFrequency を sin / cos で少しずつ動かして「流れ」を作る
 *   3. scale が 0 に戻ったらループを止める（ホバーしていないときは何も計算しない）
 *   4. ラベルはフィルターの外に置くので、文字はにじまずに読める
 * - フィルター ID は useId で 1 つずつ別にする（同じページに何個置いても干渉しない）
 * - prefers-reduced-motion: reduce のときは変形させず、色だけ変える
 * ========================================================= */

type Props = Omit<ComponentPropsWithoutRef<'a'>, 'children'> & {
  label?: string;
  /** 背景色 */
  color?: string;
  /** ホバー時の背景色 */
  hoverColor?: string;
  /** 変形の強さ（ずらす量 px） */
  strength?: number;
  /** ゆらぎの速さ */
  speed?: number;
  /** ゆらぎの細かさ（大きいほど細かく波打つ） */
  detail?: number;
};

export function LiquidButton({
  label = 'Dive In',
  color = '#0ea5e9',
  hoverColor = '#6366f1',
  strength = 14,
  speed = 1,
  detail = 1,
  href = '#',
  className = '',
  style,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...rest
}: Props) {
  const filterId = `liquid-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const turbRef = useRef<SVGFETurbulenceElement>(null);
  const dispRef = useRef<SVGFEDisplacementMapElement>(null);
  const hover = useRef(false);
  const raf = useRef(0);
  // 最新の props を rAF ループから読むための箱（ループを作り直さずに値だけ差し替える）
  const params = useRef({ strength, speed, detail });
  useEffect(() => {
    params.current = { strength, speed, detail };
  }, [strength, speed, detail]);

  const state = useRef({ t: 0, scale: 0, last: 0 });

  const tick = (now: number) => {
    const s = state.current;
    const dt = Math.min(0.05, (now - (s.last || now)) / 1000);
    s.last = now;
    const { strength: st, speed: sp, detail: de } = params.current;
    s.t += dt * sp;
    const target = hover.current ? st : 0;
    s.scale += (target - s.scale) * Math.min(1, dt * 8);
    const bx = (0.012 + Math.sin(s.t * 1.7) * 0.004) * de;
    const by = (0.035 + Math.cos(s.t * 1.3) * 0.01) * de;
    turbRef.current?.setAttribute('baseFrequency', `${bx.toFixed(4)} ${by.toFixed(4)}`);
    dispRef.current?.setAttribute('scale', s.scale.toFixed(2));
    if (!hover.current && s.scale < 0.05) {
      dispRef.current?.setAttribute('scale', '0');
      s.last = 0;
      raf.current = 0;
      return;
    }
    raf.current = requestAnimationFrame(tick);
  };

  const start = () => {
    hover.current = true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!raf.current) raf.current = requestAnimationFrame(tick);
  };
  const end = () => {
    hover.current = false;
  };

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const vars = { '--lq-c': color, '--lq-h': hoverColor, ...style } as CSSProperties;

  return (
    <a
      href={href}
      style={vars}
      onPointerEnter={(e) => {
        start();
        onPointerEnter?.(e);
      }}
      onPointerLeave={(e) => {
        end();
        onPointerLeave?.(e);
      }}
      onFocus={(e) => {
        start();
        onFocus?.(e);
      }}
      onBlur={(e) => {
        end();
        onBlur?.(e);
      }}
      className={`group relative isolate inline-flex h-16 items-center justify-center px-10 text-base font-bold tracking-wide text-white outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-4 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-950 rounded-full ${className}`}
      {...rest}
    >
      <svg aria-hidden className="absolute h-0 w-0">
        <filter id={filterId} x="-20%" y="-40%" width="140%" height="180%">
          <feTurbulence ref={turbRef} type="fractalNoise" baseFrequency="0.012 0.035" numOctaves={1} seed={3} result="noise" />
          <feDisplacementMap ref={dispRef} in="SourceGraphic" in2="noise" scale={0} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <span
        aria-hidden
        className="absolute inset-0 -z-10 rounded-full bg-[var(--lq-c)] shadow-lg shadow-sky-500/20 transition-colors duration-500 group-hover:bg-[var(--lq-h)] group-focus-visible:bg-[var(--lq-h)]"
        style={{ filter: `url(#${filterId})` }}
      />
      {label}
    </a>
  );
}

const stop = (e: MouseEvent) => e.preventDefault();

export default function App() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-12 bg-slate-50 px-6 py-20 dark:bg-slate-950">
      <header className="text-center">
        <p className="text-xs font-semibold tracking-[0.3em] text-indigo-600 dark:text-indigo-400">LIQUID BUTTON</p>
        <h1 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">液体のように揺れるボタン</h1>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">ボタンにカーソルを乗せると、背景が波打ちます。</p>
      </header>
      <div className="flex flex-wrap items-center justify-center gap-8">
        <LiquidButton onClick={stop} />
        <LiquidButton onClick={stop} label="Shop Now" color="#f43f5e" hoverColor="#f97316" strength={20} speed={1.4} />
      </div>
    </main>
  );
}
