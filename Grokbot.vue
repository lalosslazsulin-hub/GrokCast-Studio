<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'

export type BotState = 'idle' | 'listening' | 'working' | 'happy' | 'curious'
export type BotShape = 'squircle' | 'circle' | 'hexagon' | 'drop'

interface Props {
  size?: number
  color?: string
  shape?: BotShape
  state?: BotState
  followPointer?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 96,
  color: '#111111',
  shape: 'squircle',
  state: 'idle',
  followPointer: true,
})

const svgRef = ref<SVGSVGElement | null>(null)
const gaze = ref({ x: 0, y: 0 })
const isBlinking = ref(false)
const phase = ref(0)

let rafId: number | null = null
let blinkTimer: ReturnType<typeof setTimeout> | null = null
let startTime = performance.now()

// Base SVG path definitions normalized to a 100x100 viewBox
const SHAPES: Record<BotShape, string> = {
  squircle:
    'M 50,8 C 78,8 92,22 92,50 C 92,78 78,92 50,92 C 22,92 8,78 8,50 C 8,22 22,8 50,8 Z',
  circle:
    'M 50,10 C 72.1,10 90,27.9 90,50 C 90,72.1 72.1,90 50,90 C 27.9,90 10,72.1 10,50 C 10,27.9 27.9,10 50,10 Z',
  hexagon:
    'M 50,7 C 56,7 84,22 87,28 C 90,34 90,66 87,72 C 84,78 56,93 50,93 C 44,93 16,78 13,72 C 10,66 10,34 13,28 C 16,22 44,7 50,7 Z',
  drop:
    'M 50,6 C 65,6 90,34 90,58 C 90,80 72,93 50,93 C 28,93 10,80 10,58 C 10,34 35,6 50,6 Z',
}

// Animation loop for subtle breathing, floating, and working bounce
const animate = (now: number) => {
  const t = (now - startTime) / 1000
  phase.value = t

  if (props.state === 'working') {
    // Autonomous scanning gaze while working
    gaze.value = {
      x: Math.sin(t * 4.2) * 5.5,
      y: Math.cos(t * 2.8) * 2.5 - 1.5,
    }
  }

  rafId = requestAnimationFrame(animate)
}

// Natural randomized blinking loop
const scheduleBlink = () => {
  const nextDelay = 2200 + Math.random() * 3400
  blinkTimer = setTimeout(() => {
    if (props.state !== 'happy') {
      isBlinking.value = true
      setTimeout(() => {
        isBlinking.value = false
      }, 130)
    }
    scheduleBlink()
  }, nextDelay)
}

// Cursor gaze tracking
const handlePointerMove = (e: PointerEvent) => {
  if (!props.followPointer || props.state === 'working' || !svgRef.value) return
  const rect = svgRef.value.getBoundingClientRect()
  const cx = rect.left + rect.width / 2
  const cy = rect.top + rect.height / 2
  const dx = e.clientX - cx
  const dy = e.clientY - cy
  const dist = Math.hypot(dx, dy) || 1
  const maxOffset = 6
  const factor = Math.min(dist / 180, 1) * maxOffset

  gaze.value = {
    x: (dx / dist) * factor,
    y: (dy / dist) * factor,
  }
}

onMounted(() => {
  rafId = requestAnimationFrame(animate)
  scheduleBlink()
  window.addEventListener('pointermove', handlePointerMove, { passive: true })
})

onUnmounted(() => {
  if (rafId) cancelAnimationFrame(rafId)
  if (blinkTimer) clearTimeout(blinkTimer)
  window.removeEventListener('pointermove', handlePointerMove)
})

watch(
  () => props.state,
  (newState) => {
    if (newState === 'idle') {
      gaze.value = { x: 0, y: 0 }
    }
  }
)

// Dynamic body transform per lifecycle state
const bodyTransform = computed(() => {
  const t = phase.value
  switch (props.state) {
    case 'working': {
      const bounceY = Math.abs(Math.sin(t * 6)) * -4.5
      const squashX = 1 + Math.cos(t * 12) * 0.035
      const squashY = 1 - Math.cos(t * 12) * 0.035
      const tilt = Math.sin(t * 6) * 4
      return `translate(50, ${50 + bounceY}) rotate(${tilt}) scale(${squashX}, ${squashY}) translate(-50, -50)`
    }
    case 'listening': {
      const pulse = 1 + Math.sin(t * 4) * 0.03
      return `translate(50, 50) scale(${pulse}) translate(-50, -50)`
    }
    case 'happy': {
      const hop = Math.abs(Math.sin(t * 5)) * -3
      return `translate(50, ${50 + hop}) scale(1.03, 0.97) translate(-50, -50)`
    }
    case 'curious': {
      return `translate(50, 50) rotate(-7) translate(-50, -50)`
    }
    default: {
      // Gentle idle float
      const floatY = Math.sin(t * 2.2) * 1.8
      return `translate(0, ${floatY})`
    }
  }
})

// Eye geometry & expressions
const eyeDimensions = computed(() => {
  if (isBlinking.value) {
    return { rx: 6.5, ry: 0.9, leftScale: 1, rightScale: 1 }
  }
  switch (props.state) {
    case 'listening':
      return { rx: 6.8, ry: 9.2, leftScale: 1.05, rightScale: 1.05 }
    case 'working':
      return { rx: 5.8, ry: 7.2, leftScale: 1, rightScale: 1 }
    case 'curious':
      return { rx: 6.2, ry: 8.5, leftScale: 1.15, rightScale: 0.85 }
    default:
      return { rx: 6.2, ry: 8.2, leftScale: 1, rightScale: 1 }
  }
})

const eyeGroupTransform = computed(() => {
  const gx = gaze.value.x
  const gy = gaze.value.y
  return `translate(${gx}, ${gy})`
})
</script>

<template>
  <svg
    ref="svgRef"
    :width="size"
    :height="size"
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://w3.org"
    class="grok-bot-avatar"
    role="img"
    :aria-label="`Grok Bot avatar (${state})`"
  >
    <g :transform="bodyTransform">
      <!-- Outer body silhouette -->
      <path
        :d="SHAPES[shape]"
        :fill="color"
        class="bot-body"
      />

      <!-- Subtle rim highlight matching Grok Bot's crisp vector finish -->
      <path
        :d="SHAPES[shape]"
        stroke="rgba(255, 255, 255, 0.14)"
        stroke-width="1.5"
      />

      <!-- Eyes layer -->
      <g :transform="eyeGroupTransform" class="bot-eyes">
        <!-- Happy crescent eyes -->
        <template v-if="state === 'happy' && !isBlinking">
          <path
            d="M 30,50 Q 36.5,41 43,50"
            stroke="#FFFFFF"
            stroke-width="4.2"
            stroke-linecap="round"
            fill="none"
          />
          <path
            d="M 57,50 Q 63.5,41 70,50"
            stroke="#FFFFFF"
            stroke-width="4.2"
            stroke-linecap="round"
            fill="none"
          />
        </template>

        <!-- Standard / Reactive pill eyes -->
        <template v-else>
          <rect
            :x="36.5 - eyeDimensions.rx * eyeDimensions.leftScale"
            :y="48 - eyeDimensions.ry * eyeDimensions.leftScale"
            :width="eyeDimensions.rx * 2 * eyeDimensions.leftScale"
            :height="eyeDimensions.ry * 2 * eyeDimensions.leftScale"
            :rx="eyeDimensions.rx * eyeDimensions.leftScale"
            fill="#FFFFFF"
          />
          <rect
            :x="63.5 - eyeDimensions.rx * eyeDimensions.rightScale"
            :y="48 - eyeDimensions.ry * eyeDimensions.rightScale"
            :width="eyeDimensions.rx * 2 * eyeDimensions.rightScale"
            :height="eyeDimensions.ry * 2 * eyeDimensions.rightScale"
            :rx="eyeDimensions.rx * eyeDimensions.rightScale"
            fill="#FFFFFF"
          />
        </template>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.grok-bot-avatar {
  display: inline-block;
  user-select: none;
  overflow: visible;
}

.bot-body {
  transition: d 0.35s cubic-bezier(0.34, 1.56, 0.64, 1), fill 0.25s ease;
}
</style>
