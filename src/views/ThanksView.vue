<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { thanksGroups, allThanksItems, type FlatThanksItem, type ThanksTier } from '@/data/thanks'
import { ArrowDown } from 'lucide-vue-next'

interface TrackRow {
  top: number
  height: number
  fontSize: number
  gap: number
  duration: number
  delay: number
  reverse: boolean
  fadeDelay: number
  seq: FlatThanksItem[]
}

interface VeilBox {
  left: number
  top: number
  width: number
  height: number
  feather: number
}

const DEG = -8

const stageRef = ref<HTMLElement | null>(null)
const heroRef = ref<HTMLElement | null>(null)
const listSectionRef = ref<HTMLElement | null>(null)

const rows = ref<TrackRow[]>([])
const tiltTransform = ref('')
const veilBoxes = ref<VeilBox[]>([])
const heroFontSize = ref<string>('')
const heroIn = ref(false)
const veilsIn = ref(false)

let heroTimer: number | undefined
let resizeTimer: number | undefined
let lastW = 0
let lastH = 0

const rnd = (a: number, b: number) => a + Math.random() * (b - a)

function shuffle<T>(arr: T[]): T[] {
  const copy = arr.slice()
  for (let i = copy.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0
    const tmp = copy[i]
    copy[i] = copy[j]
    copy[j] = tmp
  }
  return copy
}

function estWidth(str: string, fs: number): number {
  let w = 0
  for (let i = 0; i < str.length; i++) {
    w += str.charCodeAt(i) > 0x2e80 ? fs : fs * 0.58
  }
  return w
}

function fitHero() {
  const hero = heroRef.value
  const h1 = hero?.querySelector('h1') as HTMLElement | null
  if (!h1) return
  heroFontSize.value = ''
  const vw = stageRef.value?.clientWidth || window.innerWidth
  const w = h1.getBoundingClientRect().width
  if (w > vw * 0.92) {
    const cur = parseFloat(getComputedStyle(h1).fontSize)
    heroFontSize.value = `${(cur * (vw * 0.92) / w).toFixed(2)}px`
  }
}

function applyTilt(W: number, H: number) {
  const rad = (Math.abs(DEG) * Math.PI) / 180
  const k = Math.max(
    (W * Math.cos(rad) + H * Math.sin(rad)) / W,
    (W * Math.sin(rad) + H * Math.cos(rad)) / H
  ) * 1.03
  tiltTransform.value = `rotate(${DEG}deg) scale(${k.toFixed(3)})`
}

function layoutVeil() {
  const stage = stageRef.value
  const hero = heroRef.value
  if (!stage || !hero) return
  const stageRect = stage.getBoundingClientRect()
  const pendingOffsetY = heroIn.value ? 0 : 10
  const spans = hero.querySelectorAll('h1 span')
  const boxes: VeilBox[] = []
  spans.forEach((span) => {
    const r = span.getBoundingClientRect()
    if (!r.width) return
    const f = Math.max(22, Math.min(56, r.height * 0.34))
    boxes.push({
      left: r.left - stageRect.left,
      top: r.top - stageRect.top - pendingOffsetY,
      width: r.width,
      height: r.height,
      feather: f
    })
  })
  veilBoxes.value = boxes
}

async function buildWall() {
  if (heroTimer) clearTimeout(heroTimer)
  heroIn.value = false
  veilsIn.value = false

  const stage = stageRef.value
  const W = Math.max(320, stage?.clientWidth || window.innerWidth)
  const H = Math.max(360, stage?.clientHeight || window.innerHeight)

  const rowGap = Math.max(26, Math.min(54, H / 24))
  const y0 = rowGap * 0.9
  const rowCount = Math.max(10, Math.ceil((H - y0) / rowGap) + 4)
  const fs = Math.max(12, Math.min(20, H / 52))
  const gap = Math.round(fs * 1.45)

  const pool = shuffle(allThanksItems)
  const built: TrackRow[] = []

  for (let i = 0; i < rowCount; i++) {
    const cy = y0 + i * rowGap
    const seq: FlatThanksItem[] = []
    let est = 0
    let n = 0
    while (est < W * 1.35 && n < 400) {
      const item = pool[(i * 3 + n) % pool.length]
      seq.push(item)
      est += estWidth(item.name, fs) + gap
      n++
    }

    const speed = rnd(22, 44)
    const reverse = i % 2 === 1
    const duration = reverse ? est / (speed * 1.35) : est / speed

    built.push({
      top: cy - rowGap / 2,
      height: rowGap,
      fontSize: fs,
      gap,
      duration,
      delay: -rnd(0, 60),
      reverse,
      fadeDelay: i * 0.028,
      seq
    })
  }

  rows.value = built
  applyTilt(W, H)

  await nextTick()
  fitHero()
  await nextTick()
  layoutVeil()

  const total = rowCount * 0.028 + 0.75
  heroTimer = window.setTimeout(() => {
    veilsIn.value = true
    heroIn.value = true
  }, (total + 0.25) * 1000)
}

const wallItemClass = (tier: ThanksTier) => {
  switch (tier) {
    case 'prism':
      return 'shimmer-prism font-semibold'
    case 'gold':
      return 'shimmer-gold font-medium'
    case 'silver':
      return 'shimmer-silver font-medium'
    default:
      return 'nm-default'
  }
}

const scrollToList = () => {
  listSectionRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const onResize = () => {
  if (resizeTimer) clearTimeout(resizeTimer)
  resizeTimer = window.setTimeout(() => {
    const w = window.innerWidth
    const h = window.innerHeight
    if (Math.abs(w - lastW) < 3 && Math.abs(h - lastH) < 3) return
    lastW = w
    lastH = h
    buildWall()
  }, 240)
}

onMounted(() => {
  lastW = window.innerWidth
  lastH = window.innerHeight
  buildWall()
  window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => {
  if (heroTimer) clearTimeout(heroTimer)
  if (resizeTimer) clearTimeout(resizeTimer)
  window.removeEventListener('resize', onResize)
})
</script>

<template>
  <div class="w-full">
    <!-- 上半屏：还原 friends-page-idea 倾斜流动名字墙 + 每行独立羽化遮罩 + 模糊渐显标题 -->
    <section
      ref="stageRef"
      class="relative h-[calc(100vh-3.5rem)] min-h-[480px] w-full overflow-hidden select-none"
    >
      <!-- 倾斜流动名字层（带上下边缘羽化渐隐） -->
      <div class="tracks-fade absolute inset-0 overflow-hidden">
        <div
          class="tracks absolute inset-0 overflow-hidden"
          :style="{ transformOrigin: '50% 50%', transform: tiltTransform }"
        >
          <div
            v-for="(row, rIdx) in rows"
            :key="rIdx"
            class="wall-row absolute inset-x-0 flex items-center whitespace-nowrap"
            :style="{
              top: `${row.top.toFixed(1)}px`,
              height: `${row.height.toFixed(1)}px`,
              fontSize: `${row.fontSize.toFixed(1)}px`,
              animationDelay: `${row.fadeDelay.toFixed(3)}s`
            }"
          >
            <div
              class="strip inline-flex flex-none whitespace-nowrap"
              :style="{
                animationDuration: `${row.duration.toFixed(1)}s`,
                animationDelay: `${row.delay.toFixed(1)}s`,
                animationDirection: row.reverse ? 'reverse' : 'normal'
              }"
            >
              <template v-for="copy in 2" :key="copy">
                <span
                  v-for="(item, iIdx) in row.seq"
                  :key="`${copy}-${iIdx}`"
                  class="nm inline-block cursor-default leading-none tracking-[0.02em]"
                  :class="wallItemClass(item.tier)"
                  :style="{ marginRight: `${row.gap}px` }"
                  :aria-hidden="copy === 2 ? 'true' : undefined"
                >
                  {{ item.name }}
                </span>
              </template>
            </div>
          </div>
        </div>
      </div>

      <!-- 每行文字各自的背景色长方体，四边向背景渐隐 -->
      <div
        class="veils pointer-events-none absolute inset-0 transition-opacity duration-[1150ms] ease-out"
        :class="veilsIn ? 'opacity-100' : 'opacity-0'"
        aria-hidden="true"
      >
        <i
          v-for="(box, bIdx) in veilBoxes"
          :key="bIdx"
          class="veil-box absolute block"
          :style="{
            left: `${box.left.toFixed(1)}px`,
            top: `${box.top.toFixed(1)}px`,
            width: `${box.width.toFixed(1)}px`,
            height: `${box.height.toFixed(1)}px`,
            boxShadow: `0 0 ${box.feather.toFixed(0)}px ${(box.feather * 0.30).toFixed(0)}px hsl(var(--background))`
          }"
        />
      </div>

      <!-- 中央标题 -->
      <div
        ref="heroRef"
        class="hero pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
        :class="{ in: heroIn }"
      >
        <h1
          class="hero-title flex-none text-center font-normal tracking-[0.02em] text-foreground"
          :style="heroFontSize ? { fontSize: heroFontSize } : undefined"
        >
          <span class="block w-max mx-auto">一路走来，感谢有</span>
          <span class="block w-max mx-auto">你们</span>
        </h1>
      </div>

      <!-- 底部轻提示滚动至分级名单 -->
      <div
        class="pointer-events-none absolute inset-x-0 bottom-5 z-20 flex justify-center transition-opacity duration-700"
        :class="heroIn ? 'opacity-100' : 'opacity-0'"
      >
        <button
          type="button"
          class="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/85 px-3.5 py-1 text-xs text-muted-foreground backdrop-blur-sm transition-colors hover:border-foreground/40 hover:text-foreground"
          @click="scrollToList"
        >
          <span>完整致谢名单（{{ allThanksItems.length }}）</span>
          <ArrowDown class="h-3.5 w-3.5" />
        </button>
      </div>
    </section>

    <!-- 下半部分：炫彩 / 金色 / 银色流光分级名单 + 特别鸣谢 -->
    <div ref="listSectionRef" class="mx-auto max-w-3xl px-5 py-16 sm:px-6 sm:py-20">
      <div class="divide-y divide-border/70 border-t border-border/70">
        <section
          v-for="(group, gIdx) in thanksGroups"
          :key="group.id"
          class="grid grid-cols-1 gap-5 py-10 sm:grid-cols-12"
        >
          <!-- 左栏 -->
          <div class="sm:col-span-4 space-y-1">
            <h2 class="flex items-baseline gap-2 text-sm font-medium text-foreground">
              <span class="font-mono text-xs text-muted-foreground/70">0{{ gIdx + 1 }}</span>
              <span
                :class="{
                  'shimmer-prism font-semibold': group.id === 'prism',
                  'shimmer-gold font-semibold': group.id === 'gold',
                  'shimmer-silver font-semibold': group.id === 'silver'
                }"
              >
                {{ group.title }}
              </span>
            </h2>
            <p class="text-xs text-muted-foreground pl-6">{{ group.subtitle }}</p>
          </div>

          <!-- 右栏 -->
          <div class="sm:col-span-8">
            <!-- 炫彩致谢 -->
            <div v-if="group.id === 'prism'" class="flex flex-wrap gap-3">
              <span
                v-for="name in group.names"
                :key="name"
                class="pill-prism inline-flex items-center rounded-xl px-5 py-2.5 text-base font-semibold tracking-wide"
              >
                <span class="shimmer-prism">{{ name }}</span>
              </span>
            </div>

            <!-- 金色致谢 -->
            <div v-else-if="group.id === 'gold'" class="flex flex-wrap gap-2.5">
              <span
                v-for="name in group.names"
                :key="name"
                class="pill-gold inline-flex items-center rounded-lg px-3.5 py-1.5 text-sm font-medium"
              >
                <span class="shimmer-gold">{{ name }}</span>
              </span>
            </div>

            <!-- 银色致谢 -->
            <div v-else-if="group.id === 'silver'" class="flex flex-wrap gap-2">
              <span
                v-for="name in group.names"
                :key="name"
                class="pill-silver inline-flex items-center rounded-lg px-3 py-1 text-sm font-medium"
              >
                <span class="shimmer-silver">{{ name }}</span>
              </span>
            </div>

            <!-- 特别鸣谢 -->
            <div v-else class="flex flex-wrap gap-x-4 gap-y-2 text-sm leading-relaxed text-muted-foreground">
              <span
                v-for="name in group.names"
                :key="name"
                class="transition-colors hover:text-foreground"
              >
                {{ name }}
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 舞台上下边缘羽化，避免名字墙底部生硬切断 */
.tracks-fade {
  mask-image: linear-gradient(
    to bottom,
    transparent 0%,
    black 7%,
    black 78%,
    transparent 100%
  );
  -webkit-mask-image: linear-gradient(
    to bottom,
    transparent 0%,
    black 7%,
    black 78%,
    transparent 100%
  );
}

/* 原版逐行淡入 + 无缝跑马灯 */
.wall-row {
  opacity: 0;
  animation: wall-fade-in 0.7s ease forwards;
}

.wall-row:hover .strip {
  animation-play-state: paused;
}

.strip {
  will-change: transform;
  animation-name: wall-marquee;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}

@keyframes wall-marquee {
  from {
    transform: translate3d(0, 0, 0);
  }
  to {
    transform: translate3d(-50%, 0, 0);
  }
}

@keyframes wall-fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* 普通名字颜色 */
.nm-default {
  color: hsl(var(--foreground) / 0.36);
  transition: color 0.18s ease;
}

.nm-default:hover {
  color: hsl(var(--foreground));
}

/* 独立白色/深色羽化长方体 */
.veil-box {
  background: hsl(var(--background));
}

/* 中央标题：与背景同色强光晕 + 模糊渐显 */
.hero-title {
  font-size: clamp(24px, min(7.8vw, 10.4vh), 82px);
  line-height: 1.30;
  opacity: 0;
  transform: translateY(10px);
  filter: blur(12px);
  transition:
    opacity 1.05s ease,
    transform 1.35s cubic-bezier(0.2, 0.85, 0.25, 1),
    filter 1.05s ease;
  text-shadow:
    0 0 1px hsl(var(--background)),
    0 0 14px hsl(var(--background)),
    0 0 28px hsl(var(--background)),
    0 0 50px hsl(var(--background)),
    0 0 78px hsl(var(--background));
}

.hero.in .hero-title {
  opacity: 1;
  transform: none;
  filter: blur(0);
}

/* ====== 炫彩 / 金色 / 银色 三档流光 ====== */
@keyframes shimmer-sweep {
  0% {
    background-position: 0% 50%;
  }
  100% {
    background-position: 200% 50%;
  }
}

/* 炫彩流光 */
.shimmer-prism {
  background-image: linear-gradient(
    105deg,
    #f43f5e 0%,
    #f59e0b 18%,
    #10b981 36%,
    #0ea5e9 54%,
    #8b5cf6 72%,
    #ec4899 88%,
    #f43f5e 100%
  );
  background-size: 200% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  color: transparent;
  animation: shimmer-sweep 4.5s linear infinite;
}

/* 金色流光 */
.shimmer-gold {
  background-image: linear-gradient(
    110deg,
    #926314 0%,
    #d49b27 25%,
    #fff1a8 45%,
    #f5c542 60%,
    #a87418 82%,
    #926314 100%
  );
  background-size: 200% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  color: transparent;
  animation: shimmer-sweep 3.8s linear infinite;
}

:global(.dark) .shimmer-gold {
  background-image: linear-gradient(
    110deg,
    #c68f24 0%,
    #f5c85c 28%,
    #fff7cf 48%,
    #f0b83c 66%,
    #c68f24 100%
  );
}

/* 银色流光 */
.shimmer-silver {
  background-image: linear-gradient(
    110deg,
    #52525b 0%,
    #94a3b8 28%,
    #f1f5f9 48%,
    #94a3b8 66%,
    #52525b 100%
  );
  background-size: 200% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  color: transparent;
  animation: shimmer-sweep 4.2s linear infinite;
}

:global(.dark) .shimmer-silver {
  background-image: linear-gradient(
    110deg,
    #71717a 0%,
    #cbd5e1 28%,
    #ffffff 48%,
    #cbd5e1 66%,
    #71717a 100%
  );
}

/* 流光边框胶囊 */
.pill-prism {
  border: 1px solid transparent;
  background-image:
    linear-gradient(hsl(var(--card)), hsl(var(--card))),
    linear-gradient(105deg, #f43f5e, #f59e0b, #10b981, #0ea5e9, #8b5cf6, #ec4899, #f43f5e);
  background-origin: border-box;
  background-clip: padding-box, border-box;
  background-size: 100% 100%, 200% 100%;
  animation: shimmer-sweep 4.5s linear infinite;
  box-shadow: 0 0 18px -6px rgba(168, 85, 247, 0.25);
}

.pill-gold {
  border: 1px solid transparent;
  background-image:
    linear-gradient(hsl(var(--card)), hsl(var(--card))),
    linear-gradient(110deg, #b47b19, #f5c542, #fff1a8, #d49b27, #b47b19);
  background-origin: border-box;
  background-clip: padding-box, border-box;
  background-size: 100% 100%, 200% 100%;
  animation: shimmer-sweep 3.8s linear infinite;
}

.pill-silver {
  border: 1px solid transparent;
  background-image:
    linear-gradient(hsl(var(--card)), hsl(var(--card))),
    linear-gradient(110deg, #64748b, #cbd5e1, #ffffff, #94a3b8, #64748b);
  background-origin: border-box;
  background-clip: padding-box, border-box;
  background-size: 100% 100%, 200% 100%;
  animation: shimmer-sweep 4.2s linear infinite;
}
</style>
