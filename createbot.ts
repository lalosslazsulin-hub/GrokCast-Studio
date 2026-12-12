import { GROK_BOT_SHAPES, GrokBotConfig } from './grokBotEngine';

/**
 * 1. Generate clean JSON configuration string
 */
export function serializeBotToJSON(config: GrokBotConfig): string {
  const payload = {
    version: '1.0',
    id: config.id,
    name: config.name,
    shape: config.shape,
    color: config.color,
    animation: config.animation,
    followPointer: config.followPointer,
  };
  return JSON.stringify(payload, null, 2);
}

/**
 * 2. Generate standalone, valid SVG markup for the current bot state
 */
export function buildStandaloneBotSVG(config: GrokBotConfig, size = 512): string {
  const shapeDef = GROK_BOT_SHAPES[config.shape] || GROK_BOT_SHAPES.squircle;

  const eyesMarkup =
    config.animation === 'happy'
      ? `
        <path d="M 30,50 Q 36.5,41 43,50" stroke="#FFFFFF" stroke-width="4.2" stroke-linecap="round" fill="none" />
        <path d="M 57,50 Q 63.5,41 70,50" stroke="#FFFFFF" stroke-width="4.2" stroke-linecap="round" fill="none" />
      `
      : `
        <rect x="30.3" y="39.8" width="12.4" height="16.4" rx="6.2" fill="#FFFFFF" />
        <rect x="57.3" y="39.8" width="12.4" height="16.4" rx="6.2" fill="#FFFFFF" />
      `;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${size}" height="${size}" viewBox="0 0 100 100" fill="none" xmlns="http://w3.org">
  <path d="${shapeDef.path}" fill="${config.color}" />
  <path d="${shapeDef.path}" stroke="rgba(255, 255, 255, 0.18)" stroke-width="1.5" />
  ${eyesMarkup.trim()}
</svg>`;
}

/**
 * 3. Rasterize the SVG into a high-DPI PNG Blob
 */
export async function renderBotToPNGBlob(
  config: GrokBotConfig,
  size = 512
): Promise<Blob> {
  const svgString = buildStandaloneBotSVG(config, size);
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    ctx.drawImage(img, 0, 0, size, size);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to encode PNG blob'));
      }, 'image/png');
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Helper: Trigger browser file download
 */
export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

/**
 * Helper: Copy text (JSON or SVG) to clipboard
 */
export async function copyTextToClipboard(text: string): Promise<void> {
  await navigator.clipboard.writeText(text);
}

/**
 * Helper: Copy PNG image directly to clipboard
 */
export async function copyPNGToClipboard(blob: Blob): Promise<void> {
  const item = new ClipboardItem({ 'image/png': blob });
  await navigator.clipboard.write([item]);
}
