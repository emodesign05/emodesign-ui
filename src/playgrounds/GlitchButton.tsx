import { GlitchButton } from '../components/GlitchButton';
import { definePlayground } from '../playground/types';

type V = {
  label: string;
  trigger: 'hover' | 'always';
  intensity: number;
  speed: number;
  colorA: string;
  colorB: string;
};

export default definePlayground<V>({
  note: 'ボタンにカーソルを乗せるとグリッチします。「常に」は数秒おきに短く乱れ、ホバーで激しくなります。',
  controls: [
    { key: 'label', label: 'ラベル', type: 'text', default: 'ENTER SITE' },
    {
      key: 'trigger',
      label: '乱れるタイミング',
      type: 'select',
      default: 'hover',
      options: [
        { value: 'hover', label: 'ホバー中だけ' },
        { value: 'always', label: '常に（数秒おき）' },
      ],
    },
    { key: 'intensity', label: 'ずれ幅', type: 'range', min: 1, max: 16, step: 1, default: 6, unit: 'px' },
    { key: 'speed', label: '1 コマ周期', hint: '小さいほど速く乱れます', type: 'range', min: 150, max: 1200, step: 10, default: 420, unit: 'ms' },
    { key: 'colorA', label: 'ずれ色 1', type: 'color', default: '#ff2a6d' },
    { key: 'colorB', label: 'ずれ色 2', type: 'color', default: '#05d9e8' },
  ],
  render: (v) => (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-6">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{ backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.06) 0 1px, transparent 1px 3px)' }}
      />
      <GlitchButton {...v} onClick={(e) => e.preventDefault()} />
    </main>
  ),
});
