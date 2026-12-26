<template>
  <span class="status-pill" :style="{ color: meta.color, background: meta.bg }">
    <i :style="{ background: meta.dot }"></i>{{ meta.label }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { CampaignStatus } from '@/types'
import { STATUS_META } from '@/data/catalog'

const props = defineProps<{ status: CampaignStatus }>()
const meta = computed(() => STATUS_META[props.status])
</script>
