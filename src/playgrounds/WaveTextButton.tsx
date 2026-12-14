import { WaveTextButton } from '../components/WaveTextButton';
import { definePlayground } from '../playground/types';

type V = {
  label: string;
  effect: 'jump' | 'scale' | 'color';
  amplitude: number;
  stagger: number;
  duration: number;
  loop: boolean;
  accent: string;
};

export default definePlayground<V>({
  note: 'ボタンにカーソルを乗せるたびに波が走ります。「繰り返す」を ON にすると、ホバー中ずっと続きます。',
  controls: [
    { key: 'label', label: 'ラベル', type: 'text', default: 'Start Your Journey' },
    {
      key: 'effect',
      label: '跳ね方',
      type: 'select',
      default: 'jump',
      options: [
        { value: 'jump', label: '上下に跳ねる' },
        { value: 'scale', label: '膨らむ' },
        { value: 'color', label: '色が走る' },
      ],
    },
    { key: 'amplitude', label: '跳ねる強さ', type: 'range', min: 2, max: 20, step: 1, default: 8, unit: 'px' },
    { key: 'stagger', label: '1 文字ごとの遅れ', type: 'range', min: 10, max: 120, step: 5, default: 35, unit: 'ms' },
    { key: 'duration', label: '1 文字が跳ねる時間', type: 'range', min: 250, max: 1500, step: 50, default: 600, unit: 'ms' },
    { key: 'loop', label: 'ホバー中は繰り返す', type: 'toggle', default: false },
    { key: 'accent', label: '色が走るときの色', type: 'color', default: '#f472b6' },
  ],
  render: (v) => (
    <main className="flex min-h-screen items-center justify-center bg-white px-6 dark:bg-slate-950">
      <WaveTextButton {...v} onClick={(e) => e.preventDefault()} />
    </main>
  ),
});
