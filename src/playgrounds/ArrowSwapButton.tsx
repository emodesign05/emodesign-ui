import { ArrowSwapButton } from '../components/ArrowSwapButton';
import { definePlayground } from '../playground/types';

type V = {
  label: string;
  direction: 'right' | 'up-right' | 'down';
  duration: number;
  accent: string;
  variant: 'pill' | 'text';
};

export default definePlayground<V>({
  note: 'ボタンにカーソルを乗せると、矢印が抜けて反対側から次の矢印が入ってきます。',
  controls: [
    { key: 'label', label: 'ラベル', type: 'text', default: '詳しく見る' },
    {
      key: 'direction',
      label: '矢印の向き',
      type: 'select',
      default: 'right',
      options: [
        { value: 'right', label: '右' },
        { value: 'up-right', label: '右上（外部リンク風）' },
        { value: 'down', label: '下（ページ内リンク風）' },
      ],
    },
    { key: 'duration', label: '動きの時間', type: 'range', min: 200, max: 1000, step: 50, default: 450, unit: 'ms' },
    { key: 'accent', label: '丸の塗り色', type: 'color', default: '#4f46e5' },
    {
      key: 'variant',
      label: '見た目',
      type: 'select',
      default: 'pill',
      options: [
        { value: 'pill', label: 'ボタン型' },
        { value: 'text', label: '文字リンク型' },
      ],
    },
  ],
  render: (v) => (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 dark:bg-slate-950">
      <ArrowSwapButton {...v} onClick={(e) => e.preventDefault()} />
    </main>
  ),
});
