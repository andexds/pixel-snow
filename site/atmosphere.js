// The idle lamp glow and the dust from ~/dev/anashk.in/2027v4
// (src/components/Hero/portraitLighting.js + PortraitLight.jsx).
// The lighting code below is copied from there; this file only wires it to the
// Pixel Snow page: the glow hangs at the very top of the page and scrolls away
// with it. The shadow under the lamp is left out. The dust floats over the whole page on a fixed layer,
// as it does in 2027v4; away from the lamp it keeps a faint ambient light.
const swingPeriod = 10
const art = new URL('../assets/atmosphere/', import.meta.url)

// Rasterize the Figma glow filters once. Extend the outermost shadow column past
// the crop on either side so swinging the projection never exposes a cut edge.
async function loadLayer(url, padding = 0) {
  const image = new Image()
  image.src = url
  await image.decode()
  const layer = document.createElement('canvas')
  const w = image.naturalWidth
  const h = image.naturalHeight
  layer.width = w + 2 * padding
  layer.height = h
  const ctx = layer.getContext('2d')
  ctx.drawImage(image, padding, 0)
  if (padding) {
    ctx.drawImage(image, 0, 0, 1, h, 0, 0, padding, h)
    ctx.drawImage(image, w - 1, 0, 1, h, padding + w, 0, padding, h)
  }
  return layer
}

// Same swing as paint() in 2027v4.
// Pixel Snow keeps only the glow: the shadow under the lamp is left out.
function paintLamp(ctx, [cool, warm], center, lampTop, shadowTop, scale, seconds) {
  const start = Math.min(1, seconds / 1.25)
  const amplitude = .44 * start * start * (3 - 2 * start)
  const angle = amplitude * Math.sin(2 * Math.PI * seconds / swingPeriod)
  const offset = 90 * Math.sin(angle)
  const rise = 90 * (1 - Math.cos(angle))
  const shear = -offset / (50 + rise)
  ctx.save()
  ctx.translate(center, lampTop)
  ctx.scale(scale, scale)
  ctx.drawImage(cool, -471 + offset * 2.4, -541 - rise)
  ctx.drawImage(warm, -346 + offset * .85, -336 - rise)
  ctx.restore()
  return shear
}

function fraction(value) {
  return value - Math.floor(value)
}

// Fixed samples let a grain keep its depth and trajectory from contact into the idle scene.
const dust = Array.from({ length: 350 }, (_, i) => {
  const seed = i + 1
  const depth = fraction(Math.sin(seed * 78.233) * 43758.5453)
  const angle = seed * 2.399963
  return {
    dx: Math.cos(angle), dy: Math.sin(angle),
    column: fraction(seed * .618034), row: fraction(seed * .754878),
    phase: angle, depth, rate: .45 + depth * 1.15,
    radius: .38 + depth ** 3 * .85,
    atContact: i % 17 === 0,
    color: i % 3 === 0 ? '#b9dbd8' : '#e8d0b8',
  }
})

const dustWaveSeconds = 1
const ambientLight = .4

function createDustWake() {
  return dust.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, driftX: 0, driftY: 0, airSpeed: 0 }))
}

function paintDust(ctx, width, height, box, originY, portraitY, age, shear, wake, travel, dt, settled, scrollSpeed, fastTail, coastScale) {
  const center = width / 2
  const halfWidth = (box.right - box.left) / 2
  const reach = Math.hypot(center, Math.max(originY, height - originY))
  ctx.save()
  const step = Math.min(dt, .05)
  const damping = Math.exp(-2.8 * step)
  const gust = Math.min(1, Math.abs(scrollSpeed) / 1400)
  const pickup = 1 - Math.exp(-32 * step)
  const coastStep = step / coastScale
  const coast = 1 - Math.exp(-7 * coastStep)
  const gentleCoast = 1 - Math.exp(-(3.8 - fastTail) * coastStep)
  for (const [i, grain] of dust.entries()) {
    // Most motes already lie on the plane. A few sit at the portrait rim at contact.
    const edge = halfWidth / Math.max(Math.abs(grain.dx), Math.abs(grain.dy) * .87)
    const surfaceX = grain.atContact ? grain.dx * edge : (grain.column - .5) * width
    const surfaceY = grain.atContact ? grain.dy * edge : grain.row * height - originY
    const distance = Math.hypot(surfaceX, surfaceY)
    const delay = grain.atContact ? 0 : dustWaveSeconds * Math.max(0, distance - halfWidth) / (reach - halfWidth)
    const localAge = age - delay
    if (localAge < 0) continue
    const lift = 1 - Math.exp(-localAge * 12)
    const impulse = lift * Math.exp(-localAge * 2) * (12 + grain.depth * 27)
    const air = age * grain.rate
    let x = center + surfaceX
    let y = originY + surfaceY
    x += surfaceX / Math.max(1, distance) * impulse
    y += surfaceY / Math.max(1, distance) * impulse - impulse * .24
    x += lift * (8 * Math.sin(air * .47 + grain.phase) + 4 * Math.sin(air * .83 + grain.row))
    y += lift * (11 * Math.sin(air * .35 + grain.phase) + 4 * Math.cos(air * .71 + grain.phase))
    // Two counter-rotating eddies trail the portrait. Only its actual travel stirs them.
    const motion = wake[i]
    if (travel > 0) {
      const across = x + motion.x - center
      const side = Math.sign(across) || 1
      const rx = across - side * (halfWidth + 18)
      const ry = y + motion.y - portraitY - 18
      const influence = Math.exp(-rx * rx / 4800 - ry * ry / 3200)
      motion.vx += side * (33 - ry) * influence * travel * .075
      motion.vy += side * rx * influence * travel * .075
    }
    // A broad air current entrains each mote a little; a moving front would bunch them up.
    const current = scrollSpeed * (1 + .22 * gust) * (.025 + .13 * grain.depth)
    const accelerating = Math.abs(current) > Math.abs(motion.airSpeed) || current * motion.airSpeed < 0
    const fade = Math.min(1, Math.abs(motion.airSpeed) / 42)
    const braking = gentleCoast + (coast - gentleCoast) * fade
    motion.airSpeed += (current - motion.airSpeed) * (accelerating ? pickup : braking)
    const carry = motion.airSpeed * step
    motion.driftY += carry
    motion.driftX += carry * (.23 * Math.sin(grain.phase + air * .43) + .09 * Math.sin(y / 73))
    motion.vx = (motion.vx - motion.x * 4 * step) * damping
    motion.vy = (motion.vy - motion.y * 4 * step) * damping
    motion.x += motion.vx * step
    motion.y += motion.vy * step
    x += motion.x + motion.driftX
    y += motion.y + motion.driftY
    // Replenish the air beyond the canvas instead of pulling motes back to their origins.
    const margin = 32
    if (y < -margin || y > height + margin) {
      const wrapped = fraction((y + margin) / (height + 2 * margin)) * (height + 2 * margin) - margin
      motion.driftY += wrapped - y
      y = wrapped
    }
    if (x < -margin || x > width + margin) {
      const wrapped = fraction((x + margin) / (width + 2 * margin)) * (width + 2 * margin) - margin
      motion.driftX += wrapped - x
      x = wrapped
    }
    // Pixel Snow has no shadow under the lamp, so every grain is in the light, and the
    // rest of the page keeps an ambient light so the dust stays visible everywhere.
    const shade = 1
    const light = (.14 + .86 * shade) * Math.max(ambientLight, Math.exp(-Math.max(0, y - box.top) / 260))
    const glint = (.5 + .5 * Math.sin(air * 1.4 + grain.phase)) ** 5
    // Motes turned by the passing portrait briefly catch the light, even in its wake.
    const stirred = Math.min(1, (Math.abs(motion.vx) + Math.abs(motion.vy)) / 110)
    // Settled grains remain suspended and become visible again as the lamp passes.
    const visibility = i % 7 === 0 ? 1 - settled * (1 - shade) : 1
    const scatteredLight = settled * shade * Math.exp(-Math.max(0, y - box.top) / 380)
    ctx.globalAlpha = visibility * Math.min(1, stirred * (.27 + .34 * grain.depth) + .42 * Math.exp(-localAge * 2) + light * (.23 + .66 * glint) + scatteredLight * (.38 + .18 * grain.depth))
    ctx.fillStyle = grain.color
    ctx.beginPath()
    ctx.arc(x, y, grain.radius, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

async function startAtmosphere() {
  const canvas = document.querySelector('.atmosphere')
  const dustCanvas = document.querySelector('.dust')
  const ctx = canvas.getContext('2d')
  const dustCtx = dustCanvas.getContext('2d')
  if (!ctx || !dustCtx) return

  const layers = await Promise.all([
    loadLayer(new URL('cool-glow.svg', art)),
    loadLayer(new URL('warm-glow.svg', art)),
  ])

  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const crystal = document.querySelector('.hero-crystal')
  const wake = createDustWake()
  let width, height, dustWidth, dustHeight, lampTop, shadowTop, scale, frame, last
  let crystalHeight, lampPainted
  let lampVisible = true
  let shear = 0
  let lampTime = 0
  // The page opens on the settled scene, as 2027v4 does without its entrance.
  let dustAge = 5

  // Scroll gestures stir the air, as in PortraitLight.jsx.
  let previousScroll = Math.max(0, window.scrollY)
  let scrollVelocity = 0
  let lastScrollTime = -Infinity
  let lastFastSwipe = -Infinity
  function sampleScroll() {
    const scroll = Math.max(0, window.scrollY)
    const delta = previousScroll - scroll
    if (!delta) return
    const now = performance.now()
    const elapsed = Math.max(8, Math.min(75, now - lastScrollTime))
    const speed = Math.min(3000, Math.abs(delta) * 1000 / elapsed)
    if (now - lastScrollTime > 250 || delta * scrollVelocity < 0) lastFastSwipe = -Infinity
    if (speed >= 1000) lastFastSwipe = now
    scrollVelocity = Math.sign(delta) * speed
    lastScrollTime = now
    previousScroll = scroll
    if (last === undefined && !reduced.matches) sync()
  }

  function paint(now) {
    const dt = last === undefined ? 0 : (now - last) / 1000
    // Slow ambient drift needs fewer repaints; scroll gestures use every frame.
    if (!reduced.matches && last !== undefined && now - lastScrollTime > 650 && dt < 1 / 30 - .002) {
      frame = requestAnimationFrame(paint)
      return
    }
    last = now
    lampTime += dt
    dustAge += dt
    // Scrolling moves the lamp canvas with the page and does not change its picture, so
    // the lamp keeps to 30 frames a second and stops once it has scrolled out of view.
    // Only the dust, which reacts to the scroll, repaints on every frame of a gesture.
    if (lampVisible && (lampPainted === undefined || now - lampPainted >= 1000 / 30 - 2 || reduced.matches)) {
      lampPainted = now
      ctx.clearRect(0, 0, width, height)
      shear = paintLamp(ctx, layers, width / 2, lampTop, shadowTop, scale, reduced.matches ? 0 : lampTime)
    }
    if (!reduced.matches) {
      const fastTail = 1 - ease((now - lastFastSwipe - 1350) / 2550)
      const coastScale = now - lastFastSwipe < 5000 ? 3 : 1
      const scrollSpeed = scrollVelocity * Math.exp(-Math.max(0, now - lastScrollTime) / (90 * coastScale))
      // The dust layer is fixed, so the lamp and the shadow move up within it.
      const scroll = Math.max(0, window.scrollY)
      const w = dustWidth / scale
      const h = dustHeight / scale
      const half = 34 / 2
      const box = { left: w / 2 - half, right: w / 2 + half, top: (lampTop - scroll) / scale }
      const portraitY = (shadowTop - scroll + crystalHeight / 2) / scale
      dustCtx.clearRect(0, 0, dustWidth, dustHeight)
      dustCtx.save()
      dustCtx.scale(scale, scale)
      paintDust(dustCtx, w, h, box, h / 2, portraitY, dustAge, shear, wake, 0, dt, 1,
        scrollSpeed / scale, fastTail, coastScale)
      dustCtx.restore()
      frame = requestAnimationFrame(paint)
    }
  }

  function sync() {
    cancelAnimationFrame(frame)
    last = undefined
    if (document.hidden) return
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (!width || !height) return
    const pixels = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(4000000 / (width * height)))
    const w = Math.round(width * pixels)
    const h = Math.round(height * pixels)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    ctx.setTransform(w / width, 0, 0, h / height, 0, 0)
    dustWidth = dustCanvas.clientWidth
    dustHeight = dustCanvas.clientHeight
    const dustPixels = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(4000000 / (dustWidth * dustHeight)))
    const dw = Math.round(dustWidth * dustPixels)
    const dh = Math.round(dustHeight * dustPixels)
    if (dustCanvas.width !== dw || dustCanvas.height !== dh) {
      dustCanvas.width = dw
      dustCanvas.height = dh
    }
    dustCtx.setTransform(dw / dustWidth, 0, 0, dh / dustHeight, 0, 0)
    lampTop = 0
    crystalHeight = crystal.offsetHeight
    lampPainted = undefined
    // The shadow starts at the top edge, as the trapezoid in Figma does.
    shadowTop = 0
    scale = crystal.offsetWidth / 34.666
    paint(performance.now())
  }

  new IntersectionObserver(([entry]) => {
    lampVisible = entry.isIntersecting
  }).observe(canvas)
  const resize = new ResizeObserver(sync)
  resize.observe(canvas)
  resize.observe(dustCanvas)
  window.addEventListener('scroll', sampleScroll, { passive: true })
  reduced.addEventListener('change', sync)
  document.addEventListener('visibilitychange', sync)
  sync()
}

function ease(t) {
  const p = Math.min(1, Math.max(0, t))
  return p * p * (3 - 2 * p)
}

startAtmosphere().catch(error => console.error('Pixel Snow background:', error))
