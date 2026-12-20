<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

interface ProjectCard {
  id: 'community' | 'pet' | 'web'
  index: string
  en: string
  name: string
  summary: string
  docHref: string
  docLabel: string
  extHref: string
  extLabel: string
}

const projects: ProjectCard[] = [
  {
    id: 'community',
    index: '01',
    en: 'MISSKEY · COMMUNITY',
    name: '阈界人格社区',
    summary: '发帖、频道、私信与智能体角色聊天、创作及世界书，网页与官方 App 共用。',
    docHref: '/community/getting-started',
    docLabel: '阅读文档',
    extHref: 'https://misskey.liminalselves.top/',
    extLabel: '前往社区',
  },
  {
    id: 'pet',
    index: '02',
    en: 'LIVE2D · DESKTOP PET',
    name: 'Aliya Pet',
    summary: 'Windows 与 Android 跨平台 Live2D 桌宠，支持离线互动与登录社区同步聊天。',
    docHref: '/aliya-pet/',
    docLabel: '阅读文档',
    extHref: 'https://aliyapet.liminalselves.top',
    extLabel: '官网与下载',
  },
  {
    id: 'web',
    index: '03',
    en: 'COSMOS · WEB TERMINAL',
    name: 'Aliya Web',
    summary: '仿《彼方的她》游戏界面的网页终端，内置心率氧气面板与完整会话配置。',
    docHref: '/aliya-web/',
    docLabel: '阅读文档',
    extHref: 'https://aliya.liminalselves.top',
    extLabel: '打开终端',
  },
]

interface FooterCol {
  heading: string
  links: Array<{ label: string; href?: string; external?: boolean }>
}

const footerCols: FooterCol[] = [
  {
    heading: '项目文档',
    links: [
      { label: '阈界人格社区', href: '/community/getting-started' },
      { label: 'Aliya Pet', href: '/aliya-pet/' },
      { label: 'Aliya Web', href: '/aliya-web/' },
    ],
  },
  {
    heading: '常用入口',
    links: [
      { label: '官方 Android App', href: '/community/clients/official' },
      { label: '从旧版迁移', href: '/community/migration' },
      { label: '社区规范', href: '/community/rules' },
      { label: '常见问题', href: '/help/faq' },
    ],
  },
  {
    heading: '联系与官网',
    links: [
      { label: 'Q 群 519308434' },
      { label: 'help@liminalselves.top', href: 'mailto:help@liminalselves.top' },
      { label: '项目组官网', href: 'https://www.liminalselves.top', external: true },
    ],
  },
]

// Misskey timeline notes (seamless 2x loop: 4 notes * 62 step = 248px)
const NOTE_H = 52
const NOTE_STEP = 62
const timelineNotes = [
  { name: 46, lines: [128, 86], react: true, agent: false },
  { name: 54, lines: [] as number[], react: false, agent: true },
  { name: 40, lines: [138, 108, 64], react: false, agent: false },
  { name: 50, lines: [118, 74], react: true, agent: false },
]

// COSMOS ECG heartbeat trace (1 beat = 80 units, seamless loop)
const BEAT = 80
function makeBeat(x: number): string {
  return `L${x + 18} 106 L${x + 24} 100 L${x + 30} 106 L${x + 36} 106 L${x + 40} 82 L${x + 45} 124 L${x + 49} 106 L${x + 58} 106 L${x + 65} 101 L${x + 72} 106 L${x + BEAT} 106`
}
const ecgPath = `M40 106 ${Array.from({ length: 7 }, (_, i) => makeBeat(40 + i * BEAT)).join(' ')}`
const gauges = ['O2', 'H2O', 'ENG']

const heroRef = ref<HTMLElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)
const parallaxRef = ref<HTMLElement | null>(null)
const rootRef = ref<HTMLElement | null>(null)

const cleanups: Array<() => void> = []

function openLocalSearch() {
  const btn = document.querySelector<HTMLButtonElement>(
    '.VPNavBarSearch button, .DocSearch-Button'
  )
  btn?.click()
}

onMounted(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches

  // 1. Theme-adaptive drifting particle / starfield canvas
  const canvas = canvasRef.value
  const hero = heroRef.value
  if (canvas && hero && !reduced) {
    const ctx = canvas.getContext('2d')
    if (ctx) {
      type Star = { x: number; y: number; z: number; r: number; tw: number }
      let stars: Star[] = []
      let w = 0
      let h = 0
      let dpr = 1
      let mx = 0
      let my = 0
      let tx = 0
      let ty = 0
      let visible = true
      let raf = 0

      const resize = () => {
        dpr = Math.min(window.devicePixelRatio || 1, 2)
        w = canvas.clientWidth
        h = canvas.clientHeight
        if (!w || !h) return
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(h * dpr)
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        const count = Math.round(Math.min(115, Math.max(44, (w * h) / 7600)))
        stars = Array.from({ length: count }, () => ({
          x: Math.random() * w,
          y: Math.random() * h,
          z: Math.random() * 0.85 + 0.15,
          r: Math.random() * 1.1 + 0.25,
          tw: Math.random() * Math.PI * 2,
        }))
      }

      const draw = (t: number) => {
        tx += (mx - tx) * 0.055
        ty += (my - ty) * 0.055
        ctx.clearRect(0, 0, w, h)
        const dark = document.documentElement.classList.contains('dark')
        ctx.fillStyle = dark ? '#f4f1ec' : '#18181b'

        for (const s of stars) {
          s.y -= s.z * 0.1
          if (s.y < -4) {
            s.y = h + 4
            s.x = Math.random() * w
          }
          const x = s.x + tx * s.z * 20
          const y = s.y + ty * s.z * 16
          const twinkle = 0.6 + 0.4 * Math.sin(t / 950 + s.tw)
          ctx.globalAlpha = dark
            ? 0.2 + 0.56 * s.z * twinkle
            : 0.07 + 0.2 * s.z * twinkle
          ctx.beginPath()
          ctx.arc(x, y, s.r * s.z + 0.25, 0, Math.PI * 2)
          ctx.fill()
        }
        if (parallaxRef.value) {
          parallaxRef.value.style.transform = `translate3d(${tx * -4}px, ${ty * -4}px, 0)`
        }
        raf = window.requestAnimationFrame(draw)
      }

      const start = () => {
        if (!raf && visible && !document.hidden) {
          raf = window.requestAnimationFrame(draw)
        }
      }
      const stop = () => {
        if (raf) {
          window.cancelAnimationFrame(raf)
          raf = 0
        }
      }

      resize()
      window.addEventListener('resize', resize, { passive: true })
      cleanups.push(() => window.removeEventListener('resize', resize))

      if (finePointer) {
        const onMove = (e: PointerEvent) => {
          mx = e.clientX / window.innerWidth - 0.5
          my = e.clientY / window.innerHeight - 0.5
        }
        window.addEventListener('pointermove', onMove, { passive: true })
        cleanups.push(() => window.removeEventListener('pointermove', onMove))
      }

      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting
          if (visible) start()
          else stop()
        })
        io.observe(hero)
        cleanups.push(() => io.disconnect())
      }

      const onVis = () => (document.hidden ? stop() : start())
      document.addEventListener('visibilitychange', onVis)
      cleanups.push(() => {
        stop()
        document.removeEventListener('visibilitychange', onVis)
      })
      start()
    }
  }

  // 2. Scroll-triggered staggered entrance for cards & footer
  const root = rootRef.value
  if (root && !reduced && 'IntersectionObserver' in window) {
    const items = Array.from(root.querySelectorAll<HTMLElement>('[data-home-reveal]'))
    const fold = window.innerHeight * 0.96
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting || e.boundingClientRect.top < window.innerHeight) {
            e.target.classList.add('is-in')
            io.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -3% 0px', threshold: 0.05 }
    )

    for (const el of items) {
      el.classList.add('is-revealable')
      const rect = el.getBoundingClientRect()
      if (rect.top < fold) {
        window.requestAnimationFrame(() => el.classList.add('is-in'))
      } else {
        io.observe(el)
      }
    }
    cleanups.push(() => io.disconnect())
  }

  // 3. 3D pointer tilt & specular sheen on desktop cards
  if (root && !reduced && finePointer) {
    const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-card-tilt]'))
    for (const card of cards) {
      let tiltRaf = 0
      let lastEvent: PointerEvent | null = null

      const onMove = (e: PointerEvent) => {
        lastEvent = e
        if (tiltRaf) return
        tiltRaf = window.requestAnimationFrame(() => {
          tiltRaf = 0
          if (!lastEvent) return
          const r = card.getBoundingClientRect()
          const px = (lastEvent.clientX - r.left) / r.width
          const py = (lastEvent.clientY - r.top) / r.height
          card.classList.add('is-tilting')
          card.style.setProperty('--ry', `${(px - 0.5) * 5}deg`)
          card.style.setProperty('--rx', `${(0.5 - py) * 5}deg`)
          card.style.setProperty('--mx', `${px * 100}%`)
          card.style.setProperty('--my', `${py * 100}%`)
        })
      }

      const onLeave = () => {
        lastEvent = null
        if (tiltRaf) {
          window.cancelAnimationFrame(tiltRaf)
          tiltRaf = 0
        }
        card.classList.remove('is-tilting')
        card.style.setProperty('--rx', '0deg')
        card.style.setProperty('--ry', '0deg')
      }

      card.addEventListener('pointermove', onMove)
      card.addEventListener('pointerleave', onLeave)
      cleanups.push(() => {
        if (tiltRaf) window.cancelAnimationFrame(tiltRaf)
        card.removeEventListener('pointermove', onMove)
        card.removeEventListener('pointerleave', onLeave)
      })
    }
  }
})

onUnmounted(() => {
  for (const fn of cleanups) fn()
  cleanups.length = 0
})
</script>

<template>
  <div ref="rootRef" class="ls-home">
    <!-- 1. 随明暗自适应的极简星场主视觉 -->
    <section ref="heroRef" class="ls-hero" aria-labelledby="ls-hero-title">
      <canvas ref="canvasRef" class="ls-hero-field" aria-hidden="true" />
      <div class="ls-hero-glow" aria-hidden="true" />

      <div ref="parallaxRef" class="ls-hero-inner">
        <div class="ls-hero-mark" aria-hidden="true">
          <img
            class="ls-only-light"
            src="/brand/mark-dark.webp"
            alt=""
            width="400"
            height="335"
            fetchpriority="high"
          />
          <img
            class="ls-only-dark"
            src="/brand/mark-light.webp"
            alt=""
            width="400"
            height="335"
            fetchpriority="high"
          />
          <span class="ls-hero-sheen" />
        </div>

        <h1 id="ls-hero-title" class="ls-hero-title">
          <span class="ls-hero-cn">
            <span>阈</span><i aria-hidden="true" /><span>界</span><i aria-hidden="true" /><span>人</span><i aria-hidden="true" /><span>格</span>
          </span>
          <span class="ls-hero-en">Liminal Selves · Docs</span>
        </h1>

        <p class="ls-hero-lead">
          社区、Aliya Pet 与 Aliya Web 的产品使用文档，共用同一个社区账号。
        </p>

        <div class="ls-hero-actions">
          <a class="ls-blade ls-blade-solid" href="/community/getting-started">
            <span>开始阅读</span>
            <span class="ls-arrow" aria-hidden="true">→</span>
          </a>
          <button
            type="button"
            class="ls-blade ls-blade-ghost"
            @click="openLocalSearch"
          >
            <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
              <circle cx="9" cy="9" r="5.6" fill="none" stroke="currentColor" stroke-width="1.6" />
              <path d="M13.4 13.4L17 17" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
            </svg>
            <span>搜索文档</span>
            <kbd>Ctrl K</kbd>
          </button>
        </div>
      </div>
    </section>

    <!-- 2. 三项目真实主题色展示区 -->
    <section id="projects" class="ls-stage" aria-labelledby="ls-projects-title">
      <div class="ls-wrap">
        <div class="ls-stage-head" data-home-reveal style="--d: 0">
          <div>
            <span class="ls-eyebrow">Projects · 文档目录</span>
            <h2 id="ls-projects-title" class="ls-stage-title">选择项目</h2>
          </div>
          <a
            class="ls-quiet-link"
            href="https://www.liminalselves.top"
            target="_blank"
            rel="noopener"
          >
            <span>项目组官网</span>
            <span class="ls-ext" aria-hidden="true">↗</span>
          </a>
        </div>

        <ul class="ls-cards">
          <li
            v-for="(p, idx) in projects"
            :key="p.id"
            class="ls-card-slot"
            data-home-reveal
            :style="{ '--d': idx + 1 }"
          >
            <article
              class="ls-card"
              :class="`ls-card--${p.id}`"
              data-card-tilt
              :aria-labelledby="`card-${p.id}`"
            >
              <!-- 实时主题动效舞台 -->
              <div class="ls-card-art" aria-hidden="true">
                <!-- 01 Misskey 青柠绿时间线 -->
                <svg v-if="p.id === 'community'" viewBox="0 0 320 200">
                  <defs>
                    <linearGradient id="ls-tl-fade" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stop-color="#fff" stop-opacity="0" />
                      <stop offset="0.18" stop-color="#fff" />
                      <stop offset="0.82" stop-color="#fff" />
                      <stop offset="1" stop-color="#fff" stop-opacity="0" />
                    </linearGradient>
                    <mask id="ls-tl-mask">
                      <rect width="320" height="200" fill="url(#ls-tl-fade)" />
                    </mask>
                  </defs>
                  <g mask="url(#ls-tl-mask)">
                    <g class="tl-feed">
                      <template v-for="rep in 2" :key="rep">
                        <g
                          v-for="(n, ni) in timelineNotes"
                          :key="`${rep}-${ni}`"
                        >
                          <rect
                            class="tl-note"
                            :class="{ 'tl-note--agent': n.agent }"
                            x="54"
                            :y="12 + ((rep - 1) * timelineNotes.length + ni) * NOTE_STEP"
                            width="212"
                            :height="NOTE_H"
                            rx="10"
                          />
                          <template v-if="n.agent">
                            <circle
                              class="tl-avatar tl-avatar--agent"
                              cx="74"
                              :cy="12 + ((rep - 1) * timelineNotes.length + ni) * NOTE_STEP + 18"
                              r="10"
                            />
                            <rect
                              class="tl-bot"
                              x="68.5"
                              :y="12 + ((rep - 1) * timelineNotes.length + ni) * NOTE_STEP + 14.5"
                              width="11"
                              height="8"
                              rx="2.5"
                            />
                            <line
                              class="tl-bot-ant"
                              x1="74"
                              :y1="12 + ((rep - 1) * timelineNotes.length + ni) * NOTE_STEP + 14.5"
                              x2="74"
                              :y2="12 + ((rep - 1) * timelineNotes.length + ni) * NOTE_STEP + 11.5"
                            />
                            <circle
                              class="tl-bot-eye"
                              cx="71.6"
                              :cy="12 + ((rep - 1) * timelineNotes.length + ni) * NOTE_STEP + 18.5"
                              r="1.2"
                            />
                            <circle
                              class="tl-bot-eye"
                              cx="76.4"
                              :cy="12 + ((rep - 1) * timelineNotes.length + ni) * NOTE_STEP + 18.5"
                              r="1.2"
                            />
                            <rect
                              class="tl-name tl-name--accent"
                              x="90"
                              :y="12 + ((rep - 1) * timelineNotes.length + ni) * NOTE_STEP + 12"
                              :width="n.name"
                              height="5"
                              rx="2.5"
                            />
                            <circle
                              class="tl-typing"
                              cx="96"
                              :cy="12 + ((rep - 1) * timelineNotes.length + ni) * NOTE_STEP + 33"
                              r="2.6"
                            />
                            <circle
                              class="tl-typing tl-typing--2"
                              cx="105"
                              :cy="12 + ((rep - 1) * timelineNotes.length + ni) * NOTE_STEP + 33"
                              r="2.6"
                            />
                            <circle
                              class="tl-typing tl-typing--3"
                              cx="114"
                              :cy="12 + ((rep - 1) * timelineNotes.length + ni) * NOTE_STEP + 33"
                              r="2.6"
                            />
                          </template>
                          <template v-else>
                            <circle
                              class="tl-avatar"
                              cx="74"
                              :cy="12 + ((rep - 1) * timelineNotes.length + ni) * NOTE_STEP + 18"
                              r="10"
                            />
                            <rect
                              class="tl-name"
                              x="90"
                              :y="12 + ((rep - 1) * timelineNotes.length + ni) * NOTE_STEP + 12"
                              :width="n.name"
                              height="5"
                              rx="2.5"
                            />
                            <rect
                              v-for="(w, li) in n.lines"
                              :key="li"
                              class="tl-line"
                              x="90"
                              :y="12 + ((rep - 1) * timelineNotes.length + ni) * NOTE_STEP + 23 + li * 7.5"
                              :width="w"
                              height="3.8"
                              rx="1.9"
                            />
                            <g
                              v-if="n.react"
                              class="tl-react"
                              :style="{
                                transformOrigin: `103px ${12 + ((rep - 1) * timelineNotes.length + ni) * NOTE_STEP + 43}px`,
                              }"
                            >
                              <rect
                                x="90"
                                :y="12 + ((rep - 1) * timelineNotes.length + ni) * NOTE_STEP + 38"
                                width="28"
                                height="10"
                                rx="5"
                              />
                              <circle
                                cx="98"
                                :cy="12 + ((rep - 1) * timelineNotes.length + ni) * NOTE_STEP + 43"
                                r="2.3"
                              />
                              <rect
                                x="103"
                                :y="12 + ((rep - 1) * timelineNotes.length + ni) * NOTE_STEP + 42"
                                width="10"
                                height="2"
                                rx="1"
                              />
                            </g>
                          </template>
                        </g>
                      </template>
                    </g>
                  </g>
                </svg>

                <!-- 02 Aliya Pet 暮石炭黑 + 腮红粉桌面舞台 -->
                <svg v-else-if="p.id === 'pet'" viewBox="0 0 320 200">
                  <defs>
                    <clipPath id="ls-pet-screen">
                      <rect x="58" y="22" width="204" height="132" rx="6" />
                    </clipPath>
                  </defs>
                  <rect class="pet-monitor" x="50" y="14" width="220" height="148" rx="12" />
                  <line class="pet-stand" x1="160" y1="162" x2="160" y2="177" />
                  <line class="pet-stand" x1="136" y1="180" x2="184" y2="180" />
                  <g clip-path="url(#ls-pet-screen)">
                    <rect class="pet-win" x="70" y="34" width="104" height="76" rx="6" />
                    <line class="pet-win-bar" x1="70" y1="48" x2="174" y2="48" />
                    <circle class="pet-win-dot pet-win-dot--accent" cx="80" cy="41" r="2.1" />
                    <circle class="pet-win-dot" cx="87.5" cy="41" r="2" />
                    <circle class="pet-win-dot" cx="95" cy="41" r="2" />
                    <rect class="pet-win-line" x="80" y="58" width="62" height="4" rx="2" />
                    <rect class="pet-win-line pet-win-line--2" x="80" y="68" width="80" height="4" rx="2" />
                    <rect class="pet-win-line pet-win-line--2" x="80" y="78" width="48" height="4" rx="2" />
                    <line class="pet-taskbar" x1="58" y1="140" x2="262" y2="140" />
                    <rect class="pet-tray" x="68" y="145" width="9" height="5" rx="1.5" />
                    <rect class="pet-tray" x="81" y="145" width="9" height="5" rx="1.5" />
                    <rect class="pet-tray pet-tray--clock" x="236" y="145.5" width="16" height="4" rx="2" />
                  </g>
                  <ellipse class="pet-shadow" cx="208" cy="140" rx="14" ry="2.2" />
                  <g class="pet-float">
                    <image
                      class="pet-figure"
                      href="/brand/aliya.webp"
                      x="170"
                      y="22"
                      width="82"
                      height="119"
                    />
                  </g>
                  <g class="pet-say">
                    <rect x="232" y="18" width="38" height="19" rx="9.5" />
                    <path d="M238 36 L234 43 L244 36 Z" />
                    <circle class="pet-dot" cx="243" cy="27.5" r="2" />
                    <circle class="pet-dot pet-dot--2" cx="251" cy="27.5" r="2" />
                    <circle class="pet-dot pet-dot--3" cx="259" cy="27.5" r="2" />
                  </g>
                </svg>

                <!-- 03 Aliya Web COSMOS 炭灰 + 橙金心率终端 -->
                <svg v-else viewBox="0 0 320 200">
                  <defs>
                    <linearGradient id="ls-ecg-fade" gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="280" y2="0">
                      <stop offset="0" stop-color="#fff" stop-opacity="0" />
                      <stop offset="0.28" stop-color="#fff" />
                      <stop offset="1" stop-color="#fff" />
                    </linearGradient>
                    <mask id="ls-ecg-mask">
                      <rect x="40" y="72" width="240" height="62" fill="url(#ls-ecg-fade)" />
                    </mask>
                  </defs>
                  <rect class="cs-panel" x="28" y="14" width="264" height="172" rx="11" />
                  <text class="cs-txt cs-name" x="44" y="42">ALIYA</text>
                  <text class="cs-txt cs-label" x="44" y="56">HEART RATE</text>
                  <g class="cs-bpm">
                    <text class="cs-txt cs-num cs-num--a" x="276" y="54" text-anchor="end">75</text>
                    <text class="cs-txt cs-num cs-num--b" x="276" y="54" text-anchor="end">76</text>
                    <text class="cs-txt cs-num cs-num--c" x="276" y="54" text-anchor="end">74</text>
                  </g>
                  <rect class="cs-screen" x="40" y="70" width="240" height="64" rx="4" />
                  <line class="cs-grid" x1="40" y1="90" x2="280" y2="90" />
                  <line class="cs-grid" x1="40" y1="102" x2="280" y2="102" />
                  <line class="cs-grid" x1="40" y1="114" x2="280" y2="114" />
                  <g mask="url(#ls-ecg-mask)">
                    <path class="cs-ecg" :d="ecgPath" />
                  </g>
                  <g v-for="(g, gi) in gauges" :key="g">
                    <text class="cs-txt cs-label" :x="44 + gi * 58" y="152">{{ g }}</text>
                    <rect class="cs-track" :x="44 + gi * 58" y="159" width="48" height="5" rx="2.5" />
                    <rect
                      class="cs-fill"
                      :class="`cs-fill--${gi + 1}`"
                      :x="44 + gi * 58"
                      y="159"
                      width="48"
                      height="5"
                      rx="2.5"
                    />
                  </g>
                  <rect class="cs-switch" x="234" y="146" width="42" height="18" rx="9" />
                  <circle class="cs-knob" cx="243" cy="155" r="6" />
                  <text class="cs-txt cs-sys" x="276" y="178" text-anchor="end">COSMOS CONTROL SYSTEM</text>
                </svg>

                <span class="ls-card-badge">{{ p.index }}</span>
              </div>

              <!-- 精简文字区 -->
              <div class="ls-card-body">
                <span class="ls-card-en">{{ p.en }}</span>
                <h3 :id="`card-${p.id}`" class="ls-card-title">{{ p.name }}</h3>
                <p class="ls-card-summary">{{ p.summary }}</p>

                <div class="ls-card-actions">
                  <a class="ls-blade ls-blade-card" :href="p.docHref">
                    <span>{{ p.docLabel }}</span>
                    <span class="ls-arrow" aria-hidden="true">→</span>
                  </a>
                  <a
                    class="ls-card-ext"
                    :href="p.extHref"
                    target="_blank"
                    rel="noopener"
                  >
                    <span>{{ p.extLabel }}</span>
                    <span class="ls-ext" aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>

              <span class="ls-card-shine" aria-hidden="true" />
            </article>
          </li>
        </ul>
      </div>
    </section>

    <!-- 3. 统一建筑感页脚（替代堆叠双页脚，与官网同源） -->
    <footer class="ls-footer" data-home-reveal style="--d: 4">
      <div class="ls-wrap">
        <div class="ls-footer-top">
          <div class="ls-footer-brand">
            <div class="ls-footer-lockup">
              <img
                class="ls-only-light"
                src="/brand/mark-dark.webp"
                alt=""
                width="28"
                height="24"
                loading="lazy"
                decoding="async"
              />
              <img
                class="ls-only-dark"
                src="/brand/mark-light.webp"
                alt=""
                width="28"
                height="24"
                loading="lazy"
                decoding="async"
              />
              <span class="ls-footer-name">阈界人格文档</span>
            </div>
            <p class="ls-footer-motto">在边界之间，连接不同的自我。</p>
          </div>

          <nav class="ls-footer-cols" aria-label="页脚导航">
            <div v-for="col in footerCols" :key="col.heading" class="ls-footer-col">
              <h3 class="ls-footer-h">{{ col.heading }}</h3>
              <ul>
                <li v-for="l in col.links" :key="l.label">
                  <a
                    v-if="l.href"
                    :href="l.href"
                    :target="l.external ? '_blank' : undefined"
                    :rel="l.external ? 'noopener' : undefined"
                  >
                    <span>{{ l.label }}</span>
                    <span v-if="l.external" class="ls-ext" aria-hidden="true"> ↗</span>
                  </a>
                  <span v-else class="ls-footer-plain">{{ l.label }}</span>
                </li>
              </ul>
            </div>
          </nav>
        </div>

        <div class="ls-footer-bottom">
          <span>© 2026 阈界人格 · Liminal Selves</span>
          <span class="ls-footer-note">
            Aliya Pet 与 Aliya Web 均为非官方二次创作，人物出自游戏《彼方的她》，与原作版权方无关。
          </span>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.ls-home {
  --metal-text: linear-gradient(115deg, #0b0b0c 0%, #34343b 28%, #6e6e77 52%, #18181c 74%, #4f4f58 100%);
  color: var(--vp-c-text-1);
}

.dark .ls-home {
  --metal-text: linear-gradient(115deg, #ffffff 0%, #d4d2cd 28%, #82817e 52%, #efede8 72%, #9a9995 100%);
}

.ls-only-dark {
  display: none !important;
}
.dark .ls-only-light {
  display: none !important;
}
.dark .ls-only-dark {
  display: block !important;
}

/* ==========================================================================
   1. 明暗自适应主视觉（浅色纯净画廊 / 深色曜石星场，无黑白三明治割裂）
   ========================================================================== */
.ls-hero {
  position: relative;
  display: grid;
  place-items: center;
  padding: clamp(42px, 5.5vh, 64px) max(20px, env(safe-area-inset-right))
    clamp(40px, 5vh, 58px) max(20px, env(safe-area-inset-left));
  overflow: hidden;
  isolation: isolate;
  color: var(--vp-c-text-1);
  background:
    radial-gradient(64% 58% at 50% 24%, #f1f1f4 0%, rgba(255, 255, 255, 0) 72%),
    var(--vp-c-bg);
  border-bottom: 1px solid var(--vp-c-divider);
}

.dark .ls-hero {
  background:
    radial-gradient(62% 54% at 50% 34%, #1d1d22 0%, rgba(11, 11, 12, 0) 70%),
    #0b0b0c;
}

.ls-hero-field {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: -2;
  pointer-events: none;
}

.ls-hero-glow {
  position: absolute;
  left: 50%;
  top: 44%;
  width: min(64vw, 680px);
  aspect-ratio: 1;
  z-index: -1;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  background: radial-gradient(closest-side, rgba(11, 11, 12, 0.045), transparent);
  animation: ls-breathe 9s ease-in-out infinite;
  pointer-events: none;
}

.dark .ls-hero-glow {
  background: radial-gradient(closest-side, rgba(255, 255, 255, 0.08), transparent);
}

.ls-hero-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  max-width: 720px;
  will-change: transform;
}

.ls-hero-mark {
  position: relative;
  width: clamp(78px, 9.5vw, 106px);
  margin-bottom: 20px;
  animation: ls-rise 720ms 40ms var(--ls-ease) both;
  -webkit-mask: url('/brand/mark-dark.webp') center / contain no-repeat;
  mask: url('/brand/mark-dark.webp') center / contain no-repeat;
}

.dark .ls-hero-mark {
  -webkit-mask-image: url('/brand/mark-light.webp');
  mask-image: url('/brand/mark-light.webp');
}

.ls-hero-mark img {
  display: block;
  width: 100%;
  height: auto;
}

.ls-hero-sheen {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    105deg,
    transparent 35%,
    rgba(255, 255, 255, 0.72) 50%,
    transparent 65%
  );
  background-size: 250% 100%;
  mix-blend-mode: overlay;
  animation: ls-sheen 6s 1s ease-in-out infinite;
}

.dark .ls-hero-sheen {
  background: linear-gradient(
    105deg,
    transparent 35%,
    rgba(255, 255, 255, 0.92) 50%,
    transparent 65%
  );
  background-size: 250% 100%;
}

.ls-hero-title {
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  font-weight: 400;
}

.ls-hero-cn {
  display: flex;
  align-items: center;
  gap: clamp(12px, 1.8vw, 20px);
  font-family: var(--ls-serif);
  font-size: clamp(34px, 4.8vw, 56px);
  font-weight: 600;
  line-height: 1.04;
}

.ls-hero-cn span {
  display: inline-block;
  background: var(--metal-text);
  background-size: 220% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: ls-char 660ms var(--ls-ease) both, ls-metal 8s 1.3s ease-in-out infinite;
}

.ls-hero-cn span:nth-of-type(1) { animation-delay: 140ms, 1.3s; }
.ls-hero-cn span:nth-of-type(2) { animation-delay: 200ms, 1.5s; }
.ls-hero-cn span:nth-of-type(3) { animation-delay: 260ms, 1.7s; }
.ls-hero-cn span:nth-of-type(4) { animation-delay: 320ms, 1.9s; }

.ls-hero-cn i {
  width: 1px;
  height: 0.54em;
  background: rgba(11, 11, 12, 0.2);
  animation: ls-tick 460ms 380ms var(--ls-ease) both;
}

.dark .ls-hero-cn i {
  background: rgba(255, 255, 255, 0.34);
}

.ls-hero-en {
  display: flex;
  align-items: center;
  gap: 16px;
  font-family: var(--ls-serif);
  font-size: clamp(11px, 1.1vw, 13px);
  letter-spacing: 0.38em;
  padding-left: 0.38em;
  text-transform: uppercase;
  color: var(--vp-c-text-3);
  animation: ls-fade 560ms 400ms var(--ls-ease) both;
}

.dark .ls-hero-en {
  color: #b9b8b4;
}

.ls-hero-en::before,
.ls-hero-en::after {
  content: '';
  width: clamp(28px, 5.5vw, 64px);
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(11, 11, 12, 0.24));
}

.dark .ls-hero-en::before,
.dark .ls-hero-en::after {
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4));
}

.ls-hero-en::after {
  transform: scaleX(-1);
}

.ls-hero-lead {
  margin: 18px 0 0;
  max-width: 520px;
  font-size: clamp(14px, 1.3vw, 15px);
  line-height: 1.75;
  letter-spacing: 0.03em;
  color: var(--vp-c-text-2);
  animation: ls-fade 560ms 480ms var(--ls-ease) both;
}

.ls-hero-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-top: 26px;
  animation: ls-fade 560ms 560ms var(--ls-ease) both;
}

/* ==========================================================================
   斜切刃光按钮（明暗自适应，柔和圆角 6px）
   ========================================================================== */
.ls-blade {
  --h: 44px;
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  height: var(--h);
  padding: 0 22px;
  font-size: 14px;
  font-weight: 500;
  letter-spacing: 0.05em;
  border: 1px solid currentColor;
  border-radius: 6px;
  background-clip: padding-box;
  text-decoration: none;
  cursor: pointer;
  overflow: hidden;
  isolation: isolate;
  transition:
    color 240ms var(--ls-ease),
    border-color 240ms var(--ls-ease),
    background-color 160ms ease,
    transform 150ms var(--ls-ease);
}

.ls-blade:active {
  transform: scale(0.97);
}

.ls-blade::before {
  content: '';
  position: absolute;
  inset: -1px;
  z-index: -1;
  clip-path: polygon(0 0, 0 0, 0 100%, 0 100%);
  transition: clip-path 380ms var(--ls-ease);
}

.ls-arrow,
.ls-ext {
  display: inline-block;
  transition: transform 240ms var(--ls-ease);
}

.ls-blade-solid {
  background: var(--vp-c-text-1);
  color: var(--vp-c-bg);
  border-color: var(--vp-c-text-1);
}
.ls-blade-solid::before {
  background: var(--vp-c-bg);
}

.ls-blade-ghost {
  background: transparent;
  color: var(--vp-c-text-1);
  border-color: var(--vp-c-border);
}
.ls-blade-ghost::before {
  background: var(--vp-c-text-1);
}

.ls-blade-ghost kbd {
  padding: 1px 6px;
  border-radius: 4px;
  font-size: 11px;
  font-family: var(--vp-font-family-mono);
  letter-spacing: 0;
  color: var(--vp-c-text-3);
  border: 1px solid var(--vp-c-divider);
  transition: color 240ms ease, border-color 240ms ease;
}

/* ==========================================================================
   2. 三项目展示区（紧接主视觉，1080p 首屏自然露出卡片）
   ========================================================================== */
.ls-stage {
  padding: clamp(38px, 4.6vw, 56px) max(20px, env(safe-area-inset-right))
    clamp(56px, 6.5vw, 84px) max(20px, env(safe-area-inset-left));
  background: var(--vp-c-bg);
}

.ls-wrap {
  max-width: 1180px;
  margin: 0 auto;
}

.ls-stage-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
}

.ls-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 11.5px;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: var(--vp-c-text-3);
}

.ls-eyebrow::before {
  content: '';
  width: 22px;
  height: 1px;
  background: currentColor;
}

.ls-stage-title {
  margin: 8px 0 0;
  font-family: var(--ls-serif);
  font-size: clamp(24px, 2.8vw, 34px);
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: 0.04em;
  color: var(--vp-c-text-1);
}

.ls-quiet-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 13.5px;
  color: var(--vp-c-text-2);
  text-decoration: none;
  border-bottom: 1px solid var(--vp-c-divider);
  padding-bottom: 3px;
  transition: color 0.2s ease, border-color 0.2s ease;
}

/* 滚动入场 */
.is-revealable {
  opacity: 0;
  transform: translateY(18px);
  transition:
    opacity 580ms var(--ls-ease),
    transform 580ms var(--ls-ease);
  transition-delay: calc(var(--d, 0) * 65ms);
}

.is-revealable.is-in {
  opacity: 1;
  transform: none;
}

/* 三列等宽卡片 */
.ls-cards {
  list-style: none;
  margin: clamp(24px, 3vw, 34px) 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px;
  perspective: 1200px;
}

.ls-card {
  --rx: 0deg;
  --ry: 0deg;
  --mx: 50%;
  --my: 50%;
  --c-accent: var(--ls-misskey);
  --c-bright: var(--ls-misskey-bright);
  --c-stage-bg: radial-gradient(85% 85% at 50% 35%, #1c2411 0%, #0d0f0b 100%);

  position: relative;
  height: 100%;
  display: flex;
  flex-direction: column;
  border-radius: 10px;
  background: var(--ls-surface-card);
  border: 1px solid var(--vp-c-divider);
  box-shadow: 0 2px 10px -4px rgba(11, 11, 12, 0.06);
  overflow: hidden;
  transform: rotateX(var(--rx)) rotateY(var(--ry));
  transform-style: preserve-3d;
  transition:
    transform 340ms var(--ls-ease),
    box-shadow 340ms var(--ls-ease),
    border-color 260ms ease;
}

.dark .ls-card {
  box-shadow: 0 2px 10px -4px rgba(0, 0, 0, 0.35);
}

.ls-card.is-tilting {
  transition: box-shadow 340ms var(--ls-ease), border-color 260ms ease;
}

.ls-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  z-index: 3;
  background: linear-gradient(90deg, var(--c-bright), color-mix(in srgb, var(--c-bright) 35%, transparent));
  opacity: 0.85;
  transition: opacity 260ms ease;
}

.ls-card--community {
  --c-accent: var(--ls-misskey);
  --c-bright: var(--ls-misskey-bright);
  --c-wipe-bg: var(--ls-misskey-bright);
  --c-wipe-fg: #ffffff;
  --c-wipe-border: var(--ls-misskey-bright);
  --c-stage-bg: radial-gradient(85% 85% at 50% 34%, #232522 0%, #131413 100%);
  --c-dark-body: #171817;
}

.ls-card--pet {
  --c-accent: var(--ls-pet);
  --c-bright: var(--ls-pet-bright);
  --c-wipe-bg: var(--ls-pet-bright);
  --c-wipe-fg: #3a1a20;
  --c-wipe-border: var(--ls-pet-bright);
  --c-stage-bg: radial-gradient(85% 85% at 50% 34%, #211f1e 0%, #141312 100%);
  --c-dark-body: #1a1918;
}

.ls-card--web {
  --c-accent: var(--ls-web);
  --c-bright: var(--ls-web-bright);
  --c-wipe-bg: #ececef;
  --c-wipe-fg: #202020;
  --c-wipe-border: rgba(11, 11, 12, 0.16);
  --c-stage-bg: radial-gradient(85% 85% at 50% 34%, #2d2d2d 0%, #1b1b1b 100%);
  --c-dark-body: #202020;
}

.dark .ls-card {
  background: var(--c-dark-body, var(--ls-surface-card));
}

.dark .ls-card--web {
  --c-wipe-bg: #3f3f3f;
  --c-wipe-fg: #efefef;
  --c-wipe-border: #3f3f3f;
}

.ls-card-shine {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 2;
  background: radial-gradient(
    360px circle at var(--mx) var(--my),
    color-mix(in srgb, var(--c-bright) 20%, rgba(255, 255, 255, 0.28)),
    transparent 48%
  );
  mix-blend-mode: soft-light;
  opacity: 0;
  transition: opacity 260ms var(--ls-ease);
}

.ls-card-art {
  position: relative;
  aspect-ratio: 16 / 10;
  background: var(--c-stage-bg);
  overflow: hidden;
  border-bottom: 1px solid var(--vp-c-divider);
}

.ls-card-art svg {
  display: block;
  width: 100%;
  height: 100%;
}

.ls-card-badge {
  position: absolute;
  left: 16px;
  top: 13px;
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  letter-spacing: 0.18em;
  color: var(--c-bright);
  opacity: 0.92;
}

.ls-card--web .ls-card-badge {
  color: #c1c1c1;
}

.ls-card-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 22px 24px 24px;
}

.ls-card-en {
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--c-accent);
}

.ls-card-title {
  margin: 7px 0 0;
  font-family: var(--ls-serif);
  font-size: 23px;
  font-weight: 600;
  line-height: 1.28;
  letter-spacing: 0.04em;
  color: var(--vp-c-text-1);
}

.ls-card-summary {
  margin: 10px 0 24px;
  font-size: 14px;
  line-height: 1.78;
  color: var(--vp-c-text-2);
}

.ls-card-actions {
  margin-top: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}

.ls-blade-card {
  --h: 38px;
  padding: 0 18px;
  font-size: 13.5px;
  background: var(--vp-c-text-1);
  color: var(--vp-c-bg);
  border-color: var(--vp-c-text-1);
}

.ls-blade-card::before {
  background: var(--c-wipe-bg, var(--c-bright));
}

.ls-card-ext {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: var(--vp-c-text-2);
  text-decoration: none;
  border-bottom: 1px solid var(--vp-c-divider);
  padding-bottom: 2px;
  transition: color 0.2s ease, border-color 0.2s ease;
}

/* ==========================================================================
   3. 统一建筑感页脚（单页脚、与 official-site 同源）
   ========================================================================== */
.ls-footer {
  padding: clamp(44px, 5vw, 64px) max(20px, env(safe-area-inset-right))
    max(28px, env(safe-area-inset-bottom) + 20px) max(20px, env(safe-area-inset-left));
  background: var(--vp-c-bg-alt);
  border-top: 1px solid var(--vp-c-divider);
}

.ls-footer-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 40px 56px;
  flex-wrap: wrap;
}

.ls-footer-brand {
  max-width: 280px;
}

.ls-footer-lockup {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.ls-footer-lockup img {
  display: block;
  width: 26px;
  height: auto;
}

.ls-footer-name {
  font-family: var(--ls-serif);
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--vp-c-text-1);
}

.ls-footer-motto {
  margin: 12px 0 0;
  font-family: var(--ls-serif);
  font-size: 13px;
  letter-spacing: 0.14em;
  line-height: 1.7;
  color: var(--vp-c-text-3);
}

.ls-footer-cols {
  display: flex;
  gap: clamp(32px, 6vw, 84px);
  flex-wrap: wrap;
}

.ls-footer-h {
  margin: 0 0 14px;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.18em;
  color: var(--vp-c-text-3);
}

.ls-footer-col ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.ls-footer-col a,
.ls-footer-plain {
  font-size: 13.5px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
  text-decoration: none;
  transition: color 0.18s ease;
}

.ls-footer-bottom {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 10px 24px;
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid var(--vp-c-divider);
  font-size: 12px;
  line-height: 1.6;
  color: var(--vp-c-text-3);
}

.ls-footer-note {
  color: var(--vp-c-text-3);
}

/* ==========================================================================
   卡片实时 SVG 动效（真实项目主题色驱动）
   ========================================================================== */

/* 01 Misskey 标准绿时间线（统一使用 #86b300，与社区文档页一致） */
.tl-feed { animation: ls-tl-scroll 15s linear infinite; }
.tl-note { fill: rgba(255, 255, 255, 0.045); stroke: rgba(255, 255, 255, 0.1); }
.tl-note--agent { fill: rgba(134, 179, 0, 0.1); stroke: rgba(134, 179, 0, 0.42); }
.tl-avatar { fill: rgba(255, 255, 255, 0.26); }
.tl-avatar--agent { fill: #86b300; }
.tl-bot { fill: none; stroke: #ffffff; stroke-width: 1.4; }
.tl-bot-ant { stroke: #ffffff; stroke-width: 1.4; stroke-linecap: round; }
.tl-bot-eye { fill: #ffffff; }
.tl-name { fill: rgba(255, 255, 255, 0.62); }
.tl-name--accent { fill: #86b300; }
.tl-line { fill: rgba(255, 255, 255, 0.22); }
.tl-react rect { fill: rgba(134, 179, 0, 0.18); stroke: rgba(134, 179, 0, 0.56); }
.tl-react circle { fill: #86b300; }
.tl-react rect + circle + rect { fill: rgba(244, 241, 236, 0.72); stroke: none; }
.tl-react { transform-box: view-box; animation: ls-tl-pop 4s var(--ls-ease) infinite; }
.tl-typing { fill: #86b300; animation: ls-type 1.2s ease-in-out infinite; }
.tl-typing--2 { animation-delay: 0.15s; }
.tl-typing--3 { animation-delay: 0.3s; }

/* 02 Aliya Pet 暮石炭黑 + 腮红粉 */
.pet-monitor { fill: rgba(255, 255, 255, 0.03); stroke: rgba(226, 155, 163, 0.42); }
.pet-stand { stroke: rgba(226, 155, 163, 0.35); stroke-linecap: round; }
.pet-win { fill: rgba(255, 255, 255, 0.045); stroke: rgba(255, 255, 255, 0.13); }
.pet-win-bar { stroke: rgba(255, 255, 255, 0.1); }
.pet-win-dot { fill: rgba(255, 255, 255, 0.26); }
.pet-win-dot--accent { fill: #e29ba3; }
.pet-win-line { fill: rgba(255, 255, 255, 0.22); }
.pet-win-line--2 { fill: rgba(255, 255, 255, 0.12); }
.pet-taskbar { stroke: rgba(255, 255, 255, 0.16); }
.pet-tray { fill: rgba(255, 255, 255, 0.22); }
.pet-tray--clock { fill: rgba(226, 155, 163, 0.55); }
.pet-shadow {
  fill: rgba(0, 0, 0, 0.58);
  transform-box: fill-box;
  transform-origin: center;
  animation: ls-pet-shadow 3.8s ease-in-out infinite;
}
.pet-float { animation: ls-pet-float 3.8s ease-in-out infinite; }
.pet-figure { filter: brightness(1.06) drop-shadow(0 5px 10px rgba(0, 0, 0, 0.48)); }
.pet-say rect,
.pet-say path { fill: #e29ba3; }
.pet-say {
  transform-box: fill-box;
  transform-origin: 15% 100%;
  animation: ls-pet-say 7.6s var(--ls-ease) infinite both;
}
.pet-dot { fill: #141312; animation: ls-type 1.2s ease-in-out infinite; }
.pet-dot--2 { animation-delay: 0.15s; }
.pet-dot--3 { animation-delay: 0.3s; }

/* 03 Aliya Web COSMOS 工业石墨灰（对齐 index.css：#202020 / #2d2d2d / #c1c1c1 + O2/H2O/ENG 真实仪表色） */
.cs-panel { fill: #2d2d2d; stroke: rgba(255, 255, 255, 0.08); }
.cs-screen { fill: #202020; stroke: rgba(255, 255, 255, 0.06); }
.cs-grid { stroke: rgba(255, 255, 255, 0.055); }
.cs-txt { font-family: Consolas, 'Courier New', monospace; fill: #c1c1c1; }
.cs-name { font-size: 13px; font-weight: 700; letter-spacing: 0.18em; }
.cs-label { font-size: 7px; letter-spacing: 0.2em; fill: #8f8f8f; }
.cs-sys { font-size: 6px; letter-spacing: 0.24em; fill: #696969; }
.cs-num { font-size: 26px; font-weight: 700; fill: #d8d8d8; animation: ls-cs-num 6s steps(1) infinite; }
.cs-num--b { opacity: 0; animation-delay: -4s; }
.cs-num--c { opacity: 0; animation-delay: -2s; }
.cs-ecg {
  fill: none;
  stroke: #d8d8d8;
  stroke-width: 1.7;
  stroke-linejoin: round;
  stroke-linecap: round;
  animation: ls-cs-ecg 2.4s linear infinite;
}
.cs-track { fill: #3f3f3f; }
.cs-fill {
  transform-box: fill-box;
  transform-origin: left;
  animation: ls-cs-gauge 5s ease-in-out infinite;
}
.cs-fill--1 { fill: #78a074; animation-delay: -1s; }
.cs-fill--2 { fill: #6d98a1; animation-delay: -2.6s; animation-duration: 6s; }
.cs-fill--3 { fill: #a18a54; animation-delay: -0.4s; animation-duration: 7s; }
.cs-switch { fill: #3f3f3f; }
.cs-knob { fill: #c1c1c1; animation: ls-cs-knob 8s var(--ls-ease) infinite; }

/* ==========================================================================
   仅真实指针设备启用悬停动效
   ========================================================================== */
@media (hover: hover) and (pointer: fine) {
  .ls-blade:hover::before {
    clip-path: polygon(0 0, 155% 0, 125% 100%, 0 100%);
  }
  .ls-blade:hover .ls-arrow {
    transform: translateX(4px);
  }
  .ls-blade-solid:hover {
    color: var(--vp-c-text-1);
  }
  .ls-blade-ghost:hover {
    color: var(--vp-c-bg);
    border-color: var(--vp-c-text-1);
  }
  .ls-blade-ghost:hover kbd {
    color: var(--vp-c-bg);
    border-color: color-mix(in srgb, var(--vp-c-bg) 36%, transparent);
  }

  .ls-blade-card:hover {
    color: var(--c-wipe-fg, #0b0b0c);
    border-color: var(--c-wipe-border, var(--c-bright));
    background-color: var(--c-wipe-bg, var(--c-bright));
    transition:
      color 240ms var(--ls-ease),
      border-color 220ms var(--ls-ease),
      background-color 120ms 200ms ease,
      transform 150ms var(--ls-ease);
  }

  .ls-card:hover {
    border-color: color-mix(in srgb, var(--c-bright) 52%, var(--vp-c-border));
    box-shadow: 0 28px 60px -32px rgba(11, 11, 12, 0.24);
  }
  .dark .ls-card:hover {
    box-shadow: 0 32px 68px -32px rgba(0, 0, 0, 0.65);
  }
  .ls-card:hover::before {
    opacity: 1;
  }
  .ls-card:hover .ls-card-shine {
    opacity: 1;
  }

  .ls-quiet-link:hover,
  .ls-card-ext:hover,
  .ls-footer-col a:hover {
    color: var(--vp-c-text-1);
    border-color: var(--vp-c-text-2);
  }

  .ls-quiet-link:hover .ls-ext,
  .ls-card-ext:hover .ls-ext,
  .ls-footer-col a:hover .ls-ext {
    transform: translate(2px, -2px);
  }
}

/* ==========================================================================
   Keyframes
   ========================================================================== */
@keyframes ls-breathe {
  0%, 100% { opacity: 0.72; transform: translate(-50%, -50%) scale(1); }
  50% { opacity: 1; transform: translate(-50%, -50%) scale(1.08); }
}
@keyframes ls-rise {
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: none; }
}
@keyframes ls-char {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: none; }
}
@keyframes ls-tick {
  from { opacity: 0; transform: scaleY(0); }
  to { opacity: 1; transform: none; }
}
@keyframes ls-fade {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }
}
@keyframes ls-sheen {
  0%, 60%, 100% { background-position: 140% 0; }
  30% { background-position: -60% 0; }
}
@keyframes ls-metal {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

@keyframes ls-tl-scroll { to { transform: translateY(-248px); } }
@keyframes ls-tl-pop {
  0%, 28% { transform: scale(0.84); opacity: 0; }
  38% { transform: scale(1.08); opacity: 1; }
  46%, 100% { transform: scale(1); opacity: 1; }
}
@keyframes ls-type {
  0%, 60%, 100% { opacity: 0.25; transform: translateY(0); }
  30% { opacity: 1; transform: translateY(-2px); }
}
@keyframes ls-pet-float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-3px); }
}
@keyframes ls-pet-shadow {
  0%, 100% { transform: scaleX(1); opacity: 1; }
  50% { transform: scaleX(0.84); opacity: 0.62; }
}
@keyframes ls-pet-say {
  0%, 8% { transform: scale(0.85) translateY(3px); opacity: 0; }
  15% { transform: scale(1.04) translateY(0); opacity: 1; }
  20%, 82% { transform: scale(1) translateY(0); opacity: 1; }
  90%, 100% { transform: scale(0.9) translateY(2px); opacity: 0; }
}
@keyframes ls-cs-ecg { to { transform: translateX(-80px); } }
@keyframes ls-cs-num { 0%, 33.33% { opacity: 1; } 33.34%, 100% { opacity: 0; } }
@keyframes ls-cs-gauge { 0%, 100% { transform: scaleX(0.84); } 50% { transform: scaleX(0.56); } }
@keyframes ls-cs-knob {
  0%, 40% { transform: translateX(0); }
  50%, 90% { transform: translateX(24px); }
  100% { transform: translateX(0); }
}

/* ==========================================================================
   响应式（平板与手机端）
   ========================================================================== */
@media (max-width: 960px) {
  .ls-cards {
    grid-template-columns: 1fr;
    max-width: 520px;
    margin-inline: auto;
  }
}

@media (max-width: 640px) {
  .ls-hero {
    padding-top: 38px;
    padding-bottom: 38px;
  }

  .ls-hero-actions {
    width: 100%;
    flex-direction: column;
    max-width: 280px;
  }

  .ls-hero-actions .ls-blade {
    width: 100%;
  }

  .ls-blade-ghost kbd {
    display: none;
  }

  .ls-card-body {
    padding: 20px 20px 22px;
  }

  .ls-footer-cols {
    gap: 28px 40px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cs-num,
  .pet-say {
    animation: none;
  }
  .cs-num--a {
    opacity: 1;
  }
}
</style>
