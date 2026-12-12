import {
  GrokBotVoiceSynthesizer,
  deriveAdaptiveVoiceProfile,
} from './grokBotVoiceEngine';

// Inside GrokBotStudio class properties:
private voiceEngine = new GrokBotVoiceSynthesizer();

// Helper method inside GrokBotStudio:
private speakAsBot(bot: GrokBotConfig, customLine?: string): void {
  const previousAnim = bot.animation;
  const line =
    customLine ||
    `Hi, I'm ${bot.name}. Running in ${bot.shape} form with ${previousAnim} energy.`;

  const profile = this.voiceEngine.speak(bot, line, {
    onStart: () => {
      bot.animation = 'speaking';
      bot.isActiveSpeaker = true;
      this.refreshParticipantTile(bot);
      if (bot.id === this.activeBot.id) this.syncAllPreviews();
    },
    onEnd: () => {
      bot.animation = previousAnim === 'speaking' ? 'idle' : previousAnim;
      bot.isActiveSpeaker = false;
      this.refreshParticipantTile(bot);
      if (bot.id === this.activeBot.id) this.syncAllPreviews();
    },
  });

  if (bot.id === this.activeBot.id) {
    this.updateVoiceStatsUI(profile);
  }
}

private updateVoiceStatsUI(profile = deriveAdaptiveVoiceProfile(this.activeBot)): void {
  const badge = this.root.querySelector('#gb-voice-stats');
  if (badge) {
    badge.textContent = `Pitch: ${profile.pitch}× • Speed: ${profile.rate}× • Synth: ${profile.waveform}`;
  }
}

private refreshParticipantTile(bot: GrokBotConfig): void {
  const renderer = this.callRenderers.get(bot.id);
  renderer?.updateConfig(bot);
  const tileEl = this.root.querySelector(`[data-participant-id="${bot.id}"]`);
  if (tileEl) {
    tileEl.classList.toggle('speaking', Boolean(bot.isActiveSpeaker));
    const statusEl = tileEl.querySelector('.gb-tile-status');
    if (statusEl) statusEl.textContent = bot.isMuted ? 'Muted' : bot.animation;
  }
}

const speakBtn = this.root.querySelector('#gb-toggle-speaker')!;
speakBtn.onclick = () => {
this.activeBot.isActiveSpeaker = !this.activeBot.isActiveSpeaker;
this.activeBot.animation = this.activeBot.isActiveSpeaker ? 'speaking' : 'idle';
speakBtn.classList.toggle('active', this.activeBot.isActiveSpeaker);
this.syncAllPreviews();
};
this.root.querySelector('#gb-add-bot')!.addEventListener('click', () => {
if (this.callParticipants.length >= 6) return;
const newBot = generateDeterministicBot(bot-${Date.now()});
newBot.animation = 'listening';
this.callParticipants.push(newBot);
this.renderCallStage();
});
}
private renderCallStage(): void {
const stage = this.root.querySelector('#gb-call-stage');
if (!stage) return;
this.callRenderers.forEach((r) => r.destroy());
this.callRenderers.clear();
stage.innerHTML = '';
stage.className = gb-call-stage layout-${this.callLayout};
if (this.callLayout === 'pip') {
// Simulated shared screen + floating PiP tiles
const screenEl = document.createElement('div');
screenEl.className = 'gb-shared-screen';
screenEl.innerHTML = <div class="gb-screen-mock"> <div class="gb-screen-bar"><span></span><span></span><span></span> Live Workspace Screen Share</div> <pre>const session = await grok.connect({ mode: "multimodal", avatars: true });</pre> </div>;
stage.appendChild(screenEl);
const pipStrip = document.createElement('div');
pipStrip.className = 'gb-pip-strip';
this.callParticipants.forEach((p, idx) => {
pipStrip.appendChild(this.createVideoTile(p, idx === 0 ? 76 : 64));
});
stage.appendChild(pipStrip);
return;
}
this.callParticipants.forEach((participant, index) => {
const isSpotlightHero = this.callLayout === 'spotlight' && index === 0;
const avatarSize = isSpotlightHero ? 156 : 96;
const tile = this.createVideoTile(participant, avatarSize);
if (isSpotlightHero) tile.classList.add('spotlight-main');
stage.appendChild(tile);
});
}
private createVideoTile(bot: GrokBotConfig, avatarSize: number): HTMLElement {
const tile = document.createElement('div');
tile.className = gb-video-tile ${bot.isActiveSpeaker ? 'speaking' : ''};
tile.dataset.participantId = bot.id;
// Subtle tinted backdrop derived from bot color
tile.style.background = radial-gradient(circle at 50% 45%, ${bot.color}28 0%, #16181d 75%);
const avatarHost = document.createElement('div');
avatarHost.className = 'gb-tile-avatar';
const footer = document.createElement('div');
footer.className = 'gb-tile-footer';
footer.innerHTML = <span class="gb-tile-name">${bot.name}</span> <span class="gb-tile-status">${bot.isMuted ? 'Muted' : bot.animation}</span>;
tile.append(avatarHost, footer);
const renderer = new GrokBotRenderer(avatarHost, bot, avatarSize);
this.callRenderers.set(bot.id, renderer);
// Clicking any participant tile makes them the active speaker
tile.onclick = () => {
this.callParticipants.forEach((p) => {
p.isActiveSpeaker = p.id === bot.id;
});
this.activeBot.isActiveSpeaker = this.activeBot.id === bot.id;
this.root.querySelectorAll('.gb-video-tile').forEach((el) => {
el.classList.toggle('speaking', el.getAttribute('data-participant-id') === bot.id);
});
};
return tile;
}
}
