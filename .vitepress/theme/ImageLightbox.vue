<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'

interface LightboxItem {
  src: string
  alt: string
  caption: string
}

const open = ref(false)
const items = ref<LightboxItem[]>([])
const currentIndex = ref(0)
const direction = ref<'next' | 'prev'>('next')
const closeBtnRef = ref<HTMLButtonElement | null>(null)
let lastFocused: HTMLElement | null = null

const currentItem = computed<LightboxItem | null>(
  () => items.value[currentIndex.value] ?? null
)

function collectDocImages(): HTMLImageElement[] {
  return Array.from(document.querySelectorAll<HTMLImageElement>('.vp-doc img')).filter((img) => {
    if (img.dataset.noLightbox !== undefined) return false
    const rect = img.getBoundingClientRect()
    return rect.width >= 48 && rect.height >= 48
  })
}

function getCaption(img: HTMLImageElement): string {
  const fig = img.closest('figure')
  const cap = fig?.querySelector('figcaption')?.textContent?.trim()
  return cap || img.alt || ''
}

function step(delta: 1 | -1) {
  if (items.value.length <= 1) return
  direction.value = delta > 0 ? 'next' : 'prev'
  currentIndex.value = (currentIndex.value + delta + items.value.length) % items.value.length
}

function close() {
  if (!open.value) return
  open.value = false
  document.documentElement.style.overflow = ''
  lastFocused?.focus?.({ preventScroll: true })
  lastFocused = null
}

function onDocClick(e: MouseEvent) {
  const target = e.target as HTMLElement | null
  if (!target || target.tagName !== 'IMG') return
  const img = target as HTMLImageElement
  if (!img.closest('.vp-doc') || img.dataset.noLightbox !== undefined) return
  if (img.closest('a')) return

  const all = collectDocImages()
  const idx = all.indexOf(img)
  if (idx < 0) return

  e.preventDefault()
  lastFocused = document.activeElement as HTMLElement | null
  items.value = all.map((el) => ({
    src: el.currentSrc || el.src,
    alt: el.alt || '',
    caption: getCaption(el),
  }))
  currentIndex.value = idx
  open.value = true
  document.documentElement.style.overflow = 'hidden'
  void nextTick(() => closeBtnRef.value?.focus())
}

function onKeyDown(e: KeyboardEvent) {
  if (!open.value) return
  if (e.key === 'Escape') {
    e.preventDefault()
    close()
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault()
    step(-1)
  } else if (e.key === 'ArrowRight') {
    e.preventDefault()
    step(1)
  }
}

let touchStartX = 0
let touchStartY = 0
function onTouchStart(e: TouchEvent) {
  if (e.touches.length !== 1) return
  touchStartX = e.touches[0].clientX
  touchStartY = e.touches[0].clientY
}
function onTouchEnd(e: TouchEvent) {
  if (items.value.length <= 1 || e.changedTouches.length !== 1) return
  const dx = e.changedTouches[0].clientX - touchStartX
  const dy = e.changedTouches[0].clientY - touchStartY
  if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.4) {
    step(dx < 0 ? 1 : -1)
  }
}

onMounted(() => {
  document.addEventListener('click', onDocClick)
  window.addEventListener('keydown', onKeyDown)
})

onUnmounted(() => {
  document.removeEventListener('click', onDocClick)
  window.removeEventListener('keydown', onKeyDown)
  document.documentElement.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition name="ls-lb">
      <div
        v-if="open && currentItem"
        class="ls-lightbox"
        role="dialog"
        aria-modal="true"
        aria-label="图片预览"
        @click.self="close"
        @touchstart.passive="onTouchStart"
        @touchend.passive="onTouchEnd"
      >
        <div class="ls-lb-bar">
          <span v-if="items.length > 1" class="ls-lb-counter">
            {{ currentIndex + 1 }} / {{ items.length }}
          </span>
          <span v-else class="ls-lb-counter" />
          <button
            ref="closeBtnRef"
            type="button"
            class="ls-lb-btn ls-lb-close"
            aria-label="关闭预览"
            @click="close"
          >
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
              <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
            </svg>
          </button>
        </div>

        <button
          v-if="items.length > 1"
          type="button"
          class="ls-lb-btn ls-lb-nav ls-lb-prev"
          aria-label="上一张"
          @click.stop="step(-1)"
        >
          <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
            <path d="M12.5 4.5L7 10l5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>

        <Transition :name="direction === 'next' ? 'ls-slide-next' : 'ls-slide-prev'" mode="out-in">
          <figure :key="currentItem.src + currentIndex" class="ls-lb-stage" @click.stop>
            <img :src="currentItem.src" :alt="currentItem.alt" class="ls-lb-img" />
            <figcaption v-if="currentItem.caption" class="ls-lb-caption">
              {{ currentItem.caption }}
            </figcaption>
          </figure>
        </Transition>

        <button
          v-if="items.length > 1"
          type="button"
          class="ls-lb-btn ls-lb-nav ls-lb-next"
          aria-label="下一张"
          @click.stop="step(1)"
        >
          <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
            <path d="M7.5 4.5L13 10l-5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.ls-lightbox {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: max(56px, env(safe-area-inset-top) + 48px) max(16px, env(safe-area-inset-right))
    max(24px, env(safe-area-inset-bottom) + 16px) max(16px, env(safe-area-inset-left));
  background: rgba(11, 11, 12, 0.9);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  -webkit-tap-highlight-color: transparent;
}

.ls-lb-bar {
  position: fixed;
  top: env(safe-area-inset-top, 0px);
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  pointer-events: none;
}

.ls-lb-counter {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  color: rgba(244, 241, 236, 0.86);
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(20, 20, 24, 0.78);
}

.ls-lb-counter:empty {
  visibility: hidden;
}

.ls-lb-btn {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(20, 20, 24, 0.86);
  color: #f4f1ec;
  cursor: pointer;
  transition:
    background-color 0.18s ease,
    transform 0.18s var(--ls-ease),
    border-color 0.18s ease;
}

.ls-lb-btn:hover {
  background: rgba(36, 36, 42, 0.96);
  border-color: var(--ls-accent-bar);
}

.ls-lb-btn:active {
  transform: scale(0.93);
}

.ls-lb-nav {
  position: fixed;
  top: 50%;
  transform: translateY(-50%);
}
.ls-lb-nav:hover {
  transform: translateY(-50%) scale(1.05);
}
.ls-lb-nav:active {
  transform: translateY(-50%) scale(0.94);
}
.ls-lb-prev {
  left: max(18px, env(safe-area-inset-left));
}
.ls-lb-next {
  right: max(18px, env(safe-area-inset-right));
}

.ls-lb-stage {
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  max-width: min(1160px, 90vw);
  max-height: 84vh;
}

.ls-lb-img {
  display: block;
  max-width: 100%;
  max-height: calc(84vh - 44px);
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.65);
  background: #141416;
}

.ls-lb-caption {
  margin-top: 12px;
  font-size: 13px;
  line-height: 1.5;
  color: rgba(244, 241, 236, 0.82);
  text-align: center;
  max-width: 640px;
}

@media (max-width: 640px) {
  .ls-lb-nav {
    top: auto;
    bottom: max(18px, env(safe-area-inset-bottom) + 12px);
    transform: none;
  }
  .ls-lb-nav:hover {
    transform: none;
  }
  .ls-lb-nav:active {
    transform: scale(0.94);
  }
  .ls-lb-stage {
    max-width: 96vw;
    max-height: 76vh;
  }
  .ls-lb-img {
    max-height: calc(76vh - 44px);
  }
}

/* 开合遮罩动效 */
.ls-lb-enter-active,
.ls-lb-leave-active {
  transition: opacity 0.22s var(--ls-ease);
}
.ls-lb-enter-active .ls-lb-stage,
.ls-lb-leave-active .ls-lb-stage {
  transition: transform 0.24s var(--ls-ease), opacity 0.22s var(--ls-ease);
}
.ls-lb-enter-from,
.ls-lb-leave-to {
  opacity: 0;
}
.ls-lb-enter-from .ls-lb-stage,
.ls-lb-leave-to .ls-lb-stage {
  transform: scale(0.95);
  opacity: 0;
}

/* 切图方向滑动动效 */
.ls-slide-next-enter-active,
.ls-slide-next-leave-active,
.ls-slide-prev-enter-active,
.ls-slide-prev-leave-active {
  transition: transform 0.2s var(--ls-ease), opacity 0.18s ease;
}
.ls-slide-next-enter-from {
  opacity: 0;
  transform: translateX(26px) scale(0.985);
}
.ls-slide-next-leave-to {
  opacity: 0;
  transform: translateX(-22px) scale(0.985);
}
.ls-slide-prev-enter-from {
  opacity: 0;
  transform: translateX(-26px) scale(0.985);
}
.ls-slide-prev-leave-to {
  opacity: 0;
  transform: translateX(22px) scale(0.985);
}

@media (prefers-reduced-motion: reduce) {
  .ls-lb-enter-active,
  .ls-lb-leave-active,
  .ls-lb-enter-active .ls-lb-stage,
  .ls-lb-leave-active .ls-lb-stage,
  .ls-slide-next-enter-active,
  .ls-slide-next-leave-active,
  .ls-slide-prev-enter-active,
  .ls-slide-prev-leave-active {
    transition: none;
  }
}
</style>
