<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useIntro } from '@/composables/useIntro'
import { useBirthday } from '@/composables/useBirthday'
import { ArrowUpRight, ArrowRight, Cake, Sparkles } from 'lucide-vue-next'
import BirthdayConfetti from '@/components/BirthdayConfetti.vue'

const { introPlayed, finishIntro } = useIntro()
const { age, isBirthday, refreshBirthdayInfo } = useBirthday()
const confettiRef = ref<InstanceType<typeof BirthdayConfetti> | null>(null)

const replayConfetti = () => {
  confettiRef.value?.celebrate()
}

const introVisible = ref(introPlayed.value)
const introLifted = ref(introPlayed.value)
const introDone = ref(introPlayed.value)

const nanjingTime = ref('')
let clockTimer: number | undefined

const updateClock = () => {
  nanjingTime.value = new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).format(new Date())
}

const tags = ['Web 开发', 'Vue.js', 'Minecraft', '服务器运维']

const hobbies = [
  { title: 'Minecraft', desc: '就是通过 MC 才认识的朋友' },
  { title: '绘画', desc: '一点，就一点，素描倒是画过不过也好久没画了' },
  { title: '瓦、三角洲、王者', desc: '最近在打的，很菜 🤗' },
  { title: '记录生活', desc: '堕落中', strike: true }
]

onMounted(() => {
  refreshBirthdayInfo()
  updateClock()
  clockTimer = window.setInterval(() => {
    updateClock()
    refreshBirthdayInfo()
  }, 10000)

  if (!introPlayed.value) {
    requestAnimationFrame(() => {
      introVisible.value = true
    })
    setTimeout(() => {
      introLifted.value = true
    }, 600)
    setTimeout(() => {
      introDone.value = true
      finishIntro()
    }, 1150)
  }
})

onBeforeUnmount(() => {
  if (clockTimer) clearInterval(clockTimer)
})
</script>

<template>
  <div class="mx-auto max-w-3xl px-5 py-14 sm:px-6 sm:py-20">
    <BirthdayConfetti v-if="isBirthday && introDone" ref="confettiRef" />

    <!-- Hero -->
    <section
      class="origin-left"
      :style="{
        transform: introLifted ? 'none' : 'translateY(calc(32vh - 90px)) scale(1.1)',
        opacity: introVisible ? 1 : 0,
        transition: 'transform 0.85s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1)'
      }"
    >
      <div class="flex flex-col-reverse gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div class="space-y-3">
          <p class="font-mono text-xs text-muted-foreground">
            {{ age }} 岁 · 江苏南京<span v-if="nanjingTime"> · {{ nanjingTime }}</span>
          </p>
          <h1 class="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            你好，我是北尘
          </h1>
          <div
            v-if="isBirthday"
            class="flex flex-wrap items-center gap-3 rounded-xl border border-amber-400/45 bg-gradient-to-r from-amber-500/[0.09] via-rose-400/[0.07] to-transparent px-3.5 py-2.5"
          >
            <div class="flex items-center gap-2 text-xs sm:text-sm font-medium text-amber-800 dark:text-amber-200">
              <Cake class="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" />
              <span>今天是我的 {{ age }} 岁生日</span>
              <span class="font-serif italic text-amber-700/75 dark:text-amber-300/75 hidden sm:inline">Happy Birthday!</span>
            </div>
            <button
              type="button"
              class="ml-auto inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-background/70 px-2.5 py-0.5 text-[11px] font-medium text-amber-800 dark:text-amber-200 transition-colors hover:bg-amber-500/15"
              @click="replayConfetti"
            >
              <Sparkles class="h-3 w-3" />
              <span>放礼花</span>
            </button>
          </div>
          <p class="text-base text-muted-foreground">
            热爱折腾与创造。
            <span class="font-serif italic text-foreground/80 ml-1">Dream is the voyage!</span>
          </p>

          <div v-if="introDone" class="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 text-sm animate-fade-in">
            <router-link
              to="/projects"
              class="group inline-flex items-center gap-1 font-medium text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground"
            >
              <span>查看项目</span>
              <ArrowRight class="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </router-link>

            <a
              href="https://blog.beichen.icu/"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-0.5 text-muted-foreground editorial-link"
            >
              <span>博客</span>
              <ArrowUpRight class="h-3.5 w-3.5 opacity-60" />
            </a>

            <a
              href="https://github.com/Re-BeiChen"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-0.5 text-muted-foreground editorial-link"
            >
              <span>GitHub</span>
              <ArrowUpRight class="h-3.5 w-3.5 opacity-60" />
            </a>

            <router-link
              to="/socials"
              class="text-muted-foreground editorial-link"
            >
              联系我
            </router-link>
          </div>
        </div>

        <div class="relative shrink-0 self-start sm:self-center">
          <div
            v-if="isBirthday"
            class="pointer-events-none absolute -inset-1.5 rounded-[22px] bg-gradient-to-tr from-amber-400/45 via-rose-300/35 to-amber-200/45 blur-[6px]"
          />
          <img
            src="/images/Favicon.webp"
            alt="北尘"
            class="relative h-44 w-44 sm:h-56 sm:w-56 rounded-2xl object-cover shadow-md"
            :class="isBirthday ? 'ring-2 ring-amber-400/70' : 'ring-1 ring-border'"
          />
          <button
            v-if="isBirthday"
            type="button"
            class="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full border border-amber-400/60 bg-card text-amber-600 dark:text-amber-300 shadow-sm transition-transform hover:scale-110"
            title="生日快乐！点我放彩带"
            @click="replayConfetti"
          >
            <Cake class="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>

    <!-- 正文双栏目录网格 -->
    <div v-if="introDone" class="mt-14 divide-y divide-border/70 border-t border-border/70">
      <!-- 01 关于 -->
      <section class="grid grid-cols-1 gap-4 py-10 sm:grid-cols-12 animate-fade-in" style="animation-delay: 0.06s">
        <div class="sm:col-span-4">
          <h2 class="text-sm font-medium text-foreground flex items-baseline gap-2">
            <span class="font-mono text-xs text-muted-foreground/70">01</span>
            <span>关于</span>
          </h2>
        </div>
        <div class="sm:col-span-8 space-y-4">
          <div class="space-y-3 text-[15px] leading-7 text-muted-foreground">
            <p class="text-foreground/90">性格老实，好相处，欢迎交友。</p>
            <p>名字来源？记不太清了，我就这一个网名，或许你就在哪个莫名其妙的网站看到我了呢（❌）</p>
            <p>大概是 24 年 1 月份几个朋友开始玩开发了我也就跟风 develop 了（❌），不过很菜，当时就是想搞搞博客啥的，所以没咋认真学。</p>
            <p>目前随自己抽奖箱般的大脑时不时蹦出来一个想法，然后做到一半开启咕咕咕（❌）</p>
          </div>

          <div class="flex flex-wrap gap-2 pt-2">
            <span
              v-for="tag in tags"
              :key="tag"
              class="rounded-md border border-border/80 bg-secondary/50 px-2.5 py-0.5 text-xs text-foreground/80"
            >
              {{ tag }}
            </span>
          </div>
        </div>
      </section>

      <!-- 02 涉猎 -->
      <section class="grid grid-cols-1 gap-4 py-10 sm:grid-cols-12 animate-fade-in" style="animation-delay: 0.12s">
        <div class="sm:col-span-4">
          <h2 class="text-sm font-medium text-foreground flex items-baseline gap-2">
            <span class="font-mono text-xs text-muted-foreground/70">02</span>
            <span>涉猎</span>
          </h2>
        </div>
        <div class="sm:col-span-8 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
          <div v-for="item in hobbies" :key="item.title" class="space-y-1">
            <h3 class="text-sm font-medium text-foreground">{{ item.title }}</h3>
            <p
              class="text-sm leading-relaxed text-muted-foreground"
              :class="item.strike ? 'line-through opacity-70' : ''"
            >
              {{ item.desc }}
            </p>
          </div>
        </div>
      </section>

      <!-- 03 致谢 -->
      <section class="grid grid-cols-1 gap-4 py-10 sm:grid-cols-12 animate-fade-in" style="animation-delay: 0.18s">
        <div class="sm:col-span-4">
          <h2 class="text-sm font-medium text-foreground flex items-baseline gap-2">
            <span class="font-mono text-xs text-muted-foreground/70">03</span>
            <span>致谢</span>
          </h2>
        </div>
        <div class="sm:col-span-8 flex flex-wrap gap-x-8 gap-y-2.5 text-sm text-muted-foreground">
          <a href="https://github.com/Re-BeiChen" target="_blank" rel="noopener noreferrer" class="editorial-link">
            GitHub 代码托管
          </a>
          <a href="https://www.cloudflare.com/" target="_blank" rel="noopener noreferrer" class="editorial-link">
            Cloudflare CDN 加速
          </a>
          <router-link to="/thanks" class="editorial-link">
            所有支持我的朋友们
          </router-link>
        </div>
      </section>
    </div>
  </div>
</template>
