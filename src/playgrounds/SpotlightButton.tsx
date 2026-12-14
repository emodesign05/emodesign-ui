import { SpotlightButton } from '../components/SpotlightButton';
import { definePlayground } from '../playground/types';

type V = {
  label: string;
  color: string;
  size: number;
  intensity: number;
  showIcon: boolean;
};

export default definePlayground<V>({
  note: 'ボタンの上でカーソルを動かすと、光と枠のハイライトがついてきます。',
  controls: [
    { key: 'label', label: 'ラベル', type: 'text', default: 'Get Early Access' },
    { key: 'color', label: '光の色', type: 'color', default: '#a78bfa' },
    { key: 'size', label: '光の半径', type: 'range', min: 30, max: 200, step: 5, default: 90, unit: 'px' },
    { key: 'intensity', label: '光の濃さ', type: 'range', min: 0.1, max: 1, step: 0.05, default: 0.55 },
    { key: 'showIcon', label: 'アイコンを付ける', type: 'toggle', default: true },
  ],
  render: (v) => (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6">
      <SpotlightButton {...v} onClick={(e) => e.preventDefault()} />
    </main>
  ),
});
