<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { musicTracks, birthdayTrack, type MusicTrack } from '@/data/music'
import { parseTtml, type LyricLine, type LyricWord } from '@/lib/ttml'
import { useBirthday } from '@/composables/useBirthday'
import {
  Play, Pause, SkipBack, SkipForward, Volume2, VolumeX,
  ListMusic, ChevronDown, ChevronUp, Repeat, Repeat1, Shuffle, Type
} from 'lucide-vue-next'

type PlayMode = 'list' | 'single' | 'shuffle'

const { isBirthday } = useBirthday()

const audioRef = ref<HTMLAudioElement | null>(null)
const lyricsContainerRef = ref<HTMLElement | null>(null)
const lineEls = ref<Record<number, HTMLElement>>({})

const currentIndex = ref(0)
const playingBirthdayTrack = ref(false)
const birthdayTriggered = ref(false)
const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)
const volume = ref(0.8)
const isMuted = ref(false)
const playMode = ref<PlayMode>('list')

const expanded = ref(false)
const activeTab = ref<'lyrics' | 'playlist'>('lyrics')
const showMiniLyric = ref(true)

const lyrics = ref<LyricLine[]>([])
const loadingLyrics = ref(false)
let lyricRequestId = 0

let rafId: number | null = null

const currentTrack = computed<MusicTrack>(() =>
  playingBirthdayTrack.value ? birthdayTrack : (musicTracks[currentIndex.value] || musicTracks[0])
)

const progress = computed(() => {
  if (!duration.value || !Number.isFinite(duration.value)) return 0
  return Math.min(100, Math.max(0, (currentTime.value / duration.value) * 100))
})

const activeLineIndex = computed(() => {
  const t = currentTime.value
  let idx = -1
  for (let i = 0; i < lyrics.value.length; i++) {
    if (t >= lyrics.value[i].begin) {
      idx = i
    } else {
      break
    }
  }
  return idx
})

const activeLine = computed<LyricLine | null>(() => {
  if (activeLineIndex.value < 0) return null
  return lyrics.value[activeLineIndex.value] || null
})

const formatTime = (sec: number) => {
  if (!Number.isFinite(sec) || sec < 0) return '00:00'
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

const getWordProgress = (word: LyricWord) => {
  const t = currentTime.value
  if (word.end <= word.begin) {
    return t >= word.begin ? 1 : 0
  }
  if (t <= word.begin) return 0
  if (t >= word.end) return 1
  return (t - word.begin) / (word.end - word.begin)
}

const wordStyle = (word: LyricWord) => {
  const p = getWordProgress(word)
  if (p >= 1) {
    return { color: 'hsl(var(--foreground))' }
  }
  if (p <= 0) {
    return { color: 'hsl(var(--muted-foreground) / 0.45)' }
  }
  const pct = Math.round(p * 100)
  return {
    backgroundImage: `linear-gradient(to right, hsl(var(--foreground)) ${pct}%, hsl(var(--muted-foreground) / 0.45) ${pct}%)`,
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    color: 'transparent'
  }
}

const rubyWordStyle = (word: LyricWord) => {
  const p = getWordProgress(word)
  return {
    color: p > 0.15 ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground) / 0.45)',
    transition: 'color 0.12s linear'
  }
}

const startRaf = () => {
  if (rafId !== null) return
  const tick = () => {
    if (audioRef.value) {
      currentTime.value = audioRef.value.currentTime
    }
    if (isPlaying.value) {
      rafId = requestAnimationFrame(tick)
    } else {
      rafId = null
    }
  }
  rafId = requestAnimationFrame(tick)
}

const stopRaf = () => {
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
}

const loadLyrics = async (track: MusicTrack) => {
  const reqId = ++lyricRequestId
  lyrics.value = []
  lineEls.value = {}
  if (lyricsContainerRef.value) {
    lyricsContainerRef.value.scrollTop = 0
  }
  if (!track.lyric) {
    loadingLyrics.value = false
    return
  }
  loadingLyrics.value = true
  try {
    const res = await fetch(track.lyric)
    if (reqId !== lyricRequestId) return
    if (res.ok) {
      const xml = await res.text()
      if (reqId !== lyricRequestId) return
      lyrics.value = parseTtml(xml)
    }
  } catch {
    if (reqId === lyricRequestId) lyrics.value = []
  } finally {
    if (reqId === lyricRequestId) loadingLyrics.value = false
  }
}

let unlockCleanup: (() => void) | null = null

const clearUnlockListeners = () => {
  if (unlockCleanup) {
    unlockCleanup()
    unlockCleanup = null
  }
}

const playAudio = async (retryOnInteraction = false) => {
  if (!audioRef.value) return
  try {
    await audioRef.value.play()
    clearUnlockListeners()
  } catch {
    isPlaying.value = false
    if (retryOnInteraction && !unlockCleanup) {
      const unlock = () => {
        clearUnlockListeners()
        playAudio(false)
      }
      window.addEventListener('pointerdown', unlock, { once: true })
      window.addEventListener('keydown', unlock, { once: true })
      unlockCleanup = () => {
        window.removeEventListener('pointerdown', unlock)
        window.removeEventListener('keydown', unlock)
      }
    }
  }
}

const startBirthdaySong = () => {
  if (birthdayTriggered.value) return
  birthdayTriggered.value = true
  playingBirthdayTrack.value = true
  currentTime.value = 0
  duration.value = 0
  nextTick(() => {
    if (audioRef.value) {
      audioRef.value.load()
      playAudio(true)
    }
  })
}

const togglePlay = () => {
  if (!audioRef.value) return
  if (isPlaying.value) {
    audioRef.value.pause()
  } else {
    playAudio()
  }
}

const selectTrack = (index: number, autoPlay = true) => {
  playingBirthdayTrack.value = false
  currentIndex.value = (index + musicTracks.length) % musicTracks.length
  currentTime.value = 0
  duration.value = 0
  localStorage.setItem('bc-music-index', String(currentIndex.value))
  nextTick(() => {
    if (audioRef.value) {
      audioRef.value.load()
      if (autoPlay) playAudio()
    }
  })
}

const nextTrack = () => {
  if (playMode.value === 'shuffle' && musicTracks.length > 1) {
    let next = currentIndex.value
    while (next === currentIndex.value) {
      next = Math.floor(Math.random() * musicTracks.length)
    }
    selectTrack(next, true)
    return
  }
  selectTrack(currentIndex.value + 1, true)
}

const prevTrack = () => {
  if (currentTime.value > 3 && audioRef.value) {
    audioRef.value.currentTime = 0
    currentTime.value = 0
    return
  }
  selectTrack(currentIndex.value - 1, true)
}

const cyclePlayMode = () => {
  const order: PlayMode[] = ['list', 'single', 'shuffle']
  const next = order[(order.indexOf(playMode.value) + 1) % order.length]
  playMode.value = next
  localStorage.setItem('bc-music-mode', next)
}

const seekTo = (sec: number) => {
  if (!audioRef.value) return
  const target = Math.max(0, Math.min(duration.value || sec, sec))
  audioRef.value.currentTime = target
  currentTime.value = target
  if (!isPlaying.value) playAudio()
}

const handleProgressClick = (e: MouseEvent) => {
  if (!duration.value) return
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
  const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
  seekTo(ratio * duration.value)
}

const toggleMute = () => {
  isMuted.value = !isMuted.value
  if (audioRef.value) audioRef.value.muted = isMuted.value
}

const handleVolumeInput = (e: Event) => {
  const v = parseFloat((e.target as HTMLInputElement).value)
  volume.value = v
  if (v > 0 && isMuted.value) isMuted.value = false
  if (audioRef.value) {
    audioRef.value.volume = v
    audioRef.value.muted = isMuted.value
  }
  localStorage.setItem('bc-music-vol', String(v))
}

const onPlay = () => {
  isPlaying.value = true
  startRaf()
}

const onPause = () => {
  isPlaying.value = false
  stopRaf()
}

const onEnded = () => {
  if ((playingBirthdayTrack.value || playMode.value === 'single') && audioRef.value) {
    audioRef.value.currentTime = 0
    playAudio()
  } else {
    nextTrack()
  }
}

const onLoadedMetadata = () => {
  if (audioRef.value && Number.isFinite(audioRef.value.duration)) {
    duration.value = audioRef.value.duration
  }
}

const onTimeUpdate = () => {
  if (!isPlaying.value && audioRef.value) {
    currentTime.value = audioRef.value.currentTime
  }
}

const scrollToActiveLine = () => {
  if (!expanded.value || activeTab.value !== 'lyrics') return
  const container = lyricsContainerRef.value
  if (!container) return
  const el = lineEls.value[activeLineIndex.value]
  if (!el) {
    container.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  const cRect = container.getBoundingClientRect()
  const eRect = el.getBoundingClientRect()
  const offset = eRect.top - cRect.top + container.scrollTop
  const targetTop = offset - container.clientHeight / 2 + el.clientHeight / 2
  container.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' })
}

watch(currentTrack, (track) => {
  loadLyrics(track)
}, { immediate: true })

watch(activeLineIndex, () => {
  nextTick(scrollToActiveLine)
})

watch([expanded, activeTab], () => {
  if (expanded.value && activeTab.value === 'lyrics') {
    nextTick(scrollToActiveLine)
  }
})

watch(showMiniLyric, (v) => {
  localStorage.setItem('bc-music-mini-lyric', String(v))
})

watch(isBirthday, (val) => {
  if (val) {
    startBirthdaySong()
  }
})

onMounted(() => {
  const savedIdx = parseInt(localStorage.getItem('bc-music-index') || '0', 10)
  if (!Number.isNaN(savedIdx) && savedIdx >= 0 && savedIdx < musicTracks.length) {
    currentIndex.value = savedIdx
  }
  const savedVol = parseFloat(localStorage.getItem('bc-music-vol') || '0.8')
  if (!Number.isNaN(savedVol)) volume.value = Math.max(0, Math.min(1, savedVol))

  const savedMode = localStorage.getItem('bc-music-mode') as PlayMode | null
  if (savedMode && ['list', 'single', 'shuffle'].includes(savedMode)) {
    playMode.value = savedMode
  }

  const savedMini = localStorage.getItem('bc-music-mini-lyric')
  if (savedMini !== null) showMiniLyric.value = savedMini === 'true'

  if (audioRef.value) {
    audioRef.value.volume = volume.value
  }

  if (isBirthday.value) {
    startBirthdaySong()
  }
})

onBeforeUnmount(() => {
  stopRaf()
  clearUnlockListeners()
})
</script>

<template>
  <div class="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2">
    <audio
      ref="audioRef"
      :src="currentTrack.audio"
      preload="metadata"
      @play="onPlay"
      @pause="onPause"
      @ended="onEnded"
      @loadedmetadata="onLoadedMetadata"
      @timeupdate="onTimeUpdate"
    />

    <!-- 收起态时的极简浮动单行歌词（仅在播放中显示） -->
    <Transition name="pop">
      <div
        v-if="!expanded && isPlaying && showMiniLyric && activeLine"
        class="pointer-events-none max-w-[280px] sm:max-w-[360px] rounded-xl border border-border/80 bg-card/90 px-3.5 py-2 text-right shadow-md shadow-black/[0.05] backdrop-blur-md dark:shadow-black/35"
      >
        <p class="text-xs sm:text-sm font-medium leading-relaxed tracking-wide whitespace-pre-wrap">
          <template v-if="activeLine.isWordByWord">
            <span
              v-for="(w, wi) in activeLine.words"
              :key="wi"
              :style="wordStyle(w)"
            >{{ w.text }}</span>
          </template>
          <span v-else class="text-foreground">{{ activeLine.text }}</span>
        </p>
        <p v-if="activeLine.translation" class="mt-0.5 text-[11px] text-muted-foreground leading-snug">
          {{ activeLine.translation }}
        </p>
      </div>
    </Transition>

    <!-- 展开态面板 -->
    <Transition name="pop">
      <div
        v-if="expanded"
        class="w-[330px] sm:w-[370px] overflow-hidden rounded-2xl border border-border bg-card/95 shadow-xl shadow-black/[0.08] backdrop-blur-xl dark:shadow-black/50"
      >
        <!-- 顶部信息栏 -->
        <div class="flex items-start justify-between gap-3 border-b border-border/70 px-4 py-3.5">
          <div class="min-w-0">
            <p class="truncate text-sm font-semibold text-foreground">{{ currentTrack.title }}</p>
            <p class="mt-0.5 truncate text-xs text-muted-foreground">{{ currentTrack.artist }}</p>
          </div>
          <div class="flex shrink-0 items-center gap-1">
            <button
              type="button"
              class="inline-flex h-7 items-center rounded-md px-2 text-xs transition-colors"
              :class="activeTab === 'lyrics' ? 'bg-accent text-foreground font-medium' : 'text-muted-foreground hover:text-foreground'"
              @click="activeTab = 'lyrics'"
            >
              词
            </button>
            <button
              type="button"
              class="inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors"
              :class="activeTab === 'playlist' ? 'bg-accent text-foreground' : 'text-muted-foreground hover:text-foreground'"
              title="播放列表"
              @click="activeTab = activeTab === 'playlist' ? 'lyrics' : 'playlist'"
            >
              <ListMusic class="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              class="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              title="收起"
              @click="expanded = false"
            >
              <ChevronDown class="h-4 w-4" />
            </button>
          </div>
        </div>

        <!-- 中间内容：逐字歌词 / 播放列表 -->
        <div class="relative h-60">
          <!-- 歌词视图 -->
          <div
            v-show="activeTab === 'lyrics'"
            ref="lyricsContainerRef"
            class="relative h-full overflow-y-auto px-4 py-20 space-y-3.5 scroll-smooth"
          >
            <p v-if="loadingLyrics" class="text-center text-xs text-muted-foreground py-8">
              加载歌词中...
            </p>
            <p v-else-if="lyrics.length === 0" class="text-center text-xs text-muted-foreground py-8">
              暂无歌词
            </p>
            <button
              v-for="(line, i) in lyrics"
              :key="`${currentTrack.id}-${i}`"
              :ref="(el) => { if (el) lineEls[i] = el as HTMLElement }"
              type="button"
              class="block w-full text-left transition-all duration-300 focus:outline-none"
              :class="i === activeLineIndex
                ? 'opacity-100 scale-[1.01] origin-left'
                : 'opacity-45 hover:opacity-75'"
              @click="seekTo(line.begin)"
            >
              <p
                class="leading-relaxed whitespace-pre-wrap transition-all"
                :class="i === activeLineIndex ? 'text-[15px] font-medium text-foreground' : 'text-[13px] text-muted-foreground'"
              >
                <template v-if="i === activeLineIndex && line.isWordByWord">
                  <template v-for="(w, wi) in line.words" :key="wi">
                    <ruby v-if="w.ruby" class="ruby-align">
                      <span :style="rubyWordStyle(w)">{{ w.text }}</span>
                      <rt class="text-[9px] font-normal text-muted-foreground/80 select-none">{{ w.ruby }}</rt>
                    </ruby>
                    <span v-else :style="wordStyle(w)">{{ w.text }}</span>
                  </template>
                </template>
                <template v-else>{{ line.text }}</template>
              </p>
              <p
                v-if="line.translation"
                class="mt-0.5 text-xs leading-snug"
                :class="i === activeLineIndex ? 'text-muted-foreground' : 'text-muted-foreground/70'"
              >
                {{ line.translation }}
              </p>
            </button>
          </div>

          <!-- 播放列表视图 -->
          <div
            v-show="activeTab === 'playlist'"
            class="h-full overflow-y-auto divide-y divide-border/50 px-2 py-1"
          >
            <button
              v-for="(track, idx) in musicTracks"
              :key="track.id"
              type="button"
              class="flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2.5 text-left transition-colors hover:bg-accent/60"
              :class="!playingBirthdayTrack && idx === currentIndex ? 'bg-accent/70' : ''"
              @click="selectTrack(idx, true)"
            >
              <div class="flex items-center gap-2.5 min-w-0">
                <span class="w-4 shrink-0 text-center font-mono text-[11px] text-muted-foreground">
                  {{ !playingBirthdayTrack && idx === currentIndex && isPlaying ? '♪' : String(idx + 1).padStart(2, '0') }}
                </span>
                <div class="min-w-0">
                  <p class="truncate text-xs font-medium text-foreground">{{ track.title }}</p>
                  <p class="truncate text-[11px] text-muted-foreground">{{ track.artist }}</p>
                </div>
              </div>
            </button>
          </div>
        </div>

        <!-- 底部进度条与控制栏 -->
        <div class="border-t border-border/70 px-4 py-3 space-y-2.5">
          <!-- 进度条 -->
          <div class="space-y-1">
            <div
              class="group relative h-1.5 w-full cursor-pointer rounded-full bg-secondary overflow-hidden"
              @click="handleProgressClick"
            >
              <div
                class="h-full rounded-full bg-foreground/85 transition-[width] duration-75 ease-linear"
                :style="{ width: progress + '%' }"
              />
            </div>
            <div class="flex items-center justify-between font-mono text-[10px] text-muted-foreground">
              <span>{{ formatTime(currentTime) }}</span>
              <span>{{ formatTime(duration) }}</span>
            </div>
          </div>

          <!-- 控制按钮 -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-1">
              <button
                type="button"
                class="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                :title="playingBirthdayTrack || playMode === 'single' ? '单曲循环' : playMode === 'shuffle' ? '随机播放' : '列表循环'"
                @click="cyclePlayMode"
              >
                <Repeat1 v-if="playingBirthdayTrack || playMode === 'single'" class="h-3.5 w-3.5 text-foreground" />
                <Shuffle v-else-if="playMode === 'shuffle'" class="h-3.5 w-3.5 text-foreground" />
                <Repeat v-else class="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                class="inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-accent"
                :class="showMiniLyric ? 'text-foreground' : 'text-muted-foreground'"
                title="收起时显示单行歌词"
                @click="showMiniLyric = !showMiniLyric"
              >
                <Type class="h-3.5 w-3.5" />
              </button>
            </div>

            <div class="flex items-center gap-1.5">
              <button
                type="button"
                class="inline-flex h-8 w-8 items-center justify-center rounded-full text-foreground/80 transition-colors hover:bg-accent hover:text-foreground"
                title="上一首"
                @click="prevTrack"
              >
                <SkipBack class="h-4 w-4" />
              </button>
              <button
                type="button"
                class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-foreground text-background transition-transform active:scale-95 hover:opacity-90"
                :title="isPlaying ? '暂停' : '播放'"
                @click="togglePlay"
              >
                <Pause v-if="isPlaying" class="h-4 w-4" />
                <Play v-else class="h-4 w-4 translate-x-[0.5px]" />
              </button>
              <button
                type="button"
                class="inline-flex h-8 w-8 items-center justify-center rounded-full text-foreground/80 transition-colors hover:bg-accent hover:text-foreground"
                title="下一首"
                @click="nextTrack"
              >
                <SkipForward class="h-4 w-4" />
              </button>
            </div>

            <div class="flex items-center gap-1.5">
              <button
                type="button"
                class="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                title="静音"
                @click="toggleMute"
              >
                <VolumeX v-if="isMuted || volume === 0" class="h-3.5 w-3.5" />
                <Volume2 v-else class="h-3.5 w-3.5" />
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.02"
                :value="isMuted ? 0 : volume"
                class="h-1 w-14 cursor-pointer accent-foreground"
                @input="handleVolumeInput"
              />
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <!-- 底部极简胶囊触发器 -->
    <div
      class="flex items-center gap-2 rounded-full border border-border bg-card/90 px-2 py-1.5 shadow-md shadow-black/[0.06] backdrop-blur-md dark:shadow-black/40"
    >
      <button
        type="button"
        class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition-transform active:scale-95 hover:opacity-90"
        :title="isPlaying ? '暂停' : '播放'"
        @click="togglePlay"
      >
        <Pause v-if="isPlaying" class="h-3.5 w-3.5" />
        <Play v-else class="h-3.5 w-3.5 translate-x-[0.5px]" />
      </button>

      <button
        type="button"
        class="flex items-center gap-2 pr-1.5 text-left focus:outline-none max-w-[170px] sm:max-w-[210px]"
        @click="expanded = !expanded"
      >
        <div class="min-w-0">
          <p class="truncate text-xs font-medium text-foreground leading-tight">
            {{ currentTrack.title }}
          </p>
          <p class="truncate text-[10px] text-muted-foreground leading-tight mt-0.5">
            {{ currentTrack.artist }}
          </p>
        </div>

        <span v-if="isPlaying" class="flex h-3 items-end gap-[2px] shrink-0" aria-hidden="true">
          <span class="eq-bar w-[2px] rounded-full bg-foreground/80" style="animation-delay: 0s" />
          <span class="eq-bar w-[2px] rounded-full bg-foreground/80" style="animation-delay: 0.2s" />
          <span class="eq-bar w-[2px] rounded-full bg-foreground/80" style="animation-delay: 0.4s" />
        </span>

        <ChevronUp
          class="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-200"
          :class="expanded ? 'rotate-180' : ''"
        />
      </button>
    </div>
  </div>
</template>

<style scoped>
@keyframes eq {
  0%, 100% { height: 3px; }
  50% { height: 11px; }
}
.eq-bar {
  animation: eq 0.9s ease-in-out infinite;
}
</style>
