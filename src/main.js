import * as THREE from 'three'
import { MindARThree } from 'mind-ar/dist/mindar-image-three.prod.js'
import { SHAPES, buildShape, disposeShape, fmt } from './shapes.js'
import './style.css'

// ---------- Konfigurasi ----------
const BASE =
  'https://cdn.jsdelivr.net/gh/hiukim/mind-ar-js@1.2.5/examples/image-tracking/assets/card-example/'
const TARGET = '/targets.mind'
const MARKER_IMG = '/marker.png'

const DESC = {
  kubus: '6 sisi persegi sama besar',
  balok: '6 sisi persegi panjang',
  tabung: '2 alas lingkaran',
  kerucut: '1 alas & puncak',
  bola: '1 sisi lengkung',
  limas: 'Alas segiempat',
  prisma: '2 alas segitiga',
}

const AR_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/>
  <rect x="9" y="9" width="6" height="6" rx="1"/></svg>`

const $ = (id) => document.getElementById(id)
const show = (el) => el.classList.remove('off')
const hide = (el) => el.classList.add('off')
const panel = $('panel')
const controls = $('controls')
const hint = $('hint')

// ---------- State ----------
const values = {}
for (const [k, d] of Object.entries(SHAPES)) {
  values[k] = Object.fromEntries(d.params.map((p) => [p.key, p.value]))
}
let type = 'kubus'
let current = null   // model 3D yang tampil
let ctx = null       // { holder, bound } milik sesi AR yang aktif
let session = null
let found = false
let busy = false
let scale = 1        // slider ukuran; ukuran sebenarnya = values × scale

const r2 = (n) => Math.round(n * 100) / 100
const real = () =>
  Object.fromEntries(Object.entries(values[type]).map(([k, v]) => [k, v * scale]))

function syncInputs() {
  document.querySelectorAll('#inputs input').forEach((el) => {
    el.value = r2(values[type][el.dataset.key] * scale)
  })
}

// ---------- Ikon katalog (dirender dari model 3D yang sama) ----------
function makeThumbs() {
  const size = 240
  const r = new THREE.WebGLRenderer({ alpha: true, antialias: true })
  r.setSize(size, size)
  r.setClearColor(0x000000, 0)
  const sc = new THREE.Scene()
  sc.add(new THREE.HemisphereLight(0xffffff, 0x445566, 2))
  const dl = new THREE.DirectionalLight(0xffffff, 1.6)
  dl.position.set(1, 2, 3)
  sc.add(dl)
  const cam = new THREE.PerspectiveCamera(35, 1, 0.1, 10)
  cam.position.set(0.75, 0.65, 0.95)
  cam.lookAt(0, 0.18, 0)

  const out = {}
  for (const k of Object.keys(SHAPES)) {
    const m = buildShape(k, values[k])
    m.rotation.y = -0.5
    sc.add(m)
    r.render(sc, cam)
    out[k] = r.domElement.toDataURL('image/png')
    sc.remove(m)
    disposeShape(m)
  }
  r.dispose()
  r.forceContextLoss()
  return out
}

// ---------- Render UI ----------
function renderChips() {
  $('chips').innerHTML = Object.entries(SHAPES)
    .map(([k, d]) => `<button class="chip ${k === type ? 'active' : ''}" data-k="${k}">${d.name}</button>`)
    .join('')
}

function renderInputs() {
  $('inputs').innerHTML = SHAPES[type].params
    .map((p) => `<label>${p.label} (cm)
      <input type="number" inputmode="decimal" min="0.1" max="${p.value * 3}" step="0.5"
             data-key="${p.key}" value="${r2(values[type][p.key] * scale)}"></label>`)
    .join('')
}

function renderInfo() {
  const d = SHAPES[type]
  const v = real()
  $('p-dot').style.background = '#' + d.color.toString(16).padStart(6, '0')
  $('p-name').textContent = d.name
  $('p-facts').textContent = d.facts
  $('p-formulas').innerHTML = d.formulas
    .map((f) => `<div class="f">
      <span class="f-label">${f.label}</span>
      <b class="f-val">${fmt(f.calc(v))} ${f.unit}</b>
      <code>${f.rumus}</code></div>`)
    .join('')
}

function buildCatalog(thumbs) {
  const keys = Object.keys(SHAPES)
  const card = (k, tone, featured) => `
    <button class="item ${featured ? 'featured' : ''}" data-k="${k}">
      <div class="thumb ${tone}"><img src="${thumbs[k]}" alt=""></div>
      <div class="meta"><b>${SHAPES[k].name}</b><small>${DESC[k]}</small></div>
      <span class="go">${featured ? AR_ICON : '→'}</span>
    </button>`

  $('catalog').innerHTML =
    card(keys[0], 't1', true) +
    keys.slice(1).map((k, i) => card(k, 't' + (i % 2))).join('')
}

function rebuild() {
  if (!ctx) return
  const spin = current ? current.rotation.y : 0
  if (current) {
    ctx.holder.remove(current)
    disposeShape(current)
  }
  current = buildShape(type, values[type])
  current.rotation.y = spin
  ctx.holder.add(current)

  // ukuran model, dipakai untuk menempatkan panel info
  const geo = current.children[0].geometry
  if (!geo.boundingBox) geo.computeBoundingBox()
  const b = geo.boundingBox
  const reach = Math.max(
    Math.abs(b.min.x), Math.abs(b.max.x),
    Math.abs(b.min.z), Math.abs(b.max.z)
  ) * Math.SQRT2
  const halfH = (b.max.y - b.min.y) / 2
  ctx.bound = { cy: (b.min.y + b.max.y) / 2, r: Math.hypot(reach, halfH) }
}

// ---------- Event UI (dipasang sekali) ----------
$('chips').addEventListener('click', (e) => {
  const k = e.target.dataset.k
  if (!k) return
  type = k
  renderChips(); renderInputs(); renderInfo(); rebuild()
})

$('inputs').addEventListener('input', (e) => {
  const key = e.target.dataset.key
  const n = parseFloat(e.target.value)
  const p = SHAPES[type].params.find((x) => x.key === key)
  if (!p || !(n > 0) || n > p.value * 3) return
  values[type][key] = n / scale
  renderInfo(); rebuild()
})

$('scale').addEventListener('input', (e) => {
  scale = parseFloat(e.target.value)
  ctx?.holder.scale.setScalar(scale)
  $('scale-val').textContent = scale.toFixed(2) + '×'
  syncInputs()
  renderInfo()
})

$('catalog').addEventListener('click', (e) => {
  const item = e.target.closest('.item')
  if (item) openAR(item.dataset.k)
})

$('back').addEventListener('click', closeAR)
$('sheet-toggle').addEventListener('click', () => controls.classList.toggle('collapsed'))

// ---------- Sesi AR ----------
async function createSession() {
  const mindarThree = new MindARThree({
    container: $('ar-container'),
    imageTargetSrc: TARGET,
    filterMinCF: 0.0001,   // lebih kecil = lebih stabil (tapi sedikit delay)
    filterBeta: 1000,
    missTolerance: 20,     // bertahan lebih lama sebelum dianggap hilang
    warmupTolerance: 5,
  })
  const { renderer, scene, camera } = mindarThree

  scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 2))
  const dir = new THREE.DirectionalLight(0xffffff, 1.5)
  dir.position.set(1, 2, 3)
  scene.add(dir)

  const anchor = mindarThree.addAnchor(0)
  const holder = new THREE.Group()
  holder.rotation.x = Math.PI / 2
  anchor.group.add(holder)
  ctx = { holder }

  let placed = false

  anchor.onTargetFound = () => {
    found = true
    placed = false
    panel.classList.remove('hidden')
    hint.classList.add('hidden')
  }
  anchor.onTargetLost = () => {
    found = false
    panel.classList.add('hidden')
    hint.classList.remove('hidden')
  }

  const c = new THREE.Vector3()
  const e = new THREE.Vector3()
  const right = new THREE.Vector3()
  const scl = new THREE.Vector3()
  const pos = { x: 0, y: 0 }
  const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi)

  function updatePanel() {
    if (!ctx?.bound) return
    const { cy, r } = ctx.bound
    const w = window.innerWidth
    const h = window.innerHeight
    const pw = panel.offsetWidth
    const ph = panel.offsetHeight
    const top = 70
    const bottom = h - controls.offsetHeight - 12
    const gap = 12

    // pusat dan radius model di layar
    c.set(0, cy, 0)
    holder.localToWorld(c)
    right.setFromMatrixColumn(camera.matrixWorld, 0)
    const worldR = r * scl.setFromMatrixScale(holder.matrixWorld).x
    e.copy(c).addScaledVector(right, worldR)
    c.project(camera)
    e.project(camera)
    const cx = (c.x * 0.5 + 0.5) * w
    const cyp = (-c.y * 0.5 + 0.5) * h
    const R = Math.abs((e.x - c.x) * 0.5 * w)

    // kandidat posisi: kanan, kiri, atas, bawah
    const midY = cyp - ph / 2
    const midX = cx - pw / 2
    const candidates = [
      [cx + R + gap, midY],
      [cx - R - gap - pw, midY],
      [midX, cyp - R - gap - ph],
      [midX, cyp + R + gap],
    ]
    const overflow = ([x, y]) =>
      Math.max(0, 8 - x) + Math.max(0, x + pw - (w - 8)) +
      Math.max(0, top - y) + Math.max(0, y + ph - bottom)
    const best = candidates.reduce((a, b) => (overflow(b) < overflow(a) ? b : a))

    const x = clamp(best[0], 8, w - pw - 8)
    const y = clamp(best[1], top, Math.max(top, bottom - ph))

    if (!placed) {
      pos.x = x
      pos.y = y
      placed = true
    } else {
      pos.x += (x - pos.x) * 0.25
      pos.y += (y - pos.y) * 0.25
    }
    panel.style.transform = `translate(${pos.x}px, ${pos.y}px)`
  }

  rebuild()
  try {
    const res = await fetch(TARGET)
    const ct = res.headers.get('content-type') || ''
    if (!res.ok || ct.includes('text/html')) {
      throw new Error('File marker (targets.mind) tidak ditemukan di folder public')
    }
    await mindarThree.start()
  } catch (err) {
    try { mindarThree.stop() } catch {}
    if (current) { disposeShape(current); current = null }
    ctx = null
    $('ar-container').innerHTML = ''
    throw err
  }
  renderer.setAnimationLoop(() => {
    if (current) current.rotation.y += 0.01
    renderer.render(scene, camera)
    if (found) updatePanel()
  })

  return {
    stop() {
      renderer.setAnimationLoop(null)
      if (current) {
        holder.remove(current)
        disposeShape(current)
        current = null
      }
      ctx = null
      found = false
      panel.classList.add('hidden')
      hint.classList.remove('hidden')
      mindarThree.stop()
      renderer.dispose()
      $('ar-container').innerHTML = ''
    },
  }
}

async function openAR(k) {
  if (busy || session) return
  busy = true
  type = k
  scale = 1
  $('scale').value = 1
  $('scale-val').textContent = '1.00×'
  renderChips(); renderInputs(); renderInfo()
  controls.classList.remove('collapsed')
  hide($('menu'))
  show($('ar'))
  try {
    session = await createSession()
  } catch (err) {
    console.error(err)
    alert('Gagal membuka AR: ' + (err.message || err))
    hide($('ar'))
    show($('menu'))
  }
  busy = false
}

function closeAR() {
  if (!session) return
  session.stop()
  session = null
  hide($('ar'))
  show($('menu'))
}

// ---------- Mulai: splash lalu menu ----------
$('marker-img').src = MARKER_IMG
$('marker-dl').href = MARKER_IMG
$('marker-modal-img').src = MARKER_IMG
$('marker-view').addEventListener('click', () => show($('marker-modal')))
$('marker-modal').addEventListener('click', () => hide($('marker-modal')))
buildCatalog(makeThumbs())
renderChips(); renderInputs(); renderInfo()
setTimeout(() => {
  show($('menu'))
  $('splash').classList.add('fade')
  setTimeout(() => hide($('splash')), 400)
}, 1800)