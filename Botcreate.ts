<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { createAvatar } from 'grok-bot-avatar-engine'

const props = withDefaults(
  defineProps<{
    agentId?: string
    state?: 'idle' | 'working' | 'listening'
    size?: number
  }>(),
  {
    agentId: '33cf1aae-3a51-452d-b761-34a6ccb62201',
    state: 'idle',
    size: 96,
  }
)

const containerRef = ref<HTMLElement | null>(null)
let avatarInstance: ReturnType<typeof createAvatar> | null = null

const mountAvatar = () => {
  if (!containerRef.value) return
  containerRef.value.innerHTML = ''
  avatarInstance = createAvatar(containerRef.value, {
    agentId: props.agentId,
    state: props.state,
    size: props.size,
  })
}

onMounted(mountAvatar)
watch(() => [props.agentId, props.state, props.size], mountAvatar)
onUnmounted(() => {
  avatarInstance?.destroy?.()
})
</script>

<template>
  <div ref="containerRef" :style="{ width: `${size}px`, height: `${size}px` }" />
</template>
