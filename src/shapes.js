import * as THREE from 'three'

const PI = Math.PI
export const fmt = (n) => (Math.round(n * 100) / 100).toLocaleString('id-ID')

export const SHAPES = {
  kubus: {
    name: 'Kubus', color: 0x00c2ff,
    facts: '6 sisi · 12 rusuk · 8 titik sudut',
    params: [{ key: 's', label: 'Sisi (s)', value: 5 }],
    formulas: [
      { label: 'Volume', rumus: 'V = s³', unit: 'cm³', calc: (p) => p.s ** 3 },
      { label: 'Luas permukaan', rumus: 'L = 6 × s²', unit: 'cm²', calc: (p) => 6 * p.s ** 2 },
    ],
    geometry: (p) => new THREE.BoxGeometry(p.s, p.s, p.s),
  },
  balok: {
    name: 'Balok', color: 0xff7a59,
    facts: '6 sisi · 12 rusuk · 8 titik sudut',
    params: [
      { key: 'p', label: 'Panjang (p)', value: 8 },
      { key: 'l', label: 'Lebar (l)', value: 4 },
      { key: 't', label: 'Tinggi (t)', value: 3 },
    ],
    formulas: [
      { label: 'Volume', rumus: 'V = p × l × t', unit: 'cm³', calc: (p) => p.p * p.l * p.t },
      { label: 'Luas permukaan', rumus: 'L = 2(pl + pt + lt)', unit: 'cm²',
        calc: (p) => 2 * (p.p * p.l + p.p * p.t + p.l * p.t) },
    ],
    geometry: (p) => new THREE.BoxGeometry(p.p, p.t, p.l),
  },
  tabung: {
    name: 'Tabung', color: 0x7ed957,
    facts: '3 sisi · 2 rusuk · 0 titik sudut',
    params: [
      { key: 'r', label: 'Jari-jari (r)', value: 3 },
      { key: 't', label: 'Tinggi (t)', value: 7 },
    ],
    formulas: [
      { label: 'Volume', rumus: 'V = π × r² × t', unit: 'cm³', calc: (p) => PI * p.r ** 2 * p.t },
      { label: 'Luas permukaan', rumus: 'L = 2πr(r + t)', unit: 'cm²', calc: (p) => 2 * PI * p.r * (p.r + p.t) },
    ],
    geometry: (p) => new THREE.CylinderGeometry(p.r, p.r, p.t, 48),
  },
  kerucut: {
    name: 'Kerucut', color: 0xffc83d,
    facts: '2 sisi · 1 rusuk · 1 titik sudut',
    params: [
      { key: 'r', label: 'Jari-jari (r)', value: 3 },
      { key: 't', label: 'Tinggi (t)', value: 6 },
    ],
    formulas: [
      { label: 'Volume', rumus: 'V = ⅓ × π × r² × t', unit: 'cm³', calc: (p) => (PI * p.r ** 2 * p.t) / 3 },
      { label: 'Luas permukaan', rumus: 'L = πr(r + s), s = √(r²+t²)', unit: 'cm²',
        calc: (p) => PI * p.r * (p.r + Math.hypot(p.r, p.t)) },
    ],
    geometry: (p) => new THREE.ConeGeometry(p.r, p.t, 48),
  },
  bola: {
    name: 'Bola', color: 0xb16cff,
    facts: '1 sisi · 0 rusuk · 0 titik sudut',
    params: [{ key: 'r', label: 'Jari-jari (r)', value: 4 }],
    formulas: [
      { label: 'Volume', rumus: 'V = 4/3 × π × r³', unit: 'cm³', calc: (p) => (4 / 3) * PI * p.r ** 3 },
      { label: 'Luas permukaan', rumus: 'L = 4 × π × r²', unit: 'cm²', calc: (p) => 4 * PI * p.r ** 2 },
    ],
    geometry: (p) => new THREE.SphereGeometry(p.r, 48, 32),
  },
  limas: {
    name: 'Limas Segiempat', color: 0xff5c8a,
    facts: '5 sisi · 8 rusuk · 5 titik sudut',
    params: [
      { key: 's', label: 'Sisi alas (s)', value: 5 },
      { key: 't', label: 'Tinggi (t)', value: 6 },
    ],
    formulas: [
      { label: 'Volume', rumus: 'V = ⅓ × s² × t', unit: 'cm³', calc: (p) => (p.s ** 2 * p.t) / 3 },
      { label: 'Luas permukaan', rumus: 'L = s² + 4 × ½ × s × ts', unit: 'cm²',
        calc: (p) => p.s ** 2 + 2 * p.s * Math.hypot(p.s / 2, p.t) },
    ],
    geometry: (p) => {
      const g = new THREE.ConeGeometry(p.s / Math.SQRT2, p.t, 4)
      g.rotateY(PI / 4)
      return g
    },
  },
  prisma: {
    name: 'Prisma Segitiga', color: 0x3dd6c6,
    facts: '5 sisi · 9 rusuk · 6 titik sudut',
    params: [
      { key: 'a', label: 'Sisi alas (a)', value: 5 },
      { key: 't', label: 'Tinggi (t)', value: 7 },
    ],
    formulas: [
      { label: 'Volume', rumus: 'V = L.alas × t', unit: 'cm³', calc: (p) => (Math.sqrt(3) / 4) * p.a ** 2 * p.t },
      { label: 'Luas permukaan', rumus: 'L = 2 × L.alas + 3 × a × t', unit: 'cm²',
        calc: (p) => (Math.sqrt(3) / 2) * p.a ** 2 + 3 * p.a * p.t },
    ],
    geometry: (p) => {
      const r = p.a / Math.sqrt(3)
      return new THREE.CylinderGeometry(r, r, p.t, 3)
    },
  },
}

// Skala tetap per bangun ruang: ukuran default = 0.4 (lebar marker = 1)
const refCache = {}
function refSize(type) {
  if (!refCache[type]) {
    const def = SHAPES[type]
    const defaults = Object.fromEntries(def.params.map((p) => [p.key, p.value]))
    const g = def.geometry(defaults)
    g.computeBoundingBox()
    const s = new THREE.Vector3()
    g.boundingBox.getSize(s)
    refCache[type] = Math.max(s.x, s.y, s.z)
    g.dispose()
  }
  return refCache[type]
}

export function buildShape(type, values) {
  const def = SHAPES[type]
  const geo = def.geometry(values)
  const k = 0.4 / refSize(type)
  geo.computeBoundingBox()
  geo.translate(0, -geo.boundingBox.min.y, 0)
  geo.scale(k, k, k)

  const group = new THREE.Group()
  group.add(new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ color: def.color, roughness: 0.45, metalness: 0.1 })
  ))
  group.add(new THREE.LineSegments(
    new THREE.EdgesGeometry(geo, 20),
    new THREE.LineBasicMaterial({ color: 0xffffff })
  ))
  return group
}

export function disposeShape(group) {
  group.traverse((o) => {
    o.geometry?.dispose()
    o.material?.dispose()
  })
}