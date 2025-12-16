<script setup lang="ts">
import { Toaster } from 'vue-sonner'
import 'vue-sonner/style.css'
import { RouterView } from 'vue-router'
</script>

<template>
  <UApp>
    <Toaster richColors position="top-right" />
    <RouterView />
  </UApp>
</template>

<style scoped lang="scss"></style>
