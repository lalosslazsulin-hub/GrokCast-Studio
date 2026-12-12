export type GrokBotShape =
  | 'squircle'
  | 'circle'
  | 'hexagon'
  | 'drop'
  | 'cloud'
  | 'capsule'
  | 'starburst'
  | 'pumpkin';

export type GrokBotAnimation =
  | 'idle'
  | 'listening'
  | 'working'
  | 'speaking'
  | 'happy'
  | 'curious'
  | 'thinking';

export type CallLayoutMode = 'grid' | 'spotlight' | 'pip';

export interface GrokBotConfig {
  id: string;
  name: string;
  shape: GrokBotShape;
  color: string;
  animation: GrokBotAnimation;
  followPointer: boolean;
  isMuted?: boolean;
  isActiveSpeaker?: boolean;
}

export interface ShapeDefinition {
  id: GrokBotShape;
  label: string;
  path: string;
}

export interface ColorPreset {
  name: string;
  hex: string;
}

export const GROK_BOT_SHAPES: Record<GrokBotShape, ShapeDefinition> = {
  squircle: {
    id: 'squircle',
    label: 'Squircle',
    path: 'M 50,8 C 78,8 92,22 92,50 C 92,78 78,92 50,92 C 22,92 8,78 8,50 C 8,22 22,8 50,8 Z',
  },
  circle: {
    id: 'circle',
    label: 'Circle',
    path: 'M 50,10 C 72.1,10 90,27.9 90,50 C 90,72.1 72.1,90 50,90 C 27.9,90 10,72.1 10,50 C 10,27.9 27.9,10 50,10 Z',
  },
  hexagon: {
    id: 'hexagon',
    label: 'Hexagon',
    path: 'M 50,7 C 56,7 84,22 87,28 C 90,34 90,66 87,72 C 84,78 56,93 50,93 C 44,93 16,78 13,72 C 10,66 10,34 13,28 C 16,22 44,7 50,7 Z',
  },
  drop: {
    id: 'drop',
    label: 'Teardrop',
    path: 'M 50,6 C 65,6 90,34 90,58 C 90,80 72,93 50,93 C 28,93 10,80 10,58 C 10,34 35,6 50,6 Z',
  },
  cloud: {
    id: 'cloud',
    label: 'Cloud',
    path: 'M 32,20 C 42,10 58,10 68,20 C 82,20 92,30 92,44 C 95,58 86,74 72,78 C 62,88 38,88 28,78 C 14,74 5,58 8,44 C 8,30 18,20 32,20 Z',
  },
  capsule: {
    id: 'capsule',
    label: 'Capsule',
    path: 'M 50,6 C 72,6 84,20 84,42 L 84,58 C 84,80 72,94 50,94 C 28,94 16,80 16,58 L 16,42 C 16,20 28,6 50,6 Z',
  },
  starburst: {
    id: 'starburst',
    label: 'Starburst',
    path: 'M 50,6 C 58,6 63,16 71,19 C 79,22 88,18 92,26 C 96,34 89,42 89,50 C 89,58 96,66 92,74 C 88,82 79,78 71,81 C 63,84 58,94 50,94 C 42,94 37,84 29,81 C 21,78 12,82 8,74 C 4,66 11,58 11,50 C 11,42 4,34 8,26 C 12,18 21,22 29,19 C 37,16 42,6 50,6 Z',
  },
  pumpkin: {
    id: 'pumpkin',
    label: 'Pumpkin',
    path: 'M 50,14 C 58,10 72,12 80,22 C 92,32 94,64 82,78 C 72,88 58,88 50,84 C 42,88 28,88 18,78 C 6,64 8,32 20,22 C 28,12 42,10 50,14 Z',
  },
};

export const GROK_BOT_COLORS: ColorPreset[] = [
  { name: 'Obsidian Black', hex: '#111111' },
  { name: 'Slate Graphite', hex: '#2B2F36' },
  { name: 'Electric Cobalt', hex: '#2563EB' },
  { name: 'Hyper Violet', hex: '#7C3AED' },
  { name: 'Cyber Magenta', hex: '#DB2777' },
  { name: 'Crimson Signal', hex: '#DC2626' },
  { name: 'Solar Amber', hex: '#D97706' },
  { name: 'Emerald Pulse', hex: '#059669' },
  { name: 'Teal Matrix', hex: '#0D9488' },
  { name: 'Indigo Night', hex: '#4338CA' },
];

export const GROK_BOT_ANIMATIONS: { id: GrokBotAnimation; label: string }[] = [
  { id: 'idle', label: 'Idle Float' },
  { id: 'listening', label: 'Listening Pulse' },
  { id: 'working', label: 'Working Scan' },
  { id: 'speaking', label: 'Speaking Bounce' },
  { id: 'happy', label: 'Happy Hop' },
  { id: 'curious', label: 'Curious Tilt' },
  { id: 'thinking', label: 'Thinking Orbit' },
];

/**
 * Deterministic avatar generator from any agent ID or username string
 */
export function generateDeterministicBot(seed: string, name?: string): GrokBotConfig {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const shapeKeys = Object.keys(GROK_BOT_SHAPES) as GrokBotShape[];
  const shape = shapeKeys[Math.abs(hash) % shapeKeys.length];
  const color = GROK_BOT_COLORS[Math.abs(hash >> 4) % GROK_BOT_COLORS.length].hex;

  return {
    id: seed,
    name: name || `Grok-${Math.abs(hash % 9000) + 1000}`,
    shape,
    color,
    animation: 'idle',
    followPointer: true,
    isMuted: false,
    isActiveSpeaker: false,
  };
}

/**
 * Live interactive SVG Avatar Controller
 */
export class GrokBotRenderer {
  private container: HTMLElement;
  private config: GrokBotConfig;
  private size: number;
  private svgEl!: SVGSVGElement;
  private bodyGroup!: SVGGElement;
  private bodyPath!: SVGPathElement;
  private rimPath!: SVGPathElement;
  private eyesGroup!: SVGGElement;
  private leftEye!: SVGRectElement;
  private rightEye!: SVGRectElement;
  private happyEyes!: SVGGElement;

  private rafId: number | null = null;
  private blinkTimer: number | null = null;
  private isBlinking = false;
  private startTime = performance.now();
  private gaze = { x: 0, y: 0 };

  constructor(container: HTMLElement, config: GrokBotConfig, size = 110) {
    this.container = container;
    this.config = { ...config };
    this.size = size;
    this.buildDOM();
    this.applyStaticConfig();
    this.startLoops();
  }

  private createSvgElement<K extends keyof SVGElementTagNameMap>(
    tag: K,
    attrs: Record<string, string | number> = {}
  ): SVGElementTagNameMap[K] {
    const el = document.createElementNS('http://w3.org', tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    return el;
  }

  private buildDOM(): void {
    this.container.innerHTML = '';
    this.svgEl = this.createSvgElement('svg', {
      width: this.size,
      height: this.size,
      viewBox: '0 0 100 100',
      fill: 'none',
    });
    this.svgEl.style.overflow = 'visible';
    this.svgEl.style.userSelect = 'none';

    this.bodyGroup = this.createSvgElement('g');

    this.bodyPath = this.createSvgElement('path');
    this.bodyPath.style.transition = 'd 0.35s cubic-bezier(0.34, 1.56, 0.64, 1), fill 0.25s ease';

    this.rimPath = this.createSvgElement('path', {
      stroke: 'rgba(255, 255, 255, 0.18)',
      'stroke-width': 1.5,
    });

    this.eyesGroup = this.createSvgElement('g');

    this.leftEye = this.createSvgElement('rect', { fill: '#FFFFFF' });
    this.rightEye = this.createSvgElement('rect', { fill: '#FFFFFF' });

    this.happyEyes = this.createSvgElement('g', { display: 'none' });
    const leftArc = this.createSvgElement('path', {
      d: 'M 30,50 Q 36.5,41 43,50',
      stroke: '#FFFFFF',
      'stroke-width': 4.2,
      'stroke-linecap': 'round',
      fill: 'none',
    });
    const rightArc = this.createSvgElement('path', {
      d: 'M 57,50 Q 63.5,41 70,50',
      stroke: '#FFFFFF',
      'stroke-width': 4.2,
      'stroke-linecap': 'round',
      fill: 'none',
    });
    this.happyEyes.append(leftArc, rightArc);

    this.eyesGroup.append(this.leftEye, this.rightEye, this.happyEyes);
    this.bodyGroup.append(this.bodyPath, this.rimPath, this.eyesGroup);
    this.svgEl.append(this.bodyGroup);
    this.container.append(this.svgEl);

    // Click to wink reaction
    this.svgEl.addEventListener('click', () => this.triggerBlink(220));
  }

  public updateConfig(partial: Partial<GrokBotConfig>, size?: number): void {
    this.config = { ...this.config, ...partial };
    if (size !== undefined) {
      this.size = size;
      this.svgEl.setAttribute('width', String(size));
      this.svgEl.setAttribute('height', String(size));
    }
    this.applyStaticConfig();
  }

  private applyStaticConfig(): void {
    const shapeDef = GROK_BOT_SHAPES[this.config.shape] || GROK_BOT_SHAPES.squircle;
    this.bodyPath.setAttribute('d', shapeDef.path);
    this.bodyPath.setAttribute('fill', this.config.color);
    this.rimPath.setAttribute('d', shapeDef.path);
  }

  private triggerBlink(duration = 130): void {
    this.isBlinking = true;
    window.setTimeout(() => {
      this.isBlinking = false;
    }, duration);
  }

  private handlePointerMove = (e: PointerEvent): void => {
    if (
      !this.config.followPointer ||
      this.config.animation === 'working' ||
      this.config.animation === 'thinking'
    ) {
      return;
    }
    const rect = this.svgEl.getBoundingClientRect();
    if (!rect.width) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy) || 1;
    const factor = Math.min(dist / 200, 1) * 5.8;
    this.gaze = {
      x: (dx / dist) * factor,
      y: (dy / dist) * factor,
    };
  };

  private startLoops(): void {
    window.addEventListener('pointermove', this.handlePointerMove, { passive: true });

    const scheduleBlink = () => {
      const delay = 2200 + Math.random() * 3200;
      this.blinkTimer = window.setTimeout(() => {
        if (this.config.animation !== 'happy') {
          this.triggerBlink(130);
        }
        scheduleBlink();
      }, delay);
    };
    scheduleBlink();

    const tick = (now: number) => {
      const t = (now - this.startTime) / 1000;
      this.renderFrame(t);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private renderFrame(t: number): void {
    const anim = this.config.animation;

    // 1. Body motion transforms
    let bodyTransform = '';
    if (anim === 'working') {
      const bounceY = Math.abs(Math.sin(t * 6)) * -4.5;
      const sx = 1 + Math.cos(t * 12) * 0.035;
      const sy = 1 - Math.cos(t * 12) * 0.035;
      const tilt = Math.sin(t * 6) * 4;
      bodyTransform = `translate(50, ${50 + bounceY}) rotate(${tilt}) scale(${sx}, ${sy}) translate(-50, -50)`;
      this.gaze = { x: Math.sin(t * 4.2) * 5.5, y: Math.cos(t * 2.8) * 2.5 - 1.5 };
    } else if (anim === 'speaking') {
      const pulse = 1 + Math.abs(Math.sin(t * 9)) * 0.06;
      const sy = 1 + Math.sin(t * 18) * 0.04;
      bodyTransform = `translate(50, 50) scale(${pulse}, ${sy}) translate(-50, -50)`;
    } else if (anim === 'listening') {
      const pulse = 1 + Math.sin(t * 4) * 0.035;
      bodyTransform = `translate(50, 50) scale(${pulse}) translate(-50, -50)`;
    } else if (anim === 'happy') {
      const hop = Math.abs(Math.sin(t * 5.5)) * -4;
bodyTransform = translate(50, ${50 + hop}) scale(1.03, 0.97) translate(-50, -50);
} else if (anim === 'curious') {
const tilt = -7 + Math.sin(t * 2.5) * 2;
bodyTransform = translate(50, 50) rotate(${tilt}) translate(-50, -50);
} else if (anim === 'thinking') {
const floatY = Math.sin(t * 3) * 2;
bodyTransform = translate(0, ${floatY});
this.gaze = { x: Math.cos(t * 3.5) * 5, y: Math.sin(t * 3.5) * 3 - 2 };
} else {
const floatY = Math.sin(t * 2.2) * 1.8;
bodyTransform = translate(0, ${floatY});
}
this.bodyGroup.setAttribute('transform', bodyTransform);
this.eyesGroup.setAttribute('transform', translate(${this.gaze.x}, ${this.gaze.y}));
// 2. Eye expressions
if (anim === 'happy' && !this.isBlinking) {
this.leftEye.setAttribute('display', 'none');
this.rightEye.setAttribute('display', 'none');
this.happyEyes.setAttribute('display', 'inline');
return;
}
this.leftEye.setAttribute('display', 'inline');
this.rightEye.setAttribute('display', 'inline');
this.happyEyes.setAttribute('display', 'none');
let rx = 6.2;
let ry = 8.2;
let lScale = 1;
let rScale = 1;
if (this.isBlinking) {
rx = 6.5;
ry = 0.9;
} else if (anim === 'listening') {
rx = 6.8;
ry = 9.4;
lScale = 1.05;
rScale = 1.05;
} else if (anim === 'speaking') {
rx = 6.4;
ry = 7.5 + Math.abs(Math.sin(t * 14)) * 2.2;
} else if (anim === 'curious') {
lScale = 1.16;
rScale = 0.84;
} else if (anim === 'working') {
rx = 5.8;
ry = 7.0;
}
this.leftEye.setAttribute('x', String(36.5 - rx * lScale));
this.leftEye.setAttribute('y', String(48 - ry * lScale));
this.leftEye.setAttribute('width', String(rx * 2 * lScale));
this.leftEye.setAttribute('height', String(ry * 2 * lScale));
this.leftEye.setAttribute('rx', String(rx * lScale));
this.rightEye.setAttribute('x', String(63.5 - rx * rScale));
this.rightEye.setAttribute('y', String(48 - ry * rScale));
this.rightEye.setAttribute('width', String(rx * 2 * rScale));
this.rightEye.setAttribute('height', String(ry * 2 * rScale));
this.rightEye.setAttribute('rx', String(rx * rScale));
}
public destroy(): void {
if (this.rafId !== null) cancelAnimationFrame(this.rafId);
if (this.blinkTimer !== null) clearTimeout(this.blinkTimer);
window.removeEventListener('pointermove', this.handlePointerMove);
this.container.innerHTML = '';
}
}
