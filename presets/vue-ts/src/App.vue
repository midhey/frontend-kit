<script setup lang="ts">
import { computed, onUnmounted, ref, watchEffect } from 'vue';

const isNight = ref(false);
const count = ref(0);
const themeLabel = computed(() =>
  isNight.value ? 'Включить светлую тему' : 'Включить тёмную тему',
);

watchEffect(() => {
  if (isNight.value) document.documentElement.dataset.theme = 'night';
  else delete document.documentElement.dataset.theme;
});

onUnmounted(() => {
  delete document.documentElement.dataset.theme;
});
</script>

<template>
  <main id="main" class="demo container">
    <header class="demo__header">
      <div class="demo__section">
        <p class="demo__eyebrow">Vue TypeScript</p>
        <h1>Тонкий Vue-пресет поверх общего foundation.</h1>
        <p class="demo__intro">
          Компоненты используют те же runtime-токены, Sass preset и asset pipeline, что и
          Vanilla-версия.
        </p>
      </div>
      <button
        class="button button--secondary"
        type="button"
        :aria-pressed="isNight"
        @click="isNight = !isNight"
      >
        {{ themeLabel }}
      </button>
    </header>

    <div class="demo__grid">
      <section class="demo__surface" aria-labelledby="vue-foundation-title">
        <h2 id="vue-foundation-title">Общий style foundation</h2>
        <ul class="status-list">
          <li class="status-list__success">Семантические токены подключены</li>
          <li class="status-list__warning">Framework-код изолирован в пресете</li>
          <li class="status-list__danger">Raw-цвета по-прежнему запрещены</li>
        </ul>
      </section>

      <section class="demo__surface" aria-labelledby="vue-state-title">
        <h2 id="vue-state-title">Состояние Vue</h2>
        <p>Счётчик: {{ count }}</p>
        <div class="demo__actions">
          <button class="button" type="button" @click="count += 1">Увеличить</button>
          <button
            class="button button--secondary"
            type="button"
            :disabled="count === 0"
            @click="count = 0"
          >
            Сбросить
          </button>
        </div>
      </section>
    </div>
  </main>
</template>
