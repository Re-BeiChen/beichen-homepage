<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useTheme } from '@/composables/useTheme'
import { Moon, Sun, ArrowUpRight, Menu, X } from 'lucide-vue-next'

const route = useRoute()
const { theme, toggleTheme } = useTheme()
const mobileOpen = ref(false)

watch(() => route.path, () => {
  mobileOpen.value = false
})

const navItems = [
  { label: '首页', to: '/' },
  { label: '项目', to: '/projects' },
  { label: '友链', to: '/links' },
  { label: '致谢', to: '/thanks' },
  { label: '社交', to: '/socials' },
  { label: '打赏', to: '/donate' },
  { label: '博客', href: 'https://blog.beichen.icu/' }
]
</script>

<template>
  <header class="sticky top-0 z-50 w-full border-b border-border/60 bg-background/85 backdrop-blur-md">
    <div class="mx-auto flex h-14 max-w-3xl items-center justify-between px-5 sm:px-6">
      <router-link
        to="/"
        class="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-foreground transition-opacity hover:opacity-75"
      >
        <img
          src="/images/Favicon.webp"
          alt="北尘"
          class="h-6 w-6 rounded-full object-cover ring-1 ring-border"
        />
        <span>北尘</span>
      </router-link>

      <nav class="hidden md:flex items-center gap-5">
        <template v-for="item in navItems" :key="item.label">
          <a
            v-if="item.href"
            :href="item.href"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-0.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
          >
            <span>{{ item.label }}</span>
            <ArrowUpRight class="h-3 w-3 opacity-50" />
          </a>
          <router-link
            v-else
            :to="item.to!"
            class="relative py-1 text-[13px] transition-colors"
            :class="route.path === item.to
              ? 'font-medium text-foreground'
              : 'text-muted-foreground hover:text-foreground'"
          >
            {{ item.label }}
            <span
              v-if="route.path === item.to"
              class="absolute inset-x-0 -bottom-[17px] h-[1.5px] bg-foreground"
            />
          </router-link>
        </template>

        <button
          type="button"
          class="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          :aria-label="theme === 'dark' ? '切换浅色模式' : '切换深色模式'"
          @click="toggleTheme"
        >
          <Sun v-if="theme === 'dark'" class="h-4 w-4" />
          <Moon v-else class="h-4 w-4" />
        </button>
      </nav>

      <div class="flex items-center gap-1 md:hidden">
        <button
          type="button"
          class="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          :aria-label="theme === 'dark' ? '切换浅色模式' : '切换深色模式'"
          @click="toggleTheme"
        >
          <Sun v-if="theme === 'dark'" class="h-4 w-4" />
          <Moon v-else class="h-4 w-4" />
        </button>
        <button
          type="button"
          class="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          aria-label="菜单"
          @click="mobileOpen = !mobileOpen"
        >
          <X v-if="mobileOpen" class="h-4 w-4" />
          <Menu v-else class="h-4 w-4" />
        </button>
      </div>
    </div>

    <Transition name="pop">
      <div
        v-if="mobileOpen"
        class="border-t border-border/60 bg-background/95 px-5 py-3 backdrop-blur-md md:hidden"
      >
        <div class="flex flex-wrap gap-x-5 gap-y-2.5">
          <template v-for="item in navItems" :key="item.label">
            <a
              v-if="item.href"
              :href="item.href"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-0.5 text-sm text-muted-foreground hover:text-foreground"
            >
              {{ item.label }}
              <ArrowUpRight class="h-3 w-3 opacity-50" />
            </a>
            <router-link
              v-else
              :to="item.to!"
              class="text-sm transition-colors"
              :class="route.path === item.to ? 'font-medium text-foreground underline underline-offset-4' : 'text-muted-foreground hover:text-foreground'"
            >
              {{ item.label }}
            </router-link>
          </template>
        </div>
      </div>
    </Transition>
  </header>
</template>
