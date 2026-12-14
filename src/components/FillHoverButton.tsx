import { useRef } from 'react';
import type { ComponentPropsWithoutRef, CSSProperties, MouseEvent, PointerEvent } from 'react';

/* =========================================================
 * 塗りつぶしホバーボタン（Fill Hover Button）
 * - ホバーで背景が塗りつぶされるアンカーリンク。塗り方を 4 種類から選べる
 *   up：下から立ち上がる / left：左から流れ込む / diagonal：斜めの帯が横切って埋まる /
 *   circle：カーソルが入った位置から円が広がり、出た位置へ縮んで消える
 * - 仕組み：
 *   1. ボタンの中に塗り用の span を置き、transform（translate / scale）だけで動かす（再レイアウトなし）
 *   2. circle は pointerenter / pointerleave の座標を CSS 変数 --x / --y に入れ、そこを中心に scale(0→1)。
 *      円の半径 --r は「その点からいちばん遠い角までの距離」にして、どこから入っても全面を覆う
 *   3. diagonal は横幅を広げて skewX した帯を、左外から右へ移動させる
 * - 文字色は塗り色の上で読めるよう、ホバー時に textColor へ切り替える
 * - prefers-reduced-motion: reduce のときは動かさず、色だけ切り替える
 * ========================================================= */

const CSS = `
.fhb{position:relative;isolation:isolate;overflow:hidden;transition:color var(--fhb-d) cubic-bezier(.22,1,.36,1),border-color var(--fhb-d)}
.fhb:hover,.fhb:focus-visible{color:var(--fhb-tc);border-color:var(--fhb-c)}
.fhb-fill{position:absolute;z-index:-1;background:var(--fhb-c);pointer-events:none;transition:transform var(--fhb-d) cubic-bezier(.22,1,.36,1)}
.fhb--up .fhb-fill{inset:0;transform:translateY(101%)}
.fhb--left .fhb-fill{inset:0;transform:translateX(-101%)}
.fhb--diagonal .fhb-fill{top:0;bottom:0;left:-25%;width:150%;transform:translateX(-101%) skewX(-24deg)}
.fhb--circle .fhb-fill{left:var(--x,50%);top:var(--y,50%);width:calc(var(--r,200px) * 2);height:calc(var(--r,200px) * 2);margin:calc(var(--r,200px) * -1) 0 0 calc(var(--r,200px) * -1);border-radius:9999px;transform:scale(0)}
.fhb:hover .fhb-fill,.fhb:focus-visible .fhb-fill{transform:none}
.fhb--diagonal:hover .fhb-fill,.fhb--diagonal:focus-visible .fhb-fill{transform:translateX(0) skewX(-24deg)}
@media (prefers-reduced-motion: reduce){.fhb-fill{transition:opacity .2s!important;transform:none!important;opacity:0}.fhb:hover .fhb-fill,.fhb:focus-visible .fhb-fill{opacity:1}}
`;

type Mode = 'up' | 'left' | 'diagonal' | 'circle';

type Props = Omit<ComponentPropsWithoutRef<'a'>, 'children'> & {
  label?: string;
  /** 塗り方 */
  mode?: Mode;
  /** 塗り色 */
  color?: string;
  /** ホバー時の文字色 */
  textColor?: string;
  /** 塗りにかかる時間（ms） */
  duration?: number;
  /** 角の丸み */
  shape?: 'pill' | 'rounded' | 'square';
};

const SHAPES = { pill: 'rounded-full', rounded: 'rounded-xl', square: 'rounded-none' } as const;

export function FillHoverButton({
  label = 'お問い合わせ',
  mode = 'circle',
  color = '#4f46e5',
  textColor = '#ffffff',
  duration = 500,
  shape = 'pill',
  href = '#',
  className = '',
  style,
  onPointerEnter,
  onPointerLeave,
  ...rest
}: Props) {
  const ref = useRef<HTMLAnchorElement>(null);

  // circle 用：入った / 出た位置を CSS 変数へ（再レンダリングせずに直接書き込む）
  const setOrigin = (e: PointerEvent<HTMLAnchorElement>) => {
    const el = ref.current;
    if (!el || mode !== 'circle') return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const radius = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
    el.style.setProperty('--x', `${x}px`);
    el.style.setProperty('--y', `${y}px`);
    el.style.setProperty('--r', `${radius + 2}px`);
  };

  const vars = { '--fhb-c': color, '--fhb-tc': textColor, '--fhb-d': `${duration}ms`, ...style } as CSSProperties;

  return (
    <a
      ref={ref}
      href={href}
      style={vars}
      onPointerEnter={(e) => {
        setOrigin(e);
        onPointerEnter?.(e);
      }}
      onPointerLeave={(e) => {
        setOrigin(e);
        onPointerLeave?.(e);
      }}
      className={`fhb fhb--${mode} inline-flex h-14 items-center justify-center border border-slate-300 px-8 text-sm font-semibold text-slate-900 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:border-slate-700 dark:text-slate-100 dark:focus-visible:ring-offset-slate-950 ${SHAPES[shape]} ${className}`}
      {...rest}
    >
      <style>{CSS}</style>
      <span aria-hidden className="fhb-fill" />
      {label}
    </a>
  );
}

const stop = (e: MouseEvent) => e.preventDefault();

export default function App() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-12 bg-white px-6 py-20 dark:bg-slate-950">
      <header className="text-center">
        <p className="text-xs font-semibold tracking-[0.3em] text-indigo-600 dark:text-indigo-400">FILL HOVER</p>
        <h1 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">背景が塗りつぶされるボタン</h1>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">円形は、カーソルが入った位置から広がります。</p>
      </header>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <FillHoverButton onClick={stop} mode="up" label="下から" color="#0f172a" />
        <FillHoverButton onClick={stop} mode="left" label="左から" color="#0891b2" shape="rounded" />
        <FillHoverButton onClick={stop} mode="diagonal" label="斜めに" color="#e11d48" shape="square" />
        <FillHoverButton onClick={stop} mode="circle" label="円形に広がる" />
      </div>
    </main>
  );
}
