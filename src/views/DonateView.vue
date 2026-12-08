<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'
</script>

<template>
  <div class="mx-auto max-w-3xl px-5 py-14 sm:px-6 sm:py-20 space-y-12">
    <section class="animate-fade-in space-y-2">
      <h1 class="text-2xl sm:text-3xl font-bold tracking-tight">打赏</h1>
      <p class="text-sm text-muted-foreground">其实收款码被我偷偷藏起来了。</p>
    </section>

    <section class="border-t border-border/70 pt-10 space-y-6 animate-fade-in" style="animation-delay: 0.06s">
      <div class="max-w-xl space-y-4 text-[15px] leading-8 text-muted-foreground">
        <p class="text-foreground">
          谢谢你愿意点进这个页面，这本身就已经让我很开心了。
        </p>
        <p>
          想了想，还是把收款码撤掉了。比起请我喝杯咖啡，不如留点时间多和我聊聊天——聊聊最近在打什么游戏、踩了什么奇怪的坑，或者只是随便吐槽两句生活里的琐事都好。
        </p>
        <p>
          平时对着电脑和生活里的杂事忙忙碌碌的，偶尔也会觉得有点累。如果能在屏幕另一端遇到愿意说说话的朋友，一起放松一下心情，对我来说就已经是最好的支持了。
        </p>
        <p class="font-serif italic text-foreground/80 pt-1">
          心意我收下啦，钱就留着给自己买点好吃的吧。
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 text-sm">
        <router-link
          to="/socials"
          class="group inline-flex items-center gap-1 font-medium text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground"
        >
          <span>找我聊聊天</span>
          <ArrowRight class="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </router-link>

        <router-link
          to="/links"
          class="text-muted-foreground editorial-link"
        >
          去友链串串门
        </router-link>
      </div>
    </section>
  </div>
</template>
