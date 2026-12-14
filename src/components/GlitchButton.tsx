import type { ComponentPropsWithoutRef, CSSProperties, MouseEvent } from 'react';

/* =========================================================
 * グリッチボタン（Glitch Button）
 * - ホバーすると、ラベルが RGB にずれて横に裂け、ノイズが走るアンカーリンク
 * - 仕組み：
 *   1. ::before / ::after に content: attr(data-text) で同じ文字を 2 枚重ね、赤系・青系に色分け
 *   2. それぞれに clip-path: inset(上% 0 下% 0) で横帯だけを切り出し、@keyframes で帯の位置と
 *      左右のずれ（--amt 倍）を steps() でコマ送りに変える。2 枚の周期を少しずらして不規則に見せる
 *   3. 本体も一瞬だけ skew / translate して「揺れ」を足し、SVG feTurbulence のノイズを重ねる
 *   4. trigger = always にすると、ホバーしなくても数秒おきに短く乱れる（ヒーローの主ボタン向け）
 * - 見た目の擬似要素は読み上げられないよう、ラベルは aria-label ではなく sr-only＋aria-hidden で 1 回だけ
 * - prefers-reduced-motion: reduce のときはアニメーションさせず、ホバーでわずかな色ずれだけ出す
 * ========================================================= */

const NOISE =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.6 -0.3'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

const CSS = `
.gb-text{position:relative;display:inline-block}
.gb-text::before,.gb-text::after{content:attr(data-text);position:absolute;inset:0;opacity:0;pointer-events:none}
.gb-text::before{color:var(--gb-a);mix-blend-mode:screen}
.gb-text::after{color:var(--gb-b);mix-blend-mode:screen}
.gb-noise{opacity:0;background-image:var(--gb-noise);mix-blend-mode:overlay;pointer-events:none}
.gb--hover:hover .gb-text::before,.gb--hover:focus-visible .gb-text::before{animation:gb-a var(--gb-s) steps(1) infinite}
.gb--hover:hover .gb-text::after,.gb--hover:focus-visible .gb-text::after{animation:gb-b calc(var(--gb-s) * 1.37) steps(1) infinite}
.gb--hover:hover .gb-shake,.gb--hover:focus-visible .gb-shake{animation:gb-shake calc(var(--gb-s) * 1.9) steps(1) infinite}
.gb--hover:hover .gb-noise,.gb--hover:focus-visible .gb-noise{animation:gb-noise calc(var(--gb-s) * .7) steps(1) infinite}
.gb--always .gb-text::before{animation:gb-ia 3.2s steps(1) infinite}
.gb--always .gb-text::after{animation:gb-ib 3.2s steps(1) infinite}
.gb--always .gb-shake{animation:gb-ishake 3.2s steps(1) infinite}
.gb--always .gb-noise{animation:gb-inoise 3.2s steps(1) infinite}
.gb--always:hover .gb-text::before,.gb--always:focus-visible .gb-text::before{animation:gb-a var(--gb-s) steps(1) infinite}
.gb--always:hover .gb-text::after,.gb--always:focus-visible .gb-text::after{animation:gb-b calc(var(--gb-s) * 1.37) steps(1) infinite}
.gb--always:hover .gb-shake,.gb--always:focus-visible .gb-shake{animation:gb-shake calc(var(--gb-s) * 1.9) steps(1) infinite}
.gb--always:hover .gb-noise,.gb--always:focus-visible .gb-noise{animation:gb-noise calc(var(--gb-s) * .7) steps(1) infinite}
@keyframes gb-ia{0%,86%{opacity:0;transform:none}88%{opacity:1;clip-path:inset(12% 0 70% 0);transform:translate(calc(var(--amt) * -1px),0)}91%{clip-path:inset(60% 0 8% 0);transform:translate(calc(var(--amt) * 1px),0)}94%{clip-path:inset(30% 0 45% 0);transform:translate(calc(var(--amt) * -.6px),0)}97%,100%{opacity:0}}
@keyframes gb-ib{0%,87%{opacity:0;transform:none}89%{opacity:1;clip-path:inset(70% 0 10% 0);transform:translate(calc(var(--amt) * 1px),0)}92%{clip-path:inset(5% 0 75% 0);transform:translate(calc(var(--amt) * -1px),0)}95%{clip-path:inset(40% 0 40% 0);transform:translate(calc(var(--amt) * 1.3px),0)}98%,100%{opacity:0}}
@keyframes gb-ishake{0%,88%{transform:none}90%{transform:translate(calc(var(--amt) * .25px),0) skewX(-8deg)}92%,100%{transform:none}}
@keyframes gb-inoise{0%,87%{opacity:0}88%{opacity:.5;background-position:0 0}92%{background-position:40px -20px}96%{opacity:.3;background-position:-30px 50px}98%,100%{opacity:0}}
@keyframes gb-a{
  0%{opacity:1;clip-path:inset(12% 0 70% 0);transform:translate(calc(var(--amt) * -1px),0)}
  20%{clip-path:inset(60% 0 8% 0);transform:translate(calc(var(--amt) * 1px),0)}
  40%{clip-path:inset(30% 0 45% 0);transform:translate(calc(var(--amt) * -.6px),0)}
  60%{clip-path:inset(80% 0 2% 0);transform:translate(calc(var(--amt) * .8px),0)}
  80%{clip-path:inset(0 0 85% 0);transform:translate(calc(var(--amt) * -1.2px),0)}
  100%{opacity:1;clip-path:inset(45% 0 35% 0);transform:translate(0,0)}
}
@keyframes gb-b{
  0%{opacity:1;clip-path:inset(70% 0 10% 0);transform:translate(calc(var(--amt) * 1px),0)}
  25%{clip-path:inset(5% 0 75% 0);transform:translate(calc(var(--amt) * -1px),0)}
  50%{clip-path:inset(40% 0 40% 0);transform:translate(calc(var(--amt) * 1.3px),0)}
  75%{clip-path:inset(20% 0 62% 0);transform:translate(calc(var(--amt) * -.5px),0)}
  100%{opacity:1;clip-path:inset(85% 0 0 0);transform:translate(0,0)}
}
@keyframes gb-shake{0%,100%{transform:none}10%{transform:translate(calc(var(--amt) * .25px),0) skewX(-8deg)}14%{transform:none}55%{transform:translate(calc(var(--amt) * -.2px),0)}58%{transform:none}}
@keyframes gb-noise{0%{opacity:.5;background-position:0 0}30%{background-position:40px -20px}60%{opacity:.25;background-position:-30px 50px}100%{opacity:.5;background-position:10px 30px}}
@media (prefers-reduced-motion: reduce){
  .gb .gb-text::before,.gb .gb-text::after,.gb .gb-shake,.gb .gb-noise{animation:none!important}
  .gb:hover .gb-text::before{opacity:.8;transform:translate(-1px,0)}.gb:hover .gb-text::after{opacity:.8;transform:translate(1px,0)}
}
`;

type Props = Omit<ComponentPropsWithoutRef<'a'>, 'children'> & {
  label?: string;
  /** hover：ホバー中だけ / always：常に数秒おきに乱れ、ホバーで激しくなる */
  trigger?: 'hover' | 'always';
  /** ずれ幅（px） */
  intensity?: number;
  /** 1 コマ周期の長さ（ms）。小さいほど速く乱れる */
  speed?: number;
  /** ずれ色 1 */
  colorA?: string;
  /** ずれ色 2 */
  colorB?: string;
};

export function GlitchButton({
  label = 'ENTER SITE',
  trigger = 'hover',
  intensity = 6,
  speed = 420,
  colorA = '#ff2a6d',
  colorB = '#05d9e8',
  href = '#',
  className = '',
  style,
  ...rest
}: Props) {
  const vars = {
    '--gb-a': colorA,
    '--gb-b': colorB,
    '--amt': intensity,
    '--gb-s': `${speed}ms`,
    '--gb-noise': NOISE,
    ...style,
  } as CSSProperties;

  return (
    <a
      href={href}
      style={vars}
      className={`gb gb--${trigger} relative inline-flex h-14 items-center justify-center overflow-hidden bg-zinc-950 px-10 font-mono text-sm font-bold tracking-[0.25em] text-white outline-none ring-1 ring-white/15 transition-shadow duration-300 hover:ring-white/40 focus-visible:ring-2 focus-visible:ring-[var(--gb-b)] ${className}`}
      {...rest}
    >
      <style>{CSS}</style>
      <span className="sr-only">{label}</span>
      <span aria-hidden className="gb-shake relative inline-block">
        <span className="gb-text whitespace-nowrap" data-text={label}>
          {label}
        </span>
      </span>
      <span aria-hidden className="gb-noise absolute inset-0" />
    </a>
  );
}

const stop = (e: MouseEvent) => e.preventDefault();

export default function App() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center gap-12 overflow-hidden bg-black px-6 py-20 text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{ backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.06) 0 1px, transparent 1px 3px)' }}
      />
      <header className="relative text-center">
        <p className="font-mono text-xs tracking-[0.4em] text-white/50">GLITCH BUTTON</p>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">ホバーで乱れるボタン</h1>
        <p className="mt-3 text-sm text-white/60">左はホバー中だけ、右は常に数秒おきに乱れます。</p>
      </header>
      <div className="relative flex flex-wrap items-center justify-center gap-6">
        <GlitchButton onClick={stop} />
        <GlitchButton onClick={stop} trigger="always" label="PLAY TRAILER" colorA="#facc15" colorB="#a855f7" />
      </div>
    </main>
  );
}
