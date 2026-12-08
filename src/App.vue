<script setup lang="ts">
import { watch, onBeforeUnmount } from 'vue'
import AppHeader from '@/components/AppHeader.vue'
import AppFooter from '@/components/AppFooter.vue'
import LocalMusicPlayer from '@/components/LocalMusicPlayer.vue'
import { TooltipProvider } from '@/components/ui/tooltip'
import { introActive } from '@/composables/useIntro'
import { useBirthday } from '@/composables/useBirthday'

const { isBirthday } = useBirthday()

watch(isBirthday, (val) => {
  document.documentElement.classList.toggle('birthday-theme', val)
}, { immediate: true })

onBeforeUnmount(() => {
  document.documentElement.classList.remove('birthday-theme')
})
</script>

<template>
  <TooltipProvider>
    <div class="relative flex min-h-screen flex-col">
      <!-- 生日限定顶部香槟金细光条与柔和烛光氛围 -->
      <template v-if="isBirthday">
        <div
          class="fixed inset-x-0 top-0 z-[60] h-[3px] bg-gradient-to-r from-amber-300 via-rose-300 to-amber-400 dark:from-amber-400/90 dark:via-rose-400/80 dark:to-amber-300/90"
          aria-hidden="true"
        />
        <div class="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
          <div
            class="absolute -top-40 left-1/2 -translate-x-1/2 h-[380px] w-[720px] rounded-full bg-gradient-to-r from-amber-300/20 via-rose-200/20 to-orange-200/20 blur-3xl dark:from-amber-500/12 dark:via-rose-500/10 dark:to-amber-600/12"
          />
        </div>
      </template>

      <AppHeader />
      <main class="flex-1 pb-12">
        <router-view v-slot="{ Component }">
          <transition name="page" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
      <Transition name="rise">
        <AppFooter v-show="!introActive" />
      </Transition>
      <Transition name="rise">
        <LocalMusicPlayer v-show="!introActive" />
      </Transition>
    </div>
  </TooltipProvider>
</template>

<style>
.page-enter-active {
  transition:
    opacity 0.3s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}
.page-leave-active {
  transition:
    opacity 0.14s ease-in,
    transform 0.14s ease-in;
}
.page-enter-from {
  opacity: 0;
  transform: translateY(6px);
}
.page-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
.rise-enter-active {
  transition:
    opacity 0.4s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}
.rise-enter-from {
  opacity: 0;
  transform: translateY(10px);
}
</style>
