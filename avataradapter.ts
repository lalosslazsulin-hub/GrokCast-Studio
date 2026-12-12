.grok-bot-adaptive {
  --gb-base: #111111;
  --gb-tint: #2b2f36;
  --gb-rim: rgba(255, 255, 255, 0.18);
  --gb-glow: rgba(17, 17, 17, 0.35);
  --gb-eye: #ffffff;
  position: relative;
  display: inline-grid;
  place-items: center;
  border-radius: 28%;
  filter: drop-shadow(0 10px 22px var(--gb-glow));
  transition: filter 0.3s ease, transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
  user-select: none;
  cursor: pointer;
}
.grok-bot-adaptive:hover {
  transform: translateY(-2px) scale(1.03);
}
.grok-bot-adaptive svg {
  width: 100%;
  height: 100%;
  overflow: visible;
  animation: gb-float 3.4s ease-in-out infinite;
}
.grok-bot-adaptive .gb-silhouette {
  fill: var(--gb-base);
  stroke: var(--gb-rim);
  stroke-width: 1.6;
  transition: fill 0.3s ease, stroke 0.3s ease, d 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.grok-bot-adaptive .gb-eye {
  fill: var(--gb-eye);
  transform-origin: center;
  animation: gb-blink 4.8s infinite;
  transition: fill 0.25s ease;
}
@keyframes gb-float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-2.4px); }
}
@keyframes gb-blink {
  0%, 94%, 100% { transform: scaleY(1); }
  97% { transform: scaleY(0.12); }
}
