<script setup lang="ts">
import { ref } from 'vue'
import { friendLinks } from '@/data/friends'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { ArrowUpRight, Check, Copy } from 'lucide-vue-next'

const copied = ref(false)

const siteInfoText = `名称：北尘的小窝
链接：https://www.beichen.icu
图标：https://www.beichen.icu/images/Favicon.webp
简介：梦想即是远航！Dream is the voyage!`

const copySiteInfo = async () => {
  try {
    await navigator.clipboard.writeText(siteInfoText)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {}
}

const requirements = [
  '使用 HTTPS 并配置有效证书',
  '非商业性质的个人站点',
  '站点信息完整（图标、标题、域名）',
  '内容健康，设计美观',
  '能够稳定访问'
]
</script>

<template>
  <div class="mx-auto max-w-3xl px-5 py-14 sm:px-6 sm:py-20 space-y-14">
    <section class="animate-fade-in space-y-2">
      <div class="flex items-baseline gap-2.5">
        <h1 class="text-2xl sm:text-3xl font-bold tracking-tight">友情链接</h1>
        <span class="font-mono text-xs text-muted-foreground">{{ friendLinks.length }}</span>
      </div>
      <p class="text-sm text-muted-foreground">一些很棒的个人站点与朋友们。</p>
    </section>

    <!-- 友链网格 -->
    <section class="grid grid-cols-1 gap-3 sm:grid-cols-2 animate-fade-in" style="animation-delay: 0.06s">
      <a
        v-for="link in friendLinks"
        :key="link.name"
        :href="link.url"
        target="_blank"
        rel="noopener noreferrer"
        class="group flex items-start gap-3.5 rounded-lg border border-border/75 bg-card/60 p-3.5 transition-colors hover:border-foreground/30 hover:bg-accent/40"
      >
        <Avatar class="h-10 w-10 shrink-0 ring-1 ring-border">
          <AvatarImage :src="link.avatar" :alt="link.name" loading="lazy" />
          <AvatarFallback class="text-xs">{{ link.name[0] }}</AvatarFallback>
        </Avatar>
        <div class="min-w-0 flex-1">
          <div class="flex items-center justify-between gap-2">
            <h3 class="truncate text-sm font-medium text-foreground">{{ link.name }}</h3>
            <ArrowUpRight class="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-70" />
          </div>
          <p class="mt-0.5 text-xs leading-relaxed text-muted-foreground line-clamp-2">
            {{ link.description }}
          </p>
        </div>
      </a>
    </section>

    <!-- 申请友链 -->
    <section class="grid grid-cols-1 gap-8 border-t border-border/70 pt-10 sm:grid-cols-12 animate-fade-in" style="animation-delay: 0.12s">
      <div class="sm:col-span-5 space-y-3">
        <h2 class="text-sm font-medium text-foreground">申请友链</h2>
        <ul class="space-y-1.5 text-xs leading-relaxed text-muted-foreground">
          <li v-for="req in requirements" :key="req" class="flex items-start gap-2">
            <span class="text-muted-foreground/60">—</span>
            <span>{{ req }}</span>
          </li>
        </ul>
        <p class="pt-1 text-xs text-muted-foreground">
          添加后请通过
          <router-link to="/socials" class="editorial-link text-foreground">社交平台</router-link>
          联系我交换。
        </p>
      </div>

      <div class="sm:col-span-7 space-y-3">
        <div class="flex items-center justify-between">
          <h2 class="text-sm font-medium text-foreground">本站信息</h2>
          <button
            type="button"
            class="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
            @click="copySiteInfo"
          >
            <Check v-if="copied" class="h-3.5 w-3.5" />
            <Copy v-else class="h-3.5 w-3.5" />
            <span>{{ copied ? '已复制' : '复制' }}</span>
          </button>
        </div>

        <div class="rounded-lg border border-border/80 bg-card/60 p-4 space-y-1.5 text-xs leading-relaxed">
          <p><span class="text-muted-foreground">名称：</span>北尘的小窝</p>
          <p>
            <span class="text-muted-foreground">链接：</span>
            <a href="https://www.beichen.icu" target="_blank" class="editorial-link">https://www.beichen.icu</a>
          </p>
          <p>
            <span class="text-muted-foreground">图标：</span>
            <a href="https://www.beichen.icu/images/Favicon.webp" target="_blank" class="editorial-link">https://www.beichen.icu/images/Favicon.webp</a>
          </p>
          <p><span class="text-muted-foreground">简介：</span>梦想即是远航！Dream is the voyage!</p>
        </div>
      </div>
    </section>
  </div>
</template>
