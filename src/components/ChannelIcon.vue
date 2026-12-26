<template>
  <span class="channel-icon" :style="{ width: size + 'px', height: size + 'px', background: meta.soft, color: meta.color }" :title="meta.label">
    <component :is="ICONS[meta.icon]" />
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ChannelKey } from '@/types'
import { CHANNELS } from '@/data/catalog'
import { ICONS } from '@/utils/icons'

const props = withDefaults(defineProps<{ channel: ChannelKey; size?: number }>(), { size: 36 })
const meta = computed(() => CHANNELS[props.channel])
</script>
