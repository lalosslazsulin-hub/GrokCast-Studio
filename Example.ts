<script setup lang="ts">
import { ref } from 'vue'
import GrokBotAvatar, { type BotState, type BotShape } from './GrokBotAvatar.vue'

const currentState = ref<BotState>('idle')
const currentShape = ref<BotShape>('squircle')
const botColor = ref('#111111')
</script>

<template>
  <div class="demo-stage">
    <GrokBotAvatar
      :size="128"
      :state="currentState"
      :shape="currentShape"
      :color="botColor"
    />

    <div class="controls">
      <button
        v-for="s in (['idle', 'listening', 'working', 'happy', 'curious'] as BotState[])"
        :key="s"
        :class="{ active: currentState === s }"
        @click="currentState = s"
      >
        {{ s }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.demo-stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  padding: 40px;
}
.controls {
  display: flex;
  gap: 8px;
}
button {
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid #ddd;
  background: #fff;
  cursor: pointer;
  text-transform: capitalize;
}
button.active {
  background: #111;
  color: #fff;
  border-color: #111;
}
</style>
          
