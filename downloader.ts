import {
  serializeBotToJSON,
  buildStandaloneBotSVG,
  renderBotToPNGBlob,
  triggerDownload,
  copyTextToClipboard,
  copyPNGToClipboard,
} from './grokBotExporter';

private bindExportControls(): void {
  const toast = this.root.querySelector<HTMLElement>('#gb-export-toast')!;
  const slug = () =>
    this.activeBot.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'grok-bot';

  const notify = (msg: string) => {
    toast.textContent = msg;
    window.setTimeout(() => {
      if (toast.textContent === msg) toast.textContent = '';
    }, 2200);
  };

  // JSON
  this.root.querySelector('#gb-dl-json')!.addEventListener('click', () => {
    const json = serializeBotToJSON(this.activeBot);
    triggerDownload(new Blob([json], { type: 'application/json' }), `${slug()}.json`);
    notify('Downloaded JSON config');
  });

  this.root.querySelector('#gb-cp-json')!.addEventListener('click', async () => {
    await copyTextToClipboard(serializeBotToJSON(this.activeBot));
    notify('Copied JSON to clipboard');
  });

  // SVG
  this.root.querySelector('#gb-dl-svg')!.addEventListener('click', () => {
    const svg = buildStandaloneBotSVG(this.activeBot, 512);
    triggerDownload(new Blob([svg], { type: 'image/svg+xml' }), `${slug()}.svg`);
    notify('Downloaded SVG vector');
  });

  this.root.querySelector('#gb-cp-svg')!.addEventListener('click', async () => {
    await copyTextToClipboard(buildStandaloneBotSVG(this.activeBot, 512));
    notify('Copied SVG code to clipboard');
  });

  // PNG
  this.root.querySelector('#gb-dl-png')!.addEventListener('click', async () => {
    const pngBlob = await renderBotToPNGBlob(this.activeBot, 512);
    triggerDownload(pngBlob, `${slug()}.png`);
    notify('Downloaded 512×512 PNG');
  });

  this.root.querySelector('#gb-cp-png')!.addEventListener('click', async () => {
    const pngBlob = await renderBotToPNGBlob(this.activeBot, 512);
    await copyPNGToClipboard(pngBlob);
    notify('Copied PNG image to clipboard');
  });
}
