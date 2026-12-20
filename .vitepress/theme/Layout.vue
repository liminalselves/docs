<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import { useData, useRoute, useRouter } from 'vitepress'
import { computed, nextTick, onMounted, onUnmounted, provide, ref, watch } from 'vue'
import ImageLightbox from './ImageLightbox.vue'

const { Layout } = DefaultTheme
const route = useRoute()
const router = useRouter()
const { frontmatter, isDark } = useData()

type SectionId = 'home' | 'community' | 'aliya-pet' | 'aliya-web' | 'help'

interface SectionMeta {
  id: SectionId
  code: string
  title: string
  accentVar: string
}

const sections: Record<SectionId, SectionMeta> = {
  home: {
    id: 'home',
    code: '00 · DOCS',
    title: '阈界人格文档',
    accentVar: 'var(--vp-c-text-1)',
  },
  community: {
    id: 'community',
    code: '01 · MISSKEY',
    title: '阈界人格社区',
    accentVar: 'var(--ls-misskey-bright)',
  },
  'aliya-pet': {
    id: 'aliya-pet',
    code: '02 · LIVE2D',
    title: 'Aliya Pet',
    accentVar: 'var(--ls-pet-bright)',
  },
  'aliya-web': {
    id: 'aliya-web',
    code: '03 · COSMOS',
    title: 'Aliya Web',
    accentVar: 'var(--ls-web-bright)',
  },
  help: {
    id: 'help',
    code: '04 · HELP',
    title: '帮助与支持',
    accentVar: 'var(--vp-c-text-1)',
  },
}

function detectSection(path: string): SectionId {
  if (path.startsWith('/aliya-pet')) return 'aliya-pet'
  if (path.startsWith('/aliya-web')) return 'aliya-web'
  if (path.startsWith('/community')) return 'community'
  if (path.startsWith('/help')) return 'help'
  return 'home'
}

const currentSection = computed<SectionMeta>(() => sections[detectSection(route.path)])

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/* ==========================================================================
   1. 黑白天切换动画（VitePress 官方 toggle-appearance + View Transitions API）
   ========================================================================== */
provide('toggle-appearance', async (event?: MouseEvent) => {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    isDark.value = !isDark.value
    return
  }

  const reduced = prefersReducedMotion()
  const docWithVT = document as Document & {
    startViewTransition?: (cb: () => Promise<void> | void) => {
      ready: Promise<void>
      finished: Promise<void>
    }
  }

  if (reduced || !docWithVT.startViewTransition) {
    if (!reduced) {
      document.documentElement.classList.add('ls-theme-fade')
      window.setTimeout(() => document.documentElement.classList.remove('ls-theme-fade'), 360)
    }
    isDark.value = !isDark.value
    return
  }

  let x = event?.clientX ?? 0
  let y = event?.clientY ?? 0
  if (!x && !y) {
    const switchEl = document.querySelector<HTMLElement>('.VPSwitchAppearance')
    if (switchEl) {
      const r = switchEl.getBoundingClientRect()
      x = r.left + r.width / 2
      y = r.top + r.height / 2
    } else {
      x = window.innerWidth - 36
      y = 32
    }
  }

  const maxRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  )

  document.documentElement.dataset.vt = 'theme'

  try {
    const transition = docWithVT.startViewTransition(async () => {
      isDark.value = !isDark.value
      await nextTick()
    })

    await transition.ready

    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${maxRadius}px at ${x}px ${y}px)`,
        ],
      },
      {
        duration: 520,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        pseudoElement: '::view-transition-new(root)',
      }
    )

    await transition.finished
  } catch {
    // Rapid re-toggle may abort a previous ViewTransition; ensure state still updates cleanly
  } finally {
    delete document.documentElement.dataset.vt
  }
})

/* ==========================================================================
   2. 顶部阅读进度条 + 切页扫光编排
   ========================================================================== */
const progress = ref(0)
const sweepState = ref<'idle' | 'loading' | 'finishing'>('idle')
const sweepColor = ref<string>('var(--ls-accent-bar)')

let scrollRaf = 0
let navSeq = 0
let enterTimer = 0
let sweepTimer = 0
let leaveSafetyTimer = 0
let imgObserver: IntersectionObserver | null = null
let railSyncTimer = 0

function applySection(path: string) {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.section = detectSection(path)
}

function updateProgress() {
  scrollRaf = 0
  if (frontmatter.value.layout === 'page' || frontmatter.value.layout === 'home') {
    progress.value = 0
    return
  }
  const el = document.documentElement
  const max = el.scrollHeight - el.clientHeight
  progress.value = max > 40 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
}

function onScroll() {
  if (!scrollRaf) scrollRaf = window.requestAnimationFrame(updateProgress)
}

function normalizePathname(href: string): string {
  try {
    const u = new URL(href, window.location.origin)
    return u.pathname.replace(/(?:(^|\/)index)?\.html$/, '$1')
  } catch {
    return href
  }
}

function playPageEnter() {
  if (typeof document === 'undefined' || prefersReducedMotion()) return
  const root = document.documentElement
  root.classList.remove('ls-route-leaving', 'ls-route-entering')
  void root.offsetWidth
  root.classList.add('ls-route-entering')
  window.clearTimeout(enterTimer)
  enterTimer = window.setTimeout(() => {
    root.classList.remove('ls-route-entering')
  }, 440)
}

function finishSweep() {
  if (sweepState.value === 'idle') return
  sweepState.value = 'finishing'
  window.clearTimeout(sweepTimer)
  sweepTimer = window.setTimeout(() => {
    sweepState.value = 'idle'
  }, 260)
}

/* ==========================================================================
   3. 左侧目录竖向导轨物理滑动指示条
   ========================================================================== */
const railTop = ref(0)
const railLeft = ref(0)
const railHeight = ref(0)
const railVisible = ref(false)
const railAnimated = ref(false)

const railStyle = computed(() => ({
  transform: `translate3d(${railLeft.value}px, ${railTop.value}px, 0)`,
  height: `${railHeight.value}px`,
  opacity: railVisible.value ? 1 : 0,
}))

function syncSidebarRail(animate = true) {
  if (typeof document === 'undefined') return
  const sidebar = document.querySelector<HTMLElement>('.VPSidebar')
  const nav = document.getElementById('VPSidebarNav')
  if (!sidebar || !nav) {
    railVisible.value = false
    return
  }

  const activeLink = nav.querySelector<HTMLElement>('.VPSidebarItem.is-active > .item > .link')
  if (!activeLink || activeLink.closest('.VPSidebarItem.collapsed')) {
    railVisible.value = false
    return
  }

  const navRect = nav.getBoundingClientRect()
  const linkRect = activeLink.getBoundingClientRect()
  if (linkRect.height < 10) {
    railVisible.value = false
    return
  }

  const shouldAnimate = animate && railVisible.value && !prefersReducedMotion()
  railAnimated.value = shouldAnimate

  railTop.value = Math.round((linkRect.top - navRect.top) * 10) / 10
  railLeft.value = Math.round((linkRect.left - navRect.left - 1) * 10) / 10
  railHeight.value = Math.round(linkRect.height * 10) / 10
  railVisible.value = true
  sidebar.classList.add('ls-rail-ready')

  if (!shouldAnimate && !prefersReducedMotion()) {
    window.requestAnimationFrame(() => {
      railAnimated.value = true
    })
  }
}

function onSidebarInteraction(e: MouseEvent) {
  const target = e.target as HTMLElement | null
  if (target?.closest('.VPLocalNav .menu')) {
    window.requestAnimationFrame(() => syncSidebarRail(false))
    return
  }
  if (!target?.closest('.VPSidebarItem.collapsible > .item')) return
  // Re-sync rail smoothly as collapsible accordion animates
  window.requestAnimationFrame(() => syncSidebarRail(true))
  window.clearTimeout(railSyncTimer)
  railSyncTimer = window.setTimeout(() => syncSidebarRail(true), 310)
}

/* ==========================================================================
   4. 文档首屏外图片滚动浮现
   ========================================================================== */
function setupDocImageReveal() {
  if (typeof window === 'undefined') return
  if (imgObserver) {
    imgObserver.disconnect()
    imgObserver = null
  }
  if (prefersReducedMotion()) return

  const imgs = Array.from(document.querySelectorAll<HTMLImageElement>('.vp-doc img'))
  if (!imgs.length || !('IntersectionObserver' in window)) return

  const fold = window.innerHeight * 0.96
  const toObserve: HTMLImageElement[] = []

  for (const img of imgs) {
    img.classList.remove('ls-img-pending', 'ls-img-visible')
    const rect = img.getBoundingClientRect()
    if (rect.top > fold) {
      img.classList.add('ls-img-pending')
      toObserve.push(img)
    }
  }

  if (!toObserve.length) return

  imgObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
          const el = entry.target as HTMLElement
          el.classList.remove('ls-img-pending')
          el.classList.add('ls-img-visible')
          imgObserver?.unobserve(el)
        }
      }
    },
    { rootMargin: '0px 0px -24px 0px', threshold: 0.04 }
  )

  for (const img of toObserve) imgObserver.observe(img)
}

/* ==========================================================================
   生命周期与路由监听
   ========================================================================== */
let prevSection: SectionId = detectSection(route.path)
let lastSectionChanged = false

watch(
  () => route.path,
  (newPath) => {
    const nextSec = detectSection(newPath)
    lastSectionChanged = nextSec !== prevSection
    prevSection = nextSec

    applySection(newPath)
    progress.value = 0

    if (typeof window !== 'undefined') {
      void nextTick(() => {
        window.requestAnimationFrame(() => {
          updateProgress()
          setupDocImageReveal()
          // Glide within same project; re-anchor cleanly when switching project sidebars
          syncSidebarRail(!lastSectionChanged)
        })
      })
    }
  },
  { immediate: true }
)

const onResize = () => {
  onScroll()
  syncSidebarRail(false)
}

onMounted(() => {
  applySection(route.path)
  updateProgress()

  void nextTick(() => {
    setupDocImageReveal()
    window.requestAnimationFrame(() => syncSidebarRail(false))
  })

  // Hook VitePress router for smooth leave -> enter page choreography
  const prevBeforeLoad = router.onBeforePageLoad
  const prevAfterChange = router.onAfterRouteChange

  router.onBeforePageLoad = async (to: string) => {
    if (prevBeforeLoad) {
      const res = await prevBeforeLoad(to)
      if (res === false) return false
    }

    const targetPath = normalizePathname(to)
    const curPath = normalizePathname(route.path)
    if (targetPath === curPath) return

    const seq = ++navSeq
    const targetSection = detectSection(targetPath)
    sweepColor.value = sections[targetSection].accentVar
    window.clearTimeout(sweepTimer)
    sweepState.value = 'loading'

    if (!prefersReducedMotion()) {
      document.documentElement.classList.add('ls-route-leaving')
      window.clearTimeout(leaveSafetyTimer)
      leaveSafetyTimer = window.setTimeout(() => {
        document.documentElement.classList.remove('ls-route-leaving')
      }, 900)

      await new Promise<void>((resolve) => window.setTimeout(resolve, 95))
      if (seq !== navSeq) return
    }
  }

  router.onAfterRouteChange = async (to: string) => {
    if (prevAfterChange) await prevAfterChange(to)
    window.clearTimeout(leaveSafetyTimer)
    document.documentElement.classList.remove('ls-route-leaving')
    finishSweep()
    playPageEnter()
    void nextTick(() => {
      window.requestAnimationFrame(() => syncSidebarRail(!lastSectionChanged))
    })
  }

  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onResize, { passive: true })
  document.addEventListener('click', onSidebarInteraction)
})

onUnmounted(() => {
  if (scrollRaf) window.cancelAnimationFrame(scrollRaf)
  if (imgObserver) imgObserver.disconnect()
  window.clearTimeout(enterTimer)
  window.clearTimeout(sweepTimer)
  window.clearTimeout(leaveSafetyTimer)
  window.clearTimeout(railSyncTimer)
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onResize)
  document.removeEventListener('click', onSidebarInteraction)
})
</script>

<template>
  <Layout>
    <template #layout-top>
      <!-- 切页顶部扫光进度线 -->
      <div
        class="ls-sweep"
        :class="`is-${sweepState}`"
        :style="{ '--sweep-color': sweepColor }"
        aria-hidden="true"
      >
        <span class="ls-sweep-bar" />
      </div>

      <!-- 文档页滚动阅读进度细线 -->
      <div
        v-if="frontmatter.layout !== 'page' && frontmatter.layout !== 'home'"
        class="ls-progress"
        aria-hidden="true"
      >
        <span class="ls-progress-fill" :style="{ transform: `scaleX(${progress})` }" />
      </div>
    </template>

    <!-- 左侧目录顶部：极简纯排版项目头（无卡片/无圆点/无重复切换栏） -->
    <template #sidebar-nav-before>
      <div class="ls-side-masthead">
        <span class="ls-side-code">{{ currentSection.code }}</span>
        <div class="ls-side-title">{{ currentSection.title }}</div>
      </div>
    </template>

    <!-- 左侧目录竖向导轨物理滑动指示条 -->
    <template #sidebar-nav-after>
      <span
        class="ls-rail-thumb"
        :class="{ 'is-animated': railAnimated }"
        :style="railStyle"
        aria-hidden="true"
      />
    </template>

    <template #layout-bottom>
      <ImageLightbox />
    </template>
  </Layout>
</template>

<style scoped>
/* 顶部切页扫光细线 */
.ls-sweep {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  z-index: 80;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.22s ease;
}

.ls-sweep-bar {
  display: block;
  width: 100%;
  height: 100%;
  background: var(--sweep-color, var(--ls-accent-bar));
  transform-origin: left center;
  transform: scaleX(0);
  will-change: transform;
}

.ls-sweep.is-loading {
  opacity: 1;
}
.ls-sweep.is-loading .ls-sweep-bar {
  transform: scaleX(0.72);
  transition: transform 0.34s var(--ls-ease);
}

.ls-sweep.is-finishing {
  opacity: 0;
  transition: opacity 0.24s 0.08s ease;
}
.ls-sweep.is-finishing .ls-sweep-bar {
  transform: scaleX(1);
  transition: transform 0.16s var(--ls-ease);
}

/* 文档阅读进度细线 */
.ls-progress {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  z-index: 60;
  pointer-events: none;
}

.ls-progress-fill {
  display: block;
  width: 100%;
  height: 100%;
  background: var(--ls-accent-bar);
  transform-origin: left center;
  will-change: transform;
}

/* 左侧目录顶部：极简建筑感纯排版项目头 */
.ls-side-masthead {
  padding: 6px 0 16px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--vp-c-divider);
}

.ls-side-code {
  display: block;
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  font-weight: 500;
  letter-spacing: 0.2em;
  color: var(--vp-c-brand-1);
}

.ls-side-title {
  margin-top: 5px;
  font-family: var(--ls-serif);
  font-size: 17px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: 0.03em;
  color: var(--vp-c-text-1);
}

/* 左侧竖向导轨物理滑动指示条（紧贴 1px 导轨，无发光无多余装饰） */
.ls-rail-thumb {
  position: absolute;
  top: 0;
  left: 0;
  width: 2px;
  background: var(--ls-accent-bar);
  pointer-events: none;
  z-index: 2;
  will-change: transform, height;
}

.ls-rail-thumb.is-animated {
  transition:
    transform 0.32s var(--ls-ease),
    height 0.26s var(--ls-ease),
    opacity 0.18s ease,
    background-color 0.24s ease;
}
</style>
