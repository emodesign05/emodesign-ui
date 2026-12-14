import { RollingTextButton } from '../components/RollingTextButton';
import { definePlayground } from '../playground/types';

type V = {
  label: string;
  hoverLabel: string;
  direction: 'up' | 'down';
  stagger: number;
  duration: number;
  variant: 'dark' | 'light' | 'outline';
  showArrow: boolean;
};

export default definePlayground<V>({
  note: 'ボタンにカーソルを乗せる（Tab キーでフォーカスする）と文字が転がります。',
  controls: [
    { key: 'label', label: 'ラベル', type: 'text', default: 'View Projects' },
    { key: 'hoverLabel', label: 'ホバー後のラベル', hint: '空欄なら同じ文字が 1 文字ずつ転がります', type: 'text', default: '' },
    {
      key: 'direction',
      label: '転がる向き',
      type: 'select',
      default: 'up',
      options: [
        { value: 'up', label: '上へ' },
        { value: 'down', label: '下へ' },
      ],
    },
    { key: 'stagger', label: '1 文字ごとの遅れ', hint: '0 で一斉に転がります', type: 'range', min: 0, max: 80, step: 5, default: 25, unit: 'ms' },
    { key: 'duration', label: '転がる時間', type: 'range', min: 200, max: 1200, step: 50, default: 500, unit: 'ms' },
    {
      key: 'variant',
      label: '見た目',
      type: 'select',
      default: 'dark',
      options: [
        { value: 'dark', label: '濃い塗り' },
        { value: 'light', label: '白' },
        { value: 'outline', label: '枠線' },
      ],
    },
    { key: 'showArrow', label: '矢印を付ける', type: 'toggle', default: true },
  ],
  render: (v) => (
    <main className="flex min-h-screen items-center justify-center bg-white px-6 dark:bg-slate-950">
      <RollingTextButton {...v} hoverLabel={v.hoverLabel || undefined} onClick={(e) => e.preventDefault()} />
    </main>
  ),
});
