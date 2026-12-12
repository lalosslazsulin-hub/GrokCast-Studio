this.root.querySelector('#gb-speak-btn')!.addEventListener('click', () => {
  const input = this.root.querySelector<HTMLInputElement>('#gb-voice-text')!;
  this.speakAsBot(this.activeBot, input.value);
});
