<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  w: number
  h: number
  color: string
  rotation: number
  rotationSpeed: number
  gravity: number
  drag: number
  opacity: number
  shape: 'rect' | 'ribbon' | 'circle'
}

const canvasRef = ref<HTMLCanvasElement | null>(null)
let ctx: CanvasRenderingContext2D | null = null
let particles: Particle[] = []
let rafId: number | null = null

const colors = [
  '#f59e0b', // 暖琥珀
  '#fb7185', // 樱花粉
  '#38bdf8', // 晴空蓝
  '#34d399', // 薄荷绿
  '#a78bfa', // 浅丁香
  '#fbbf24'  // 金色
]

const resize = () => {
  const canvas = canvasRef.value
  if (!canvas) return
  const dpr = window.devicePixelRatio || 1
  canvas.width = window.innerWidth * dpr
  canvas.height = window.innerHeight * dpr
  canvas.style.width = `${window.innerWidth}px`
  canvas.style.height = `${window.innerHeight}px`
  ctx = canvas.getContext('2d')
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}

const spawnBurst = (originX: number, originY: number, angleBase: number, count = 48) => {
  for (let i = 0; i < count; i++) {
    const angle = angleBase + (Math.random() - 0.5) * 1.1
    const speed = 6 + Math.random() * 10
    const shapes: Particle['shape'][] = ['rect', 'ribbon', 'circle']
    const shape = shapes[Math.floor(Math.random() * shapes.length)]
    particles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2,
      w: shape === 'ribbon' ? 4 + Math.random() * 3 : 6 + Math.random() * 5,
      h: shape === 'ribbon' ? 14 + Math.random() * 10 : 5 + Math.random() * 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.22,
      gravity: 0.16 + Math.random() * 0.08,
      drag: 0.985,
      opacity: 1,
      shape
    })
  }
}

const spawnTopShower = (count = 36) => {
  const w = window.innerWidth
  for (let i = 0; i < count; i++) {
    const shape: Particle['shape'] = Math.random() > 0.4 ? 'ribbon' : 'rect'
    particles.push({
      x: Math.random() * w,
      y: -20 - Math.random() * 160,
      vx: (Math.random() - 0.5) * 1.6,
      vy: 1.5 + Math.random() * 2.2,
      w: shape === 'ribbon' ? 4 + Math.random() * 2 : 6 + Math.random() * 4,
      h: shape === 'ribbon' ? 12 + Math.random() * 8 : 5 + Math.random() * 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.12,
      gravity: 0.025,
      drag: 0.995,
      opacity: 0.95,
      shape
    })
  }
}

const loop = () => {
  if (!ctx) return
  const w = window.innerWidth
  const h = window.innerHeight
  ctx.clearRect(0, 0, w, h)

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]
    p.vx *= p.drag
    p.vy = p.vy * p.drag + p.gravity
    p.x += p.vx + Math.sin(p.rotation) * 0.4
    p.y += p.vy
    p.rotation += p.rotationSpeed

    if (p.y > h * 0.78) {
      p.opacity -= 0.025
    }

    if (p.opacity <= 0 || p.y > h + 40) {
      particles.splice(i, 1)
      continue
    }

    ctx.save()
    ctx.globalAlpha = Math.max(0, p.opacity)
    ctx.translate(p.x, p.y)
    ctx.rotate(p.rotation)
    ctx.fillStyle = p.color

    if (p.shape === 'circle') {
      ctx.beginPath()
      ctx.arc(0, 0, p.w * 0.45, 0, Math.PI * 2)
      ctx.fill()
    } else {
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
    }
    ctx.restore()
  }

  if (particles.length > 0) {
    rafId = requestAnimationFrame(loop)
  } else {
    rafId = null
  }
}

const celebrate = () => {
  const w = window.innerWidth
  const h = window.innerHeight
  spawnBurst(0, h * 0.65, -Math.PI / 3.4, 42)
  spawnBurst(w, h * 0.65, -Math.PI + Math.PI / 3.4, 42)
  spawnTopShower(34)
  if (rafId === null) {
    rafId = requestAnimationFrame(loop)
  }
}

defineExpose({ celebrate })

onMounted(() => {
  resize()
  window.addEventListener('resize', resize)
  celebrate()
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', resize)
  if (rafId !== null) cancelAnimationFrame(rafId)
})
</script>

<template>
  <canvas
    ref="canvasRef"
    class="pointer-events-none fixed inset-0 z-[120]"
    aria-hidden="true"
  />
</template>
