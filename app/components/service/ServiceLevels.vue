<template>
  <ul class="service-levels">
    <li v-for="level in levels" :key="level.title">
      <div><h3>{{ level.title }}</h3><p>{{ level.note }}</p></div>
      <p class="service-level-price"><b>{{ level.price === null ? '評估後報價' : formatPrice(level.price) + ' 起' }}</b><span>約 {{ level.weeks[0] }}–{{ level.weeks[1] }} 週</span></p>
    </li>
  </ul>
</template>

<script setup>
import { formatPrice } from '~/data/services'

defineProps({ levels: { type: Array, required: true } })
</script>
