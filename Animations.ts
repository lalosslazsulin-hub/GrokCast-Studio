this.root.querySelector('#gb-add-bot')!.addEventListener('click', () => {
  if (this.callParticipants.length >= 6) return;
  const newBot = generateDeterministicBot(`bot-${Date.now()}`);
  newBot.animation = 'happy';
  this.callParticipants.push(newBot);
  this.renderCallStage();
  this.speakAsBot(newBot, `${newBot.name} joined the call!`);
});
