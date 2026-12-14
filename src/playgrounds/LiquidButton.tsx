import { LiquidButton } from '../components/LiquidButton';
import { definePlayground } from '../playground/types';

type V = {
  label: string;
  color: string;
  hoverColor: string;
  strength: number;
  speed: number;
  detail: number;
};

export default definePlayground<V>({
  note: 'ボタンにカーソルを乗せると背景が波打ち、離すと元の形に戻ります。',
  controls: [
    { key: 'label', label: 'ラベル', type: 'text', default: 'Dive In' },
    { key: 'color', label: '背景色', type: 'color', default: '#0ea5e9' },
    { key: 'hoverColor', label: 'ホバー時の背景色', type: 'color', default: '#6366f1' },
    { key: 'strength', label: '変形の強さ', type: 'range', min: 2, max: 40, step: 1, default: 14, unit: 'px' },
    { key: 'speed', label: 'ゆらぎの速さ', type: 'range', min: 0.2, max: 4, step: 0.1, default: 1, unit: '×' },
    { key: 'detail', label: 'ゆらぎの細かさ', hint: '大きいほど細かく波打ちます', type: 'range', min: 0.3, max: 3, step: 0.1, default: 1, unit: '×' },
  ],
  render: (v) => (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 dark:bg-slate-950">
      <LiquidButton {...v} onClick={(e) => e.preventDefault()} />
    </main>
  ),
});
