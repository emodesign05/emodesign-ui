import { BorderDrawButton } from '../components/BorderDrawButton';
import { definePlayground } from '../playground/types';

type V = {
  label: string;
  mode: 'draw' | 'split' | 'loop';
  color: string;
  strokeWidth: number;
  radius: number;
  duration: number;
};

export default definePlayground<V>({
  note: 'ボタンにカーソルを乗せると枠線が描かれます。「回り続ける」はホバー中ずっと光が一周します。',
  controls: [
    { key: 'label', label: 'ラベル', type: 'text', default: 'Read the Story' },
    {
      key: 'mode',
      label: '描き方',
      type: 'select',
      default: 'draw',
      options: [
        { value: 'draw', label: '1 本で一周' },
        { value: 'split', label: '2 本が出会う' },
        { value: 'loop', label: '光が回り続ける' },
      ],
    },
    { key: 'color', label: '線の色', type: 'color', default: '#4f46e5' },
    { key: 'strokeWidth', label: '線の太さ', type: 'range', min: 1, max: 6, step: 0.5, default: 2, unit: 'px' },
    { key: 'radius', label: '角の丸み', hint: '28px 以上でほぼ完全な丸', type: 'range', min: 0, max: 40, step: 1, default: 0, unit: 'px' },
    { key: 'duration', label: '一周の時間', type: 'range', min: 300, max: 3000, step: 100, default: 900, unit: 'ms' },
  ],
  render: (v) => (
    <main className="flex min-h-screen items-center justify-center bg-white px-6 dark:bg-slate-950">
      <BorderDrawButton {...v} onClick={(e) => e.preventDefault()} />
    </main>
  ),
});
