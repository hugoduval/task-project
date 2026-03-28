<template>
  <MainLayout>
    <div class="planner-view">
      <header class="planner-view__header">
        <h1 class="planner-view__title">{{ t.planner.title }}</h1>
        <p class="planner-view__subtitle">{{ t.planner.subtitle }}</p>
      </header>

      <DayPlannerPanel />
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { useI18n } from '@/i18n'
import MainLayout from '@/templates/MainLayout.vue'
import DayPlannerPanel from '@/components/organisms/DayPlannerPanel.vue'

const { t } = useI18n()
</script>

<style scoped>
.planner-view {
  max-width: 800px;
  margin: 0 auto;
}

.planner-view__header {
  margin-bottom: var(--s-6);
}

.planner-view__title {
  font-family: var(--font-display);
  font-size: 1.8rem;
  font-weight: 700;
  color: var(--c-text);
  margin-bottom: var(--s-1);
}

.planner-view__subtitle {
  font-family: var(--font-mono);
  font-size: 0.85rem;
  color: var(--c-text-muted);
}
</style>
