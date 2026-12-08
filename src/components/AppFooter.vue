<script setup lang="ts">
import { useBirthday } from '@/composables/useBirthday'

const { isBirthday } = useBirthday()
</script>

<template>
  <footer class="mt-auto w-full border-t border-border/60">
    <div class="mx-auto flex max-w-3xl flex-col gap-3 px-5 py-8 text-xs text-muted-foreground sm:flex-row sm:items-end sm:justify-between sm:px-6">
      <div class="space-y-1.5">
        <p>
          © 2023 – Now
          <router-link to="/" class="font-medium text-foreground hover:underline underline-offset-4">北尘</router-link>
          · 保留所有权利
        </p>
        <p class="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-muted-foreground/80">
          <a
            href="https://icp.gov.moe/?keyword=20243001"
            target="_blank"
            rel="noopener noreferrer"
            class="transition-colors hover:text-foreground"
          >
            萌ICP备20243001号
          </a>
          <span class="opacity-40">/</span>
          <a
            href="https://beian.miit.gov.cn/"
            target="_blank"
            rel="noopener noreferrer"
            class="transition-colors hover:text-foreground"
          >
            苏ICP备2025206224号-2
          </a>
        </p>
      </div>

      <p class="font-serif italic text-sm text-muted-foreground/80">
        {{ isBirthday ? 'Happy Birthday, BeiChen.' : 'Dream is the voyage.' }}
      </p>
    </div>
  </footer>
</template>
