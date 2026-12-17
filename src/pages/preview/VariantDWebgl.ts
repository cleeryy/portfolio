import type {
  BufferGeometry,
  CanvasTexture,
  Fog,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Scene,
  Texture,
  WebGLRenderer,
} from 'three'
import posterCss from '../../ui/poster.css?raw'

/* ============================================================================
   VariantDWebgl — the WebGL side of preview variant D (v24, temporary)
   ----------------------------------------------------------------------------
   Loaded ONLY on demand by VariantD when the block approaches the viewport.
   `three` itself is imported dynamically inside `initDCarousel`, so neither
   the Home entry nor the preview chunk carries it until the 3D block is near.

   Motion model: a calm paper drum. Four poster cards sit 90° apart on a
   vertical-axis ring; the camera watches from slightly above the active card.
   The ring position follows its target with an exact critically damped spring
   (plus a tiny wind-up impulse on explicit steps). Drag feeds the position
   1:1 and hands its projected velocity to the spring on release; pointer
   parallax moves the camera with MathUtils.damp. No transition shader: the
   ring itself turning is the transition. Each card yaws/lifts/scales from its
   continuous slot, paper fog fades the far cards into the paper background,
   and the DOM panel is driven from the same continuous position
   (--d-shift / --d-fade + nearest-index callbacks) so text never lags the
   card. `THREE.Timer` + `renderer.setAnimationLoop` drive every frame; the
   loop stops off-screen or when the tab is hidden, and every GPU resource is
   disposed on unmount.
   ========================================================================== */

export type DCarouselOptions = {
  canvas: HTMLCanvasElement
  /** Root `.pvD` element receiving --d-shift / --d-fade each frame. */
  fxRoot: HTMLElement
  /** Hidden container holding the 4 ProjectPoster SVGs (DOM order). */
  sources: HTMLElement
  initialActive: number
  count: number
  /** Fires when the nearest project to the continuous ring position changes. */
  onIndexChange: (index: number) => void
}

export type DCarouselHandle = {
  step: (delta: number) => void
  goTo: (index: number) => void
  refreshTextures: () => Promise<void>
  dispose: () => void
}

type DragState = {
  id: number
  startX: number
  startY: number
  lastX: number
  lastT: number
  velPx: number
  startPos: number
  axis: 'x' | 'y' | null
  captured: boolean
}

const PAPER_COLOR = 0xf4f3ee
const INK_COLOR = 0x0e0e0e
const CARD_W = 2.4
const CARD_H = CARD_W * (420 / 330)
const STEP = Math.PI / 2
const FACE = 0.52
const FOV = 30
const FRAME_BORDER = 0.016
const SCALE_MIN = 0.92
const LIFT_Y = 0.035
const LIFT_Z = 0.16
const CAM_ABOVE = 0.95
const OMEGA = 10
const SETTLE_EPS = 0.005
const SETTLE_VEL = 0.05
const ANTICIPATION = 0.32
const PROJECTION = 0.12
const MAX_VELOCITY = 5.5
const PARALLAX_X = 0.5
const PARALLAX_Y = 0.24
const TEX_W = 660
const TEX_H = 840
const SHADOW_OPACITY = 0.5

type SceneProfile = { radius: number; distance: number }
const PROFILES: Array<SceneProfile & { maxAspect: number }> = [
  { maxAspect: 1.1, radius: 2.6, distance: 8.8 },
  { maxAspect: 2.2, radius: 2.9, distance: 7.8 },
  { maxAspect: Infinity, radius: 3.05, distance: 7.4 },
]

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

function profileFor(aspect: number): SceneProfile {
  const found = PROFILES.find((item) => aspect <= item.maxAspect) ?? PROFILES[PROFILES.length - 1]
  const tanHalf = Math.tan((FOV * Math.PI) / 360)
  const minDistance = (CARD_W * 1.3) / (2 * tanHalf * aspect)
  return { radius: found.radius, distance: Math.max(found.distance, minDistance) }
}

/* -------------------------------------------------------------------------- */
/* Poster rasterisation (SVG markup → embedded fonts/CSS → 660×840 canvas)     */
/* -------------------------------------------------------------------------- */

type FontData = { sans: string; serif: string }
let fontPromise: Promise<FontData> | null = null

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(binary)
}

async function loadFontData(): Promise<FontData> {
  if (!fontPromise) {
    fontPromise = Promise.all([
      fetch('/fonts/instrument-sans-latin.woff2').then((res) => {
        if (!res.ok) throw new Error('Instrument Sans font missing')
        return res.arrayBuffer()
      }),
      fetch('/fonts/eb-garamond-italic-latin.woff2').then((res) => {
        if (!res.ok) throw new Error('EB Garamond font missing')
        return res.arrayBuffer()
      }),
    ]).then(([sans, serif]) => ({
      sans: arrayBufferToBase64(sans),
      serif: arrayBufferToBase64(serif),
    }))
  }
  return fontPromise
}

const CSS_LITERALS: Record<string, string> = {
  'var(--paper)': '#f4f3ee',
  'var(--ink)': '#0e0e0e',
  'var(--blue)': '#0a2fff',
  'var(--pink)': '#ff9bea',
  'var(--yellow)': '#ffb703',
  'var(--olive)': '#00bf34',
  'var(--font-sans)': "'Instrument Sans', Helvetica, Arial, sans-serif",
  'var(--font-serif)': "'EB Garamond', Georgia, 'Times New Roman', serif",
  'var(--weight-sans)': '500',
  'var(--weight-serif)': '400',
}

function embedPosterCss(fonts: FontData): string {
  let css = posterCss
  for (const [token, value] of Object.entries(CSS_LITERALS)) {
    css = css.split(token).join(value)
  }
  return [
    "@font-face{font-family:'Instrument Sans';font-style:normal;font-weight:400 700;font-display:block;src:url(data:font/woff2;base64,",
    fonts.sans,
    ") format('woff2');}",
    "@font-face{font-family:'EB Garamond';font-style:italic;font-weight:400 600;font-display:block;src:url(data:font/woff2;base64,",
    fonts.serif,
    ") format('woff2');}",
    css,
  ].join('')
}

async function rasterisePoster(svg: SVGSVGElement, css: string): Promise<HTMLCanvasElement> {
  const clone = svg.cloneNode(true) as SVGSVGElement
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  clone.setAttribute('width', String(TEX_W))
  clone.setAttribute('height', String(TEX_H))
  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style')
  style.textContent = css
  clone.insertBefore(style, clone.firstChild)

  const markup = new XMLSerializer().serializeToString(clone)
  const blob = new Blob([markup], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  try {
    const image = new Image()
    image.decoding = 'async'
    image.src = url
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = TEX_W
    canvas.height = TEX_H
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('2D canvas unavailable')
    ctx.fillStyle = '#f4f3ee'
    ctx.fillRect(0, 0, TEX_W, TEX_H)
    ctx.drawImage(image, 0, 0, TEX_W, TEX_H)
    return canvas
  } finally {
    URL.revokeObjectURL(url)
  }
}

async function rasteriseAll(sources: HTMLElement, count: number): Promise<HTMLCanvasElement[]> {
  const fonts = await loadFontData()
  const css = embedPosterCss(fonts)
  const svgs = Array.from(sources.querySelectorAll<SVGSVGElement>('svg.poster')).slice(0, count)
  if (svgs.length < count) throw new Error('Poster sources missing')
  return Promise.all(svgs.map((svg) => rasterisePoster(svg, css)))
}

/* -------------------------------------------------------------------------- */
/* Soft contact shadow (elliptical ink gradient, alpha only)                   */
/* -------------------------------------------------------------------------- */

function makeShadowTexture(THREE: typeof import('three')): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.clearRect(0, 0, 256, 128)
    ctx.save()
    ctx.translate(128, 64)
    ctx.scale(1, 0.5)
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 128)
    grad.addColorStop(0, 'rgba(14, 14, 14, 0.55)')
    grad.addColorStop(0.55, 'rgba(14, 14, 14, 0.22)')
    grad.addColorStop(1, 'rgba(14, 14, 14, 0)')
    ctx.fillStyle = grad
    ctx.fillRect(-256, -256, 512, 512)
    ctx.restore()
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

function disposeMaterial(material: MeshBasicMaterial): void {
  for (const value of Object.values(material) as unknown[]) {
    const texture = value as Texture | null
    if (texture?.isTexture) texture.dispose()
  }
  material.dispose()
}

/* -------------------------------------------------------------------------- */
/* Controller                                                                  */
/* -------------------------------------------------------------------------- */

export async function initDCarousel(options: DCarouselOptions): Promise<DCarouselHandle> {
  const { canvas, fxRoot, sources, count } = options
  const [THREE, canvases] = await Promise.all([import('three'), rasteriseAll(sources, count)])

  const viewer = canvas.parentElement
  const initialWidth = Math.max(1, viewer?.clientWidth || canvas.clientWidth || 1)
  const initialHeight = Math.max(1, viewer?.clientHeight || canvas.clientHeight || 1)

  const renderer: WebGLRenderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setClearColor(PAPER_COLOR, 1)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.NoToneMapping
  renderer.setSize(initialWidth, initialHeight, false)

  const scene: Scene = new THREE.Scene()
  scene.background = new THREE.Color(PAPER_COLOR)
  const fog: Fog = new THREE.Fog(PAPER_COLOR, 10, 16)
  scene.fog = fog
  const camera: PerspectiveCamera = new THREE.PerspectiveCamera(FOV, initialWidth / initialHeight, 0.1, 80)

  const cardGeometry: BufferGeometry = new THREE.PlaneGeometry(CARD_W, CARD_H)
  const frameGeometry: BufferGeometry = new THREE.PlaneGeometry(
    CARD_W + FRAME_BORDER * 2,
    CARD_H + FRAME_BORDER * 2,
  )
  const shadowGeometry: BufferGeometry = new THREE.PlaneGeometry(CARD_W * 1.45, CARD_H * 0.3)
  const frameMaterial: MeshBasicMaterial = new THREE.MeshBasicMaterial({ color: INK_COLOR })
  const shadowMaterial: MeshBasicMaterial = new THREE.MeshBasicMaterial({
    map: makeShadowTexture(THREE),
    transparent: true,
    opacity: SHADOW_OPACITY,
    depthWrite: false,
  })

  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy()
  const makeTexture = (source: HTMLCanvasElement): CanvasTexture => {
    const texture = new THREE.CanvasTexture(source)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = maxAnisotropy
    texture.needsUpdate = true
    return texture
  }

  const cardsGroup: Group = new THREE.Group()
  cardsGroup.updateMatrix()
  cardsGroup.matrixAutoUpdate = false
  scene.add(cardsGroup)

  const cards: Array<{ group: Group; material: MeshBasicMaterial }> = []
  canvases.forEach((source) => {
    const group = new THREE.Group()
    const shadowMesh: Mesh = new THREE.Mesh(shadowGeometry, shadowMaterial)
    shadowMesh.rotation.x = -Math.PI / 2
    shadowMesh.position.set(0, -CARD_H / 2 - 0.02, 0.12)
    shadowMesh.updateMatrix()
    shadowMesh.matrixAutoUpdate = false
    const frameMesh: Mesh = new THREE.Mesh(frameGeometry, frameMaterial)
    frameMesh.position.z = -0.006
    frameMesh.updateMatrix()
    frameMesh.matrixAutoUpdate = false
    const material: MeshBasicMaterial = new THREE.MeshBasicMaterial({ map: makeTexture(source) })
    const posterMesh: Mesh = new THREE.Mesh(cardGeometry, material)
    posterMesh.updateMatrix()
    posterMesh.matrixAutoUpdate = false
    group.add(shadowMesh, frameMesh, posterMesh)
    cardsGroup.add(group)
    cards.push({ group, material })
  })

  /* State */
  let position = ((options.initialActive % count) + count) % count
  let target = position
  let velocity = 0
  let ringRadius = 3.05
  let camDistance = 7.4
  let camX = 0
  let camY = 0
  let parX = 0
  let parY = 0
  let lastElapsed = 0
  let lastNearest = ((Math.round(position) % count) + count) % count
  let lastShift = ''
  let lastFade = ''
  let disposed = false
  let viewW = 0
  let viewH = 0
  let lastDpr = 0
  let inView = true
  let pageVisible = !document.hidden
  let running = false
  let refreshSeq = 0
  let drag: DragState | null = null

  const timer = new THREE.Timer()
  timer.connect(document)

  /* Visual sync: cards from the continuous position, camera from damped parallax */
  const applyCards = () => {
    for (let i = 0; i < cards.length; i += 1) {
      const card = cards[i]
      const raw = i - position
      const slot = raw - count * Math.round(raw / count)
      const angle = slot * STEP
      const near = 1 - Math.min(1, Math.abs(slot))
      const lift = near * near * (3 - 2 * near)
      card.group.position.set(
        Math.sin(angle) * ringRadius,
        lift * LIFT_Y,
        Math.cos(angle) * ringRadius + lift * LIFT_Z,
      )
      card.group.rotation.y = angle * FACE
      card.group.scale.setScalar(SCALE_MIN + (1 - SCALE_MIN) * lift)
    }
  }

  const applyCamera = (elapsed: number) => {
    const swayX = Math.sin(elapsed * 0.22) * 0.045
    const swayY = Math.cos(elapsed * 0.17) * 0.028
    camera.position.set(camX + swayX, CAM_ABOVE + camY + swayY, camDistance + ringRadius)
    camera.lookAt(0, 0, ringRadius)
  }

  const applyPanel = () => {
    const rounded = Math.round(position)
    const nearest = ((rounded % count) + count) % count
    if (nearest !== lastNearest) {
      lastNearest = nearest
      options.onIndexChange(nearest)
    }
    const offset = position - rounded
    const rawFade = 1 - Math.min(1, Math.abs(offset) * 2)
    const fade = rawFade * rawFade * (3 - 2 * rawFade)
    const shiftText = offset.toFixed(4)
    if (shiftText !== lastShift) {
      lastShift = shiftText
      fxRoot.style.setProperty('--d-shift', shiftText)
    }
    const fadeText = fade.toFixed(3)
    if (fadeText !== lastFade) {
      lastFade = fadeText
      fxRoot.style.setProperty('--d-fade', fadeText)
    }
  }

  /* Critically damped spring: x(t) = (x0 + (v0 + w x0) t) e^(-wt) */
  const stepSpring = (dt: number) => {
    const dx = position - target
    if (Math.abs(dx) < SETTLE_EPS && Math.abs(velocity) < SETTLE_VEL) {
      position = target
      velocity = 0
      return
    }
    const decay = Math.exp(-OMEGA * dt)
    const blend = velocity + OMEGA * dx
    position = target + (dx + blend * dt) * decay
    velocity = (velocity - OMEGA * blend * dt) * decay
  }

  const advance = (dt: number, elapsed: number) => {
    lastElapsed = elapsed
    if (!drag) stepSpring(dt)
    camX = THREE.MathUtils.damp(camX, parX, 3.4, dt)
    camY = THREE.MathUtils.damp(camY, parY, 3.4, dt)
    applyCards()
    applyCamera(elapsed)
    applyPanel()
  }

  /* Render loop (renderer.setAnimationLoop + THREE.Timer) */
  const stopLoop = () => {
    if (!running) return
    running = false
    renderer.setAnimationLoop(null)
  }

  const animate = () => {
    if (disposed) return
    timer.update()
    if (!inView || !pageVisible) {
      stopLoop()
      return
    }
    const dt = Math.min(timer.getDelta(), 0.05)
    advance(dt, timer.getElapsed())
    renderer.render(scene, camera)
  }

  const startLoop = () => {
    if (disposed || running || !inView || !pageVisible) return
    running = true
    timer.reset()
    renderer.setAnimationLoop(animate)
  }

  const layout = () => {
    if (disposed) return
    const width = Math.max(1, Math.round(viewer?.clientWidth || canvas.clientWidth || 1))
    const height = Math.max(1, Math.round(viewer?.clientHeight || canvas.clientHeight || 1))
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    if (width === viewW && height === viewH && dpr === lastDpr) return
    viewW = width
    viewH = height
    lastDpr = dpr
    renderer.setPixelRatio(dpr)
    renderer.setSize(width, height, false)
    const aspect = width / height
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    const profile = profileFor(aspect)
    ringRadius = profile.radius
    camDistance = profile.distance
    fog.near = camDistance + ringRadius * 0.36
    fog.far = camDistance + ringRadius * 1.95
    applyCards()
    applyCamera(lastElapsed)
    applyPanel()
    renderer.render(scene, camera)
  }

  /* Selection: buttons, keyboard and programmatic jumps request a target */
  const atRest = () => Math.abs(position - target) < 0.05 && Math.abs(velocity) < 0.4

  function requestTarget(next: number) {
    if (disposed || next === target) return
    if (atRest() && Math.abs(next - target) === 1) {
      velocity -= Math.sign(next - target) * ANTICIPATION
    }
    target = next
    startLoop()
  }

  const step = (delta: number) => {
    if (disposed || drag) return
    const rounds = Math.trunc(delta)
    if (rounds === 0) return
    requestTarget(Math.round(target) + rounds)
  }

  const goTo = (index: number) => {
    if (disposed || drag) return
    const wrapped = ((Math.round(index) % count) + count) % count
    const current = Math.round(target)
    const next = wrapped + count * Math.round((current - wrapped) / count)
    requestTarget(next)
  }

  /* Textures refresh (language switch) */
  const refreshTextures = async () => {
    if (disposed) return
    const seq = ++refreshSeq
    try {
      const fresh = await rasteriseAll(sources, count)
      if (disposed || seq !== refreshSeq) return
      cards.forEach((card, index) => {
        const source = fresh[index]
        if (!source) return
        const nextTexture = makeTexture(source)
        const previous = card.material.map
        card.material.map = nextTexture
        card.material.needsUpdate = true
        previous?.dispose()
      })
      if (!running) renderer.render(scene, camera)
    } catch {
      /* keep the previous textures if a redraw ever fails */
    }
  }

  /* Pointer drag: horizontal intent, pointer capture, projected inertia snap */
  const pxPerSlide = () => clamp((viewW || 800) * 0.36, 210, 460)

  const capturePointer = (pointerId: number) => {
    try {
      canvas.setPointerCapture(pointerId)
      return true
    } catch {
      return false
    }
  }

  const setDragging = (on: boolean) => {
    if (!viewer) return
    if (on) viewer.setAttribute('data-dragging', 'true')
    else viewer.removeAttribute('data-dragging')
  }

  function detachDragListeners() {
    window.removeEventListener('pointermove', onDragMove)
    window.removeEventListener('pointerup', onDragUp)
    window.removeEventListener('pointercancel', onDragCancel)
    window.removeEventListener('blur', onWindowBlur)
  }

  function releaseDrag() {
    if (!drag) return null
    const state = drag
    drag = null
    detachDragListeners()
    if (state.captured) {
      try {
        canvas.releasePointerCapture(state.id)
      } catch {
        /* already released */
      }
    }
    setDragging(false)
    return state
  }

  function finishDrag(cancelled: boolean) {
    const state = releaseDrag()
    if (!state) return
    if (state.axis !== 'x' || cancelled) {
      target = Math.round(position)
      velocity = 0
      startLoop()
      return
    }
    const fresh = performance.now() - state.lastT <= 120
    const vPx = fresh ? clamp(state.velPx, -3000, 3000) : 0
    const vCards = clamp(-vPx / pxPerSlide(), -MAX_VELOCITY, MAX_VELOCITY)
    velocity = vCards
    target = Math.round(position + vCards * PROJECTION)
    startLoop()
  }

  function onDragMove(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.id) return
    const dx = event.clientX - drag.startX
    const dy = event.clientY - drag.startY
    if (!drag.axis) {
      if (Math.hypot(dx, dy) < 6) return
      if (Math.abs(dx) > Math.abs(dy) * 1.15) {
        drag.axis = 'x'
        setDragging(true)
        if (!drag.captured) drag.captured = capturePointer(event.pointerId)
      } else {
        // Vertical intent: hand the gesture back to the native page scroll.
        const state = releaseDrag()
        if (state) {
          target = Math.round(position)
          velocity = 0
        }
        return
      }
    }
    if (drag.axis !== 'x') return
    if (event.cancelable) event.preventDefault()
    const now = performance.now()
    const dt = now - drag.lastT
    if (dt > 0) {
      const instant = clamp(((event.clientX - drag.lastX) / dt) * 1000, -3000, 3000)
      drag.velPx =
        dt > 120 ? instant : THREE.MathUtils.damp(drag.velPx, instant, 16, Math.min(dt / 1000, 0.05))
      drag.lastX = event.clientX
      drag.lastT = now
    }
    position = drag.startPos - dx / pxPerSlide()
    startLoop()
  }

  function onDragUp(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.id) return
    finishDrag(false)
  }

  function onDragCancel(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.id) return
    finishDrag(true)
  }

  function onWindowBlur() {
    if (drag) finishDrag(true)
  }

  function onPointerDown(event: PointerEvent) {
    if (disposed || drag) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    if (event.pointerType !== 'touch') event.preventDefault()
    const captured = event.pointerType === 'mouse' ? capturePointer(event.pointerId) : false
    target = position
    velocity = 0
    drag = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastT: performance.now(),
      velPx: 0,
      startPos: position,
      axis: null,
      captured,
    }
    window.addEventListener('pointermove', onDragMove, { passive: false })
    window.addEventListener('pointerup', onDragUp)
    window.addEventListener('pointercancel', onDragCancel)
    window.addEventListener('blur', onWindowBlur)
    startLoop()
  }

  /* Pointer parallax tilt (mouse only, damped in the loop) */
  function onViewerPointerMove(event: PointerEvent) {
    if (drag || event.pointerType !== 'mouse' || !viewer) return
    const rect = viewer.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return
    const nx = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1)
    const ny = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1)
    parX = nx * PARALLAX_X
    parY = -ny * PARALLAX_Y
  }

  function onViewerPointerLeave() {
    parX = 0
    parY = 0
  }

  /* Observers & listeners */
  const intersectionObserver =
    typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              inView = entry.isIntersecting
              if (inView) startLoop()
              else stopLoop()
            }
          },
          { threshold: 0.01 },
        )
      : null
  intersectionObserver?.observe(viewer ?? canvas)

  function onVisibilityChange() {
    pageVisible = !document.hidden
    if (pageVisible) startLoop()
    else stopLoop()
  }
  document.addEventListener('visibilitychange', onVisibilityChange)

  function onWindowResize() {
    layout()
  }
  window.addEventListener('resize', onWindowResize)

  const resizeObserver =
    typeof ResizeObserver !== 'undefined' && viewer ? new ResizeObserver(() => layout()) : null
  if (resizeObserver && viewer) resizeObserver.observe(viewer)

  canvas.addEventListener('pointerdown', onPointerDown)
  viewer?.addEventListener('pointermove', onViewerPointerMove)
  viewer?.addEventListener('pointerleave', onViewerPointerLeave)

  const dispose = () => {
    if (disposed) return
    disposed = true
    stopLoop()
    intersectionObserver?.disconnect()
    resizeObserver?.disconnect()
    document.removeEventListener('visibilitychange', onVisibilityChange)
    window.removeEventListener('resize', onWindowResize)
    viewer?.removeEventListener('pointermove', onViewerPointerMove)
    viewer?.removeEventListener('pointerleave', onViewerPointerLeave)
    canvas.removeEventListener('pointerdown', onPointerDown)
    releaseDrag()
    timer.dispose()
    cards.forEach((card) => disposeMaterial(card.material))
    disposeMaterial(frameMaterial)
    disposeMaterial(shadowMaterial)
    cardGeometry.dispose()
    frameGeometry.dispose()
    shadowGeometry.dispose()
    fxRoot.style.removeProperty('--d-shift')
    fxRoot.style.removeProperty('--d-fade')
    renderer.dispose()
  }

  layout()
  startLoop()

  return { step, goTo, refreshTextures, dispose }
}
