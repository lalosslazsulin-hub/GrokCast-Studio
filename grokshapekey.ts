export type GrokShapeKey = 'squircle' | 'circle' | 'hexagon' | 'cloud' | 'starburst';

const PATHS: Record<GrokShapeKey, string> = {
  squircle: 'M50,8 C78,8 92,22 92,50 C92,78 78,92 50,92 C22,92 8,78 8,50 C8,22 22,8 50,8 Z',
  circle: 'M50,10 C72.1,10 90,27.9 90,50 C90,72.1 72.1,90 50,90 C27.9,90 10,72.1 10,50 C10,27.9 27.9,10 50,10 Z',
  hexagon: 'M50,7 C56,7 84,22 87,28 C90,34 90,66 87,72 C84,78 56,93 50,93 C44,93 16,78 13,72 C10,66 10,34 13,28 C16,22 44,7 50,7 Z',
  cloud: 'M32,20 C42,10 58,10 68,20 C82,20 92,30 92,44 C95,58 86,74 72,78 C62,88 38,88 28,78 C14,74 5,58 8,44 C8,30 18,20 32,20 Z',
  starburst: 'M50,6 C58,6 63,16 71,19 C79,22 88,18 92,26 C96,34 89,42 89,50 C89,58 96,66 92,74 C88,82 79,78 71,81 C63,84 58,94 50,94 C42,94 37,84 29,81 C21,78 12,82 8,74 C4,66 11,58 11,50 C11,42 4,34 8,26 C12,18 21,22 29,19 C37,16 42,6 50,6 Z',
};

export function mountAdaptiveGrokBot(
  host: HTMLElement,
  hexColor: string,
  shape: GrokShapeKey = 'squircle',
  size = 104
): (nextColor: string, nextShape?: GrokShapeKey) => void {
  const wrap = document.createElement('div');
  wrap.className = 'grok-bot-adaptive';
  wrap.style.width = `${size}px`;
  wrap.style.height = `${size}px`;
  wrap.innerHTML = `<svg viewBox="0 0 100 100" fill="none">
    <path class="gb-silhouette" d="${PATHS[shape]}" />
    <rect class="gb-eye" x="30.3" y="39.8" width="12.4" height="16.4" rx="6.2" />
    <rect class="gb-eye" x="57.3" y="39.8" width="12.4" height="16.4" rx="6.2" />
  </svg>`;
  host.replaceChildren(wrap);

  const applyTheme = (hex: string, s?: GrokShapeKey) => {
    const clean = hex.replace('#', '').padEnd(6, '0');
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    const luma = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    wrap.style.setProperty('--gb-base', `#${clean}`);
    wrap.style.setProperty('--gb-glow', `rgba(${r}, ${g}, ${b}, 0.42)`);
    wrap.style.setProperty('--gb-rim', luma > 0.65 ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.22)');
    wrap.style.setProperty('--gb-eye', luma > 0.72 ? '#111111' : '#ffffff');
    if (s) wrap.querySelector('.gb-silhouette')?.setAttribute('d', PATHS[s]);
  };

  applyTheme(hexColor, shape);
  return applyTheme;
}
