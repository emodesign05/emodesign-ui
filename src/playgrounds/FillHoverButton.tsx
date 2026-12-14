import { FillHoverButton } from '../components/FillHoverButton';
import { definePlayground } from '../playground/types';

type V = {
  label: string;
  mode: 'up' | 'left' | 'diagonal' | 'circle';
  color: string;
  textColor: string;
  duration: number;
  shape: 'pill' | 'rounded' | 'square';
};

export default definePlayground<V>({
  note: '「円形」は、カーソルが入った位置から広がり、出た位置へ縮みます。いろいろな方向から出入りしてみてください。',
  controls: [
    { key: 'label', label: 'ラベル', type: 'text', default: 'お問い合わせ' },
    {
      key: 'mode',
      label: '塗り方',
      type: 'select',
      default: 'circle',
      options: [
        { value: 'up', label: '下から立ち上がる' },
        { value: 'left', label: '左から流れ込む' },
        { value: 'diagonal', label: '斜めの帯' },
        { value: 'circle', label: '円形（カーソル位置から）' },
      ],
    },
    { key: 'color', label: '塗り色', type: 'color', default: '#4f46e5' },
    { key: 'textColor', label: 'ホバー時の文字色', type: 'color', default: '#ffffff' },
    { key: 'duration', label: '塗りの時間', type: 'range', min: 150, max: 1200, step: 50, default: 500, unit: 'ms' },
    {
      key: 'shape',
      label: '角の形',
      type: 'select',
      default: 'pill',
      options: [
        { value: 'pill', label: '丸' },
        { value: 'rounded', label: '角丸' },
        { value: 'square', label: '四角' },
      ],
    },
  ],
  render: (v) => (
    <main className="flex min-h-screen items-center justify-center bg-white px-6 dark:bg-slate-950">
      <FillHoverButton {...v} onClick={(e) => e.preventDefault()} />
    </main>
  ),
});
