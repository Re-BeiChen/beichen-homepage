<script setup lang="ts">
import { ref } from 'vue'
import { socialLinks, type SocialLink } from '@/data/socials'
import {
  Mail, MessageCircle, MessageSquare, Send, Music, Tv,
  ArrowUpRight, Copy, Check, QrCode, X
} from 'lucide-vue-next'

const iconMap: Record<string, any> = {
  'mail': Mail,
  'message-circle': MessageCircle,
  'message-square': MessageSquare,
  'send': Send,
  'music': Music,
  'tv': Tv
}

const copiedLabel = ref<string | null>(null)
const qrModal = ref<{ src: string; title: string; subtitle: string } | null>(null)

const isImageUrl = (url: string) => /\.(png|jpe?g|webp|gif)$/i.test(url)

const getCopyValue = (item: SocialLink) => {
  if (item.label === '微信') return 'BeiChen_2009'
  return item.text
}

const copyText = async (item: SocialLink, e: Event) => {
  e.preventDefault()
  e.stopPropagation()
  try {
    await navigator.clipboard.writeText(getCopyValue(item))
    copiedLabel.value = item.label
    setTimeout(() => {
      if (copiedLabel.value === item.label) copiedLabel.value = null
    }, 1800)
  } catch {}
}

const handleCardClick = (item: SocialLink, e: Event) => {
  if (isImageUrl(item.url)) {
    e.preventDefault()
    qrModal.value = {
      src: item.url,
      title: `${item.label}二维码`,
      subtitle: item.text
    }
  }
}
</script>

<template>
  <div class="mx-auto max-w-3xl px-5 py-14 sm:px-6 sm:py-20 space-y-12">
    <section class="animate-fade-in space-y-2">
      <h1 class="text-2xl sm:text-3xl font-bold tracking-tight">社交平台</h1>
      <p class="text-sm text-muted-foreground">可以在这些地方找到我，欢迎随时联系。</p>
    </section>

    <section class="divide-y divide-border/70 border-y border-border/70 animate-fade-in" style="animation-delay: 0.06s">
      <a
        v-for="item in socialLinks"
        :key="item.label"
        :href="item.url"
        :target="item.external && !isImageUrl(item.url) ? '_blank' : undefined"
        :rel="item.external && !isImageUrl(item.url) ? 'noopener noreferrer' : undefined"
        class="group flex items-center justify-between gap-4 py-4 -mx-3 px-3 rounded-md transition-colors hover:bg-accent/40"
        @click="handleCardClick(item, $event)"
      >
        <div class="flex items-center gap-3.5 min-w-0">
          <component :is="iconMap[item.icon]" class="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
          <div class="min-w-0 flex flex-col sm:flex-row sm:items-baseline sm:gap-4">
            <span class="w-20 shrink-0 text-sm font-medium text-foreground">{{ item.label }}</span>
            <span class="truncate text-sm text-muted-foreground">{{ item.text }}</span>
          </div>
        </div>

        <div class="flex shrink-0 items-center gap-2">
          <button
            type="button"
            class="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            :title="`复制 ${item.label}`"
            @click="copyText(item, $event)"
          >
            <Check v-if="copiedLabel === item.label" class="h-3.5 w-3.5 text-foreground" />
            <Copy v-else class="h-3.5 w-3.5" />
          </button>
          <QrCode v-if="isImageUrl(item.url)" class="h-4 w-4 text-muted-foreground opacity-60 group-hover:opacity-100" />
          <ArrowUpRight v-else class="h-4 w-4 text-muted-foreground opacity-50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
        </div>
      </a>
    </section>

    <!-- 二维码预览弹窗 -->
    <Transition name="pop">
      <div
        v-if="qrModal"
        class="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        @click="qrModal = null"
      >
        <div
          class="relative w-full max-w-xs rounded-xl border border-border bg-card p-6 text-center shadow-xl"
          @click.stop
        >
          <button
            type="button"
            class="absolute right-3 top-3 inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
            @click="qrModal = null"
          >
            <X class="h-4 w-4" />
          </button>
          <h3 class="text-sm font-semibold">{{ qrModal.title }}</h3>
          <p class="mt-1 text-xs text-muted-foreground">{{ qrModal.subtitle }}</p>
          <div class="mt-4 overflow-hidden rounded-lg border border-border/60 bg-white p-2">
            <img :src="qrModal.src" :alt="qrModal.title" class="mx-auto h-56 w-56 object-contain" />
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>
