<script setup lang="ts">
import { teams, projects } from '@/data/projects'
import { ArrowUpRight } from 'lucide-vue-next'

const getDomain = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}
</script>

<template>
  <div class="mx-auto max-w-3xl px-5 py-14 sm:px-6 sm:py-20 space-y-14">
    <section class="animate-fade-in space-y-2">
      <h1 class="text-2xl sm:text-3xl font-bold tracking-tight">项目</h1>
      <p class="text-sm text-muted-foreground">参与共建的团队，以及写过的一些东西。</p>
    </section>

    <!-- GitHub 贡献 -->
    <section class="space-y-3 animate-fade-in" style="animation-delay: 0.05s">
      <div class="flex items-baseline justify-between">
        <h2 class="text-sm font-medium text-foreground">GitHub 贡献</h2>
        <a
          href="https://github.com/Re-BeiChen"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-0.5 font-mono text-xs text-muted-foreground editorial-link"
        >
          @Re-BeiChen
          <ArrowUpRight class="h-3 w-3 opacity-60" />
        </a>
      </div>
      <a
        href="https://github.com/Re-BeiChen"
        target="_blank"
        rel="noopener noreferrer"
        class="block overflow-x-auto rounded-lg border border-border/80 bg-card p-4 transition-colors hover:border-foreground/30"
      >
        <img
          src="https://ghchart.rshah.org/52525b/Re-BeiChen"
          alt="GitHub Contribution Calendar"
          class="min-w-[580px] w-full h-auto dark:invert dark:hue-rotate-180 dark:opacity-85"
          loading="lazy"
        />
      </a>
    </section>

    <!-- 团队 -->
    <section class="space-y-3 animate-fade-in" style="animation-delay: 0.1s">
      <div class="flex items-baseline justify-between">
        <h2 class="text-sm font-medium text-foreground">我的团队</h2>
        <span class="font-mono text-xs text-muted-foreground">{{ teams.length }}</span>
      </div>
      <div class="divide-y divide-border/70 border-y border-border/70">
        <a
          v-for="team in teams"
          :key="team.name"
          :href="team.url"
          target="_blank"
          rel="noopener noreferrer"
          class="group flex items-center justify-between gap-4 py-3.5 transition-colors hover:bg-accent/40 -mx-3 px-3 rounded-md"
        >
          <div class="min-w-0 flex flex-col sm:flex-row sm:items-baseline sm:gap-3">
            <span class="text-sm font-medium text-foreground">{{ team.name }}</span>
            <span class="text-xs text-muted-foreground">{{ team.description }}</span>
          </div>
          <div class="flex shrink-0 items-center gap-2 text-xs font-mono text-muted-foreground">
            <span class="hidden sm:inline">{{ getDomain(team.url) }}</span>
            <ArrowUpRight class="h-3.5 w-3.5 opacity-50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
          </div>
        </a>
      </div>
    </section>

    <!-- 项目 -->
    <section class="space-y-3 animate-fade-in" style="animation-delay: 0.15s">
      <div class="flex items-baseline justify-between">
        <h2 class="text-sm font-medium text-foreground">开源项目</h2>
        <span class="font-mono text-xs text-muted-foreground">{{ projects.length }}</span>
      </div>
      <div class="divide-y divide-border/70 border-y border-border/70">
        <a
          v-for="project in projects"
          :key="project.name"
          :href="project.url"
          target="_blank"
          rel="noopener noreferrer"
          class="group flex items-start justify-between gap-4 py-4 transition-colors hover:bg-accent/40 -mx-3 px-3 rounded-md"
        >
          <div class="min-w-0 space-y-1">
            <p class="font-mono text-sm font-medium text-foreground truncate">{{ project.name }}</p>
            <p class="text-xs sm:text-sm text-muted-foreground">{{ project.description }}</p>
          </div>
          <ArrowUpRight class="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground opacity-50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
        </a>
      </div>
    </section>

    <p class="text-xs text-muted-foreground/75 animate-fade-in" style="animation-delay: 0.2s">
      更多想法还在慢慢实现中，敬请期待~
    </p>
  </div>
</template>
