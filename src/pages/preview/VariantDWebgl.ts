import type {
  BufferGeometry,
  CanvasTexture,
  DataTexture,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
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

   Scene: 4 poster cards on a curved ring (90° orbit step, camera slightly
   angled, active card centered and facing camera), paper fog for depth.
   Transition: a full-card GLSL shader crossfades two poster textures through
   a seamless procedural displacement map, with RGB shift, zoom warp and a
   gentle sine ripple; the active slot shows the morph while the ring turns
   underneath, then hands back to the card. Drag = horizontal focus + inertia
   + snap; wheel/touch vertical scroll stays native (touch-action: pan-y).
   Every GPU resource is disposed on unmount; the loop stops off-screen or
   when the tab is hidden.
   ========================================================================== */

export type DCarouselOptions = {
  canvas: HTMLCanvasElement
  /** Hidden container holding the 4 ProjectPoster SVGs (DOM order). */
  sources: HTMLElement
  initialActive: number
  count: number
  onIndexChange: (index: number) => void
}

export type DCarouselHandle = {
  select: (index: number) => void
  refreshTextures: () => Promise<void>
  dispose: () => void
}

const CARD_W = 2.4
const CARD_H = CARD_W * (420 / 330)
const STEP = Math.PI / 2
const FACE = 0.48
const CAM_DIST = 6.35
const CAM_BASE_X = 0.55
const CAM_BASE_Y = 0.55
const FOV = 32
const TEX_W = 660
const TEX_H = 840
const MORPH_DUR = 0.78
const SNAP_DUR = 0.46

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2)
const easeOut = (p: number) => 1 - Math.pow(1 - p, 3)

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
/* Procedural displacement map (seamless periodic value noise)                 */
/* -------------------------------------------------------------------------- */

function makeDisplacementData(THREE: typeof import('three'), size = 128): DataTexture {
  const data = new Uint8Array(size * size * 4)
  const hash = (ix: number, iy: number, period: number, seed: number): number => {
    const x = ((ix % period) + period) % period
    const y = ((iy % period) + period) % period
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041)
    h = Math.imul(h ^ (h >>> 13), 1274126177)
    h ^= h >>> 16
    return (h >>> 0) / 4294967295
  }
  const noise = (nx: number, ny: number, period: number, seed: number): number => {
    const x = nx * period
    const y = ny * period
    const xi = Math.floor(x)
    const yi = Math.floor(y)
    const xf = x - xi
    const yf = y - yi
    const u = xf * xf * (3 - 2 * xf)
    const v = yf * yf * (3 - 2 * yf)
    const a = hash(xi, yi, period, seed)
    const b = hash(xi + 1, yi, period, seed)
    const c = hash(xi, yi + 1, period, seed)
    const d = hash(xi + 1, yi + 1, period, seed)
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
  }
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const nx = x / size
      const ny = y / size
      const r =
        noise(nx, ny, 6, 11) * 0.65 + noise(nx, ny, 12, 23) * 0.35
      const g =
        noise(nx, ny, 6, 37) * 0.65 + noise(nx, ny, 12, 51) * 0.35
      const index = (y * size + x) * 4
      data[index] = Math.round(clamp(r, 0, 1) * 255)
      data[index + 1] = Math.round(clamp(g, 0, 1) * 255)
      data[index + 2] = 128
      data[index + 3] = 255
    }
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.minFilter = THREE.LinearFilter
  texture.magFilter = THREE.LinearFilter
  texture.needsUpdate = true
  return texture
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform sampler2D uTexture2;
  uniform sampler2D uDisplacement;
  uniform float uProgress;
  uniform float uTime;
  varying vec2 vUv;

  vec3 rgbShift(sampler2D tex, vec2 uv, float shift) {
    vec2 uvR = clamp(uv + vec2(shift, 0.0), 0.0, 1.0);
    vec2 uvG = clamp(uv, 0.0, 1.0);
    vec2 uvB = clamp(uv - vec2(shift, 0.0), 0.0, 1.0);
    return vec3(texture2D(tex, uvR).r, texture2D(tex, uvG).g, texture2D(tex, uvB).b);
  }

  void main() {
    float p = clamp(uProgress, 0.0, 1.0);
    float bump = sin(p * 3.141592653589793);
    vec2 uv = vUv;

    // Zoom / scale warp around the poster centre.
    float zoom = 1.0 + 0.06 * bump;
    uv = (uv - 0.5) / zoom + 0.5;

    // Slight sine ripple, stronger mid-morph.
    uv += vec2(
      sin(uv.y * 16.0 + uTime * 1.8) * 0.006,
      cos(uv.x * 13.0 + uTime * 1.4) * 0.006
    ) * bump;

    // Seamless displacement map, scrolling slightly with progress.
    vec2 dUv = uv * vec2(1.4, 1.8) + vec2(0.0, p * 0.35);
    vec2 disp = texture2D(uDisplacement, dUv).rg * 2.0 - 1.0;
    vec2 off = disp * 0.10 * bump;

    vec2 uvA = clamp(uv + off * (1.0 - p), 0.0, 1.0);
    vec2 uvB = clamp(uv - off * p, 0.0, 1.0);
    float shift = 0.018 * bump;

    vec3 colA = rgbShift(uTexture, uvA, shift);
    vec3 colB = rgbShift(uTexture2, uvB, shift);

    float blend = clamp(p + (disp.x * 0.6 - disp.y * 0.4) * 0.35 * bump, 0.0, 1.0);
    float mixF = smoothstep(0.0, 1.0, blend);
    vec3 col = mix(colA, colB, mixF);

    // Subtle glass glint.
    float glint = 0.045 * bump * (0.5 + 0.5 * sin((uv.y * 24.0 + uv.x * 9.0) + uTime * 2.0));
    col += vec3(glint);

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    #include <colorspace_fragment>
  }
`

/* -------------------------------------------------------------------------- */
/* Controller                                                                  */
/* -------------------------------------------------------------------------- */

export async function initDCarousel(options: DCarouselOptions): Promise<DCarouselHandle> {
  const THREE = await import('three')
  const { canvas, sources, count, onIndexChange } = options

  const viewer = canvas.parentElement
  const initialWidth = Math.max(1, viewer?.clientWidth ?? canvas.clientWidth ?? 1)
  const initialHeight = Math.max(1, viewer?.clientHeight ?? canvas.clientHeight ?? 1)

  const renderer: WebGLRenderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setClearColor(0x000000, 0)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.NoToneMapping
  renderer.setSize(initialWidth, initialHeight, false)

  const scene: Scene = new THREE.Scene()
  const paperColor = 0xf4f3ee
  scene.fog = new THREE.Fog(paperColor, 8.8, 16)
  const camera: PerspectiveCamera = new THREE.PerspectiveCamera(FOV, initialWidth / initialHeight, 0.1, 60)

  const cardGeometry: BufferGeometry = new THREE.PlaneGeometry(CARD_W, CARD_H)
  const frameGeometry: BufferGeometry = new THREE.PlaneGeometry(CARD_W + 0.045, CARD_H + 0.045)
  const frameMaterial: MeshBasicMaterial = new THREE.MeshBasicMaterial({ color: 0xd2cec2 })

  const textures: Texture[] = []
  const cards: Array<{ group: Group; poster: Mesh; mat: MeshBasicMaterial }> = []
  const cardsGroup: Group = new THREE.Group()
  scene.add(cardsGroup)

  const makeTexture = (sourceCanvas: HTMLCanvasElement): CanvasTexture => {
    const texture = new THREE.CanvasTexture(sourceCanvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
    texture.needsUpdate = true
    return texture
  }

  const makeCardsFromCanvases = (canvases: HTMLCanvasElement[]) => {
    canvases.forEach((source, index) => {
      const texture = makeTexture(source)
      textures[index] = texture
      const existing = cards[index]
      if (existing) {
        existing.mat.map = texture
        existing.mat.needsUpdate = true
      } else {
        const group = new THREE.Group()
        const frame = new THREE.Mesh(frameGeometry, frameMaterial)
        frame.position.z = -0.018
        const mat = new THREE.MeshBasicMaterial({ map: texture })
        const poster = new THREE.Mesh(cardGeometry, mat)
        group.add(frame, poster)
        cardsGroup.add(group)
        cards[index] = { group, poster, mat }
      }
    })
  }

  const disposeTextures = (list: Texture[]) => {
    list.forEach((texture) => texture.dispose())
  }

  const displacement = makeDisplacementData(THREE)
  const morphMaterial: ShaderMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uTexture: { value: null as Texture | null },
      uTexture2: { value: null as Texture | null },
      uDisplacement: { value: displacement },
      uProgress: { value: 0 },
      uTime: { value: 0 },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
  })

  const overlayGroup: Group = new THREE.Group()
  overlayGroup.visible = false
  const overlayFrame = new THREE.Mesh(frameGeometry, frameMaterial)
  overlayFrame.position.z = -0.018
  const overlayMesh = new THREE.Mesh(cardGeometry, morphMaterial)
  overlayGroup.add(overlayFrame, overlayMesh)
  scene.add(overlayGroup)

  let ringRadius = 4.3
  let focus = ((options.initialActive % count) + count) % count
  let currentActive = ((options.initialActive % count) + count) % count
  let focusTween: { from: number; to: number; t: number; dur: number; ease: (p: number) => number } | null = null
  let morph: { from: number; to: number; t: number; dur: number } | null = null
  let disposed = false
  let raf = 0
  let lastFrame = 0
  let inView = true
  let pageVisible = !document.hidden
  let clock = 0

  const nearestCongruent = (index: number, reference: number) => {
    const k = Math.round((reference - index) / count)
    return index + k * count
  }

  const updateCards = () => {
    for (let i = 0; i < cards.length; i += 1) {
      const card = cards[i]
      const angle = (i - focus) * STEP
      const wrapped = Math.atan2(Math.sin(angle), Math.cos(angle))
      card.group.position.set(Math.sin(angle) * ringRadius, 0, Math.cos(angle) * ringRadius)
      card.group.rotation.set(0, wrapped * FACE, 0)
    }
  }

  const updateCamera = (time: number) => {
    const swayX = Math.sin(time * 0.33) * 0.08
    const swayY = Math.cos(time * 0.27) * 0.05
    camera.position.set(CAM_BASE_X + swayX, CAM_BASE_Y + swayY, ringRadius + CAM_DIST)
    camera.lookAt(0, 0, ringRadius)
  }

  const layout = () => {
    if (disposed) return
    const width = Math.max(1, viewer?.clientWidth ?? canvas.clientWidth ?? 1)
    const height = Math.max(1, viewer?.clientHeight ?? canvas.clientHeight ?? 1)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height, false)
    const aspect = width / height
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    ringRadius = aspect < 1 ? 1.85 : aspect < 1.6 ? 3.25 : 4.3
    overlayGroup.position.set(0, 0, ringRadius)
    updateCards()
    updateCamera(clock)
  }

  const draw = (dt: number) => {
    clock += dt
    if (focusTween) {
      focusTween.t += dt
      const p = Math.min(1, focusTween.t / focusTween.dur)
      focus = focusTween.from + (focusTween.to - focusTween.from) * focusTween.ease(p)
      if (p >= 1) {
        focus = focusTween.to
        focusTween = null
      }
    }
    if (morph) {
      morph.t += dt
      const p = Math.min(1, morph.t / morph.dur)
      const eased = easeInOut(p)
      morphMaterial.uniforms.uProgress.value = eased
      morphMaterial.uniforms.uTime.value = clock
      if (p >= 1) {
        const target = focusTween?.to ?? focus
        focus = target
        focusTween = null
        morph = null
        overlayGroup.visible = false
        cardsGroup.visible = true
        updateCards()
      }
    }
    updateCamera(clock)
    renderer.render(scene, camera)
  }

  const frame = (now: number) => {
    raf = 0
    if (disposed || !inView || !pageVisible) return
    const dt = lastFrame ? Math.min(0.05, (now - lastFrame) / 1000) : 0.016
    lastFrame = now
    draw(dt)
    raf = requestAnimationFrame(frame)
  }

  const start = () => {
    if (disposed || raf || !inView || !pageVisible) return
    lastFrame = 0
    raf = requestAnimationFrame(frame)
  }

  const stop = () => {
    if (raf) {
      cancelAnimationFrame(raf)
      raf = 0
    }
  }

  const renderOnce = () => {
    if (disposed) return
    updateCamera(clock)
    renderer.render(scene, camera)
  }

  /* Selection (also from React state changes / buttons / keys) */
  const select = (nextIndex: number) => {
    if (disposed) return
    const next = ((nextIndex % count) + count) % count
    if (next === currentActive) return
    const previous = currentActive
    currentActive = next
    focusTween = {
      from: focus,
      to: nearestCongruent(next, focus),
      t: 0,
      dur: MORPH_DUR,
      ease: easeInOut,
    }
    morph = { from: previous, to: next, t: 0, dur: MORPH_DUR }
    morphMaterial.uniforms.uTexture.value = textures[previous] ?? textures[next] ?? null
    morphMaterial.uniforms.uTexture2.value = textures[next] ?? null
    morphMaterial.uniforms.uProgress.value = 0
    cardsGroup.visible = false
    overlayGroup.visible = true
    start()
  }

  /* Textures refresh (language switch) */
  const refreshTextures = async () => {
    if (disposed) return
    try {
      const canvases = await rasteriseAll(sources, count)
      if (disposed) return
      const old = [...textures]
      makeCardsFromCanvases(canvases)
      if (morph) {
        morphMaterial.uniforms.uTexture.value = textures[morph.from] ?? null
        morphMaterial.uniforms.uTexture2.value = textures[morph.to] ?? null
      }
      disposeTextures(old)
      renderOnce()
    } catch {
      /* keep the previous textures if a redraw ever fails */
    }
  }

  /* Pointer drag: horizontal intent, pointer capture, inertia, snap */
  type DragState = {
    id: number
    pointerType: string
    startX: number
    startY: number
    lastX: number
    lastT: number
    startFocus: number
    axis: 'x' | 'y' | null
    captured: boolean
    velocity: number
  }
  let drag: DragState | null = null

  const pxPerSlide = () => {
    const width = viewer?.clientWidth ?? 800
    return clamp(width * 0.55, 190, 430)
  }

  const setDraggingAttr = (on: boolean) => {
    if (!viewer) return
    if (on) viewer.setAttribute('data-dragging', 'true')
    else viewer.removeAttribute('data-dragging')
  }

  const capture = (pointerId: number) => {
    try {
      canvas.setPointerCapture(pointerId)
      return true
    } catch {
      return false
    }
  }

  const finishDrag = (cancelled: boolean) => {
    if (!drag) return
    const state = drag
    drag = null
    if (state.captured) {
      try {
        canvas.releasePointerCapture(state.id)
      } catch {
        /* already released */
      }
    }
    setDraggingAttr(false)
    if (state.axis !== 'x') return
    const velSlides = -state.velocity / pxPerSlide()
    const projected = focus + (cancelled ? 0 : velSlides * 0.16)
    const targetInt = Math.round(projected)
    const targetMod = ((targetInt % count) + count) % count
    if (targetMod !== currentActive) {
      onIndexChange(targetMod)
    } else {
      // Snap back to the nearest copy of the current project.
      focusTween = {
        from: focus,
        to: nearestCongruent(currentActive, focus),
        t: 0,
        dur: SNAP_DUR,
        ease: easeOut,
      }
      start()
    }
  }

  const onPointerDown = (event: PointerEvent) => {
    if (disposed || morph || drag) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    if (event.pointerType !== 'touch') event.preventDefault()
    viewer?.focus({ preventScroll: true })
    focusTween = null
    const captured = event.pointerType === 'mouse' ? capture(event.pointerId) : false
    drag = {
      id: event.pointerId,
      pointerType: event.pointerType,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastT: performance.now(),
      startFocus: focus,
      axis: null,
      captured,
      velocity: 0,
    }
    start()
  }

  const onPointerMove = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.id) return
    const dx = event.clientX - drag.startX
    const dy = event.clientY - drag.startY
    if (!drag.axis) {
      if (Math.hypot(dx, dy) < 6) return
      if (Math.abs(dx) > Math.abs(dy) * 1.15) {
        drag.axis = 'x'
        if (!drag.captured) drag.captured = capture(event.pointerId)
        setDraggingAttr(true)
      } else {
        drag.axis = 'y'
        if (drag.captured) {
          try {
            canvas.releasePointerCapture(drag.id)
          } catch {
            /* ignore */
          }
          drag.captured = false
        }
        return
      }
    }
    if (drag.axis !== 'x') return
    if (event.cancelable) event.preventDefault()
    focus = drag.startFocus - dx / pxPerSlide()
    const now = performance.now()
    const dt = now - drag.lastT
    if (dt > 0) {
      const vx = (event.clientX - drag.lastX) / dt
      drag.velocity = drag.velocity * 0.45 + vx * 0.55
      drag.lastX = event.clientX
      drag.lastT = now
    }
    updateCards()
  }

  const onPointerUp = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.id) return
    finishDrag(false)
  }

  const onPointerCancel = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.id) return
    finishDrag(true)
  }

  canvas.addEventListener('pointerdown', onPointerDown)
  canvas.addEventListener('pointermove', onPointerMove, { passive: false })
  canvas.addEventListener('pointerup', onPointerUp)
  canvas.addEventListener('pointercancel', onPointerCancel)

  /* Visibility / intersection: pause the loop off-screen or hidden */
  const intersectionObserver =
    typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              inView = entry.isIntersecting
              if (inView) start()
              else stop()
            }
          },
          { threshold: 0.01 },
        )
      : null
  intersectionObserver?.observe(viewer ?? canvas)

  const onVisibility = () => {
    pageVisible = !document.hidden
    if (pageVisible) start()
    else stop()
  }
  document.addEventListener('visibilitychange', onVisibility)

  const resizeObserver =
    typeof ResizeObserver !== 'undefined' && viewer
      ? new ResizeObserver(() => layout())
      : null
  if (resizeObserver && viewer) resizeObserver.observe(viewer)
  const onResize = () => layout()
  window.addEventListener('resize', onResize)

  /* Initial textures */
  const canvases = await rasteriseAll(sources, count)
  if (disposed) {
    disposeTextures(textures)
    renderer.dispose()
    throw new Error('disposed')
  }
  makeCardsFromCanvases(canvases)
  layout()
  updateCards()
  renderOnce()
  start()

  const dispose = () => {
    if (disposed) return
    disposed = true
    stop()
    intersectionObserver?.disconnect()
    resizeObserver?.disconnect()
    document.removeEventListener('visibilitychange', onVisibility)
    window.removeEventListener('resize', onResize)
    canvas.removeEventListener('pointerdown', onPointerDown)
    canvas.removeEventListener('pointermove', onPointerMove)
    canvas.removeEventListener('pointerup', onPointerUp)
    canvas.removeEventListener('pointercancel', onPointerCancel)
    if (drag?.captured) {
      try {
        canvas.releasePointerCapture(drag.id)
      } catch {
        /* ignore */
      }
    }
    drag = null
    setDraggingAttr(false)
    cards.forEach((card) => {
      card.mat.dispose()
    })
    disposeTextures(textures)
    cardGeometry.dispose()
    frameGeometry.dispose()
    frameMaterial.dispose()
    morphMaterial.dispose()
    displacement.dispose()
    renderer.dispose()
  }

  return {
    select,
    refreshTextures,
    dispose,
  }
}
