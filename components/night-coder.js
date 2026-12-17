import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/router"
import { Box, VisuallyHidden, useColorMode } from "@chakra-ui/react"
import * as THREE from "three"
import { useT, cvHref } from "../libs/i18n"

// The figure on the home page, built in code (no model file): a developer at a
// desk at night. The objects on the desk light up under the cursor and open a
// page: laptop -> works, mug -> projects, books -> posts, papers -> CV,
// lamp -> light or dark theme, game console -> the game, the photo frame
// floating behind him -> travels.

const HIGHLIGHT = new THREE.Color(0xffd400)

function material(color, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.75,
    flatShading: true,
    ...extra
  })
}

// A box with its centre at (x, y, z). Every box gets its own material so one
// object can light up without the others.
function box(parent, w, h, d, x, y, z, color, extra) {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    color && color.isMaterial ? color : material(color, extra)
  )
  m.position.set(x, y, z)
  parent.add(m)
  return m
}

function group(parent, x = 0, y = 0, z = 0) {
  const g = new THREE.Group()
  g.position.set(x, y, z)
  parent.add(g)
  return g
}

// Canvas texture repainted by draw(ctx, t, w, h).
function canvasTexture(w, h, draw) {
  const c = document.createElement("canvas")
  c.width = w
  c.height = h
  const ctx = c.getContext("2d")
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.magFilter = THREE.NearestFilter
  return {
    tex,
    update(t) {
      draw(ctx, t, w, h)
      tex.needsUpdate = true
    }
  }
}

const lerp = (a, b, k) => a + (b - a) * k

function buildScene(root) {
  const g = group(root, 0, -0.95, 0)
  const parts = {}

  // chair
  const chair = 0x2b2f3a
  box(g, 0.62, 0.08, 0.6, 0, 0.5, -0.38, chair)
  box(g, 0.62, 0.75, 0.08, 0, 0.92, -0.7, chair)
  box(g, 0.06, 0.46, 0.06, 0, 0.25, -0.38, 0x555b66)
  box(g, 0.7, 0.05, 0.07, 0, 0.03, -0.38, 0x555b66)
  box(g, 0.07, 0.05, 0.7, 0, 0.03, -0.38, 0x555b66)

  // desk
  box(g, 1.9, 0.07, 0.85, 0, 0.78, 0.25, 0xc99a6b)
  for (const [x, z] of [
    [-0.88, -0.12],
    [0.88, -0.12],
    [-0.88, 0.62],
    [0.88, 0.62]
  ])
    box(g, 0.06, 0.76, 0.06, x, 0.38, z, 0x6b4f3a)

  // body, seated
  const hoodie = 0x34466e
  const pants = 0x22262e
  const skin = 0xf0c4a0
  const hair = 0x2e2019
  box(g, 0.5, 0.2, 0.45, 0, 0.63, -0.33, pants)
  for (const x of [-0.13, 0.13]) {
    box(g, 0.2, 0.18, 0.46, x, 0.63, -0.06, pants)
    box(g, 0.18, 0.5, 0.18, x, 0.36, 0.13, pants)
    box(g, 0.2, 0.1, 0.3, x, 0.06, 0.19, 0xeeeeee)
  }
  const torso = group(g, 0, 0.72, -0.35)
  box(torso, 0.56, 0.6, 0.32, 0, 0.3, 0, hoodie)
  box(torso, 0.3, 0.12, 0.1, 0, 0.12, 0.17, 0x2b3a5c)
  box(torso, 0.46, 0.1, 0.12, 0, 0.62, -0.12, 0x2b3a5c)
  parts.torso = torso

  // head
  const head = group(torso, 0, 0.62, 0.02)
  box(head, 0.56, 0.52, 0.52, 0, 0.28, 0, skin)
  // hair: a thin layer that hugs the head, parted in the middle, wavy ends
  // around the jaw and the neck
  box(head, 0.62, 0.14, 0.6, 0, 0.6, -0.01, hair)
  box(head, 0.2, 0.05, 0.22, -0.16, 0.69, 0.02, hair)
  box(head, 0.18, 0.05, 0.2, 0.15, 0.69, -0.12, hair)
  box(head, 0.25, 0.1, 0.06, -0.15, 0.5, 0.27, hair)
  box(head, 0.23, 0.08, 0.06, 0.16, 0.51, 0.27, hair)
  box(head, 0.62, 0.62, 0.06, 0, 0.3, -0.29, hair)
  for (const x of [-1, 1]) {
    box(head, 0.06, 0.16, 0.06, x * 0.26, 0.44, 0.27, hair)
    box(head, 0.06, 0.5, 0.46, x * 0.31, 0.35, -0.05, hair)
    box(head, 0.06, 0.12, 0.12, x * 0.31, 0.06, -0.2, hair)
    box(head, 0.06, 0.08, 0.1, x * 0.32, 0.06, 0.11, hair)
  }
  for (const [x, y] of [
    [-0.22, -0.04],
    [0, -0.02],
    [0.22, -0.05]
  ])
    box(head, 0.18, 0.07, 0.06, x, y, -0.29, hair)
  // glasses: thin round-ish frames around the eyes
  const rim = 0x14141a
  for (const x of [-0.12, 0.12]) {
    box(head, 0.17, 0.018, 0.012, x, 0.345, 0.272, rim)
    box(head, 0.17, 0.018, 0.012, x, 0.195, 0.272, rim)
    box(head, 0.018, 0.15, 0.012, x - 0.085, 0.27, 0.272, rim)
    box(head, 0.018, 0.15, 0.012, x + 0.085, 0.27, 0.272, rim)
  }
  box(head, 0.07, 0.018, 0.012, 0, 0.3, 0.272, rim)
  parts.eyes = [-0.12, 0.12].map(x =>
    box(head, 0.08, 0.11, 0.02, x, 0.27, 0.265, 0x1b1b24)
  )
  for (const x of [-0.17, 0.17])
    box(head, 0.08, 0.04, 0.02, x, 0.18, 0.262, 0xf59a8a)
  box(head, 0.08, 0.025, 0.02, 0, 0.13, 0.262, 0xa8614f)
  // headset: one solid piece, band over the hair, arms down to the cups
  const set = 0x2a2a33
  box(head, 0.78, 0.07, 0.12, 0, 0.75, 0, set)
  const ring = material(0x5ee7ff, {
    emissive: 0x5ee7ff,
    emissiveIntensity: 1.2
  })
  for (const x of [-1, 1]) {
    box(head, 0.06, 0.4, 0.1, x * 0.37, 0.56, 0, set)
    box(head, 0.1, 0.24, 0.22, x * 0.38, 0.32, 0, set)
    box(head, 0.02, 0.12, 0.12, x * 0.44, 0.32, 0, ring)
  }
  parts.head = head
  parts.ring = ring

  // arms reaching the keyboard
  parts.arms = [-1, 1].map(side => {
    const sh = group(torso, side * 0.34, 0.5, 0)
    box(sh, 0.16, 0.42, 0.16, 0, -0.2, 0, hoodie)
    sh.rotation.x = -0.6
    sh.rotation.z = side * 0.08
    const el = group(sh, 0, -0.4, 0)
    box(el, 0.15, 0.36, 0.15, 0, -0.17, 0, hoodie)
    box(el, 0.13, 0.12, 0.13, 0, -0.39, 0, skin)
    el.rotation.x = -0.78
    return el
  })

  // laptop: screen toward him, glowing logo toward the visitor
  const laptop = group(g)
  box(laptop, 0.56, 0.03, 0.38, 0, 0.83, 0.13, 0x9aa1ad)
  box(laptop, 0.46, 0.01, 0.2, 0, 0.85, 0.1, 0x3a3f48)
  const lid = group(laptop, 0, 0.845, 0.31)
  lid.rotation.x = -0.28
  box(lid, 0.56, 0.38, 0.025, 0, 0.19, 0, 0x9aa1ad)
  const code = canvasTexture(128, 88, (c, t, w, h) => {
    c.fillStyle = "#0d1424"
    c.fillRect(0, 0, w, h)
    const cols = ["#5ee7ff", "#ff79c6", "#a6e3a1", "#f9e2af", "#cdd6f4"]
    const off = (t * 18) % 8
    for (let i = 0; i < 13; i++) {
      const n = Math.floor(t * 2.2) + i
      c.fillStyle = cols[n % cols.length]
      c.fillRect(6 + (((n * 7) % 4) * 6), i * 8 - off + 4, 20 + ((n * 37) % 70), 4)
    }
  })
  const scr = new THREE.Mesh(
    new THREE.PlaneGeometry(0.5, 0.33),
    new THREE.MeshBasicMaterial({ map: code.tex })
  )
  scr.position.set(0, 0.19, -0.014)
  scr.rotation.y = Math.PI
  lid.add(scr)
  parts.logo = box(lid, 0.08, 0.08, 0.005, 0, 0.2, 0.014, 0xff79c6, {
    emissive: 0xff79c6,
    emissiveIntensity: 1.4
  })
  parts.code = code
  const glow = new THREE.PointLight(0x5ee7ff, 1.0, 1.1)
  glow.position.set(0, 1.15, -0.05)
  g.add(glow)
  parts.glow = glow

  // mug with steam
  const mug = group(g)
  box(mug, 0.17, 0.2, 0.17, 0.52, 0.915, 0.05, 0xd9704a)
  box(mug, 0.13, 0.01, 0.13, 0.52, 1.016, 0.05, 0x3b2418) // coffee
  box(mug, 0.045, 0.11, 0.07, 0.625, 0.92, 0.05, 0xd9704a)
  parts.steam = [0, 1, 2, 3].map(() =>
    box(
      g,
      0.04,
      0.04,
      0.04,
      0.52,
      0.95,
      0.05,
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.6
      })
    )
  )

  // desk lamp: on in dark mode, off in light mode
  const lamp = group(g)
  box(lamp, 0.16, 0.03, 0.16, -0.7, 0.83, 0.45, 0x2b2f3a)
  box(lamp, 0.03, 0.42, 0.03, -0.7, 1.04, 0.45, 0x2b2f3a)
  box(lamp, 0.2, 0.08, 0.14, -0.62, 1.26, 0.38, 0x2b2f3a)
  parts.bulb = box(lamp, 0.14, 0.02, 0.1, -0.62, 1.21, 0.38, 0xffd68a, {
    emissive: 0xffc566,
    emissiveIntensity: 1.5
  })
  const warm = new THREE.PointLight(0xffb85c, 1.6, 2.2)
  warm.position.set(-0.6, 1.15, 0.38)
  g.add(warm)
  parts.warm = warm

  // stack of books: the posts
  const books = group(g, -0.72, 0.815, 0.02)
  ;[0x7c5cff, 0x2f9e8f, 0xe0b04a].forEach((c, i) =>
    box(books, 0.26 - i * 0.03, 0.05, 0.18, 0.0, 0.025 + i * 0.05, 0, c).rotation.y =
      (i - 1) * 0.12
  )

  // printed CV
  const cv = group(g, -0.38, 0.818, 0.5)
  cv.rotation.y = 0.25
  box(cv, 0.17, 0.012, 0.23, 0, 0, 0, 0xf4f1ea)
  box(cv, 0.17, 0.012, 0.23, 0.015, 0.012, -0.01, 0xffffff)
  const sheet = canvasTexture(68, 92, (c, t, w, h) => {
    c.fillStyle = "#ffffff"
    c.fillRect(0, 0, w, h)
    c.fillStyle = "#34466e"
    c.font = "bold 20px sans-serif"
    c.fillText("CV", 6, 24)
    c.fillStyle = "#9aa1ad"
    for (let i = 0; i < 7; i++) c.fillRect(6, 34 + i * 8, 30 + ((i * 13) % 26), 3)
  })
  sheet.update(0)
  const sheetTop = new THREE.Mesh(
    new THREE.PlaneGeometry(0.16, 0.22),
    material(0xffffff, { map: sheet.tex })
  )
  sheetTop.rotation.x = -Math.PI / 2
  sheetTop.position.set(0.015, 0.019, -0.01)
  cv.add(sheetTop)

  // handheld game console, bigger than life: opens the game
  const consoleG = group(g, 0.28, 0.832, 0.47)
  consoleG.rotation.y = -0.3
  box(consoleG, 0.32, 0.035, 0.17, 0, 0, 0, 0x1f2126)
  for (const [x, accent] of [
    [-0.2, 0x00b8f0],
    [0.2, 0xff4554]
  ]) {
    box(consoleG, 0.08, 0.04, 0.17, x, 0, 0, 0x2a2d33)
    box(consoleG, 0.012, 0.042, 0.15, x - Math.sign(x) * 0.04, 0, 0, accent, {
      emissive: accent,
      emissiveIntensity: 0.6
    })
    box(consoleG, 0.035, 0.03, 0.035, x, 0.03, -0.035, 0x111216)
    for (const [bx, bz] of [
      [0, 0.03],
      [0.018, 0.05],
      [-0.018, 0.05]
    ])
      box(consoleG, 0.014, 0.012, 0.014, x + bx, 0.022, bz, 0x9aa1ad)
  }
  const game = canvasTexture(64, 34, (c, t, w, h) => {
    c.fillStyle = "#14121c"
    c.fillRect(0, 0, w, h)
    c.fillStyle = "#3b3550"
    for (let x = 0; x < w; x += 8) c.fillRect(x, 26, 7, 8)
    c.fillStyle = "#ffd166"
    const hx = 6 + ((t * 12) % 44)
    c.fillRect(hx, 16, 6, 9)
    c.fillStyle = "#ff5a7a"
    c.fillRect(52, 18, 6, 7)
    c.fillStyle = "#5ee7ff"
    if (Math.floor(t * 3) % 2) c.fillRect(hx + 7, 19, 4, 2)
  })
  const gameScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.29, 0.15),
    new THREE.MeshBasicMaterial({ map: game.tex })
  )
  gameScreen.rotation.x = -Math.PI / 2
  gameScreen.position.y = 0.019
  consoleG.add(gameScreen)
  parts.game = game

  // plant (not clickable)
  box(g, 0.16, 0.16, 0.16, 0.75, 0.9, 0.5, 0xe8e0d0)
  parts.leaves = [
    [-0.05, 0.3, 0],
    [0.06, 0.38, 0.03],
    [0, 0.46, -0.04]
  ].map(([x, h, z], i) => {
    const p = group(g, 0.75 + x, 0.98, 0.5 + z)
    box(p, 0.07, h, 0.07, 0, h / 2, 0, i === 1 ? 0x58b368 : 0x3f9a55)
    return p
  })

  // a travel photo floating on the wall behind him: opens the travels page
  const frame = group(g, -1.0, 1.72, -0.9)
  frame.rotation.y = 0.35
  box(frame, 0.54, 0.42, 0.04, 0, 0, 0, 0x8a5a3b)
  // a blocky Colosseum under a blue sky, in the same voxel style as the desk
  box(frame, 0.46, 0.34, 0.01, 0, 0, 0.022, 0x7fb6e0)
  box(frame, 0.05, 0.05, 0.01, 0.17, 0.11, 0.03, 0xffd166)
  box(frame, 0.08, 0.025, 0.01, -0.14, 0.12, 0.03, 0xf4f4f4)
  box(frame, 0.05, 0.02, 0.01, -0.12, 0.14, 0.03, 0xf4f4f4)
  box(frame, 0.46, 0.06, 0.015, 0, -0.14, 0.03, 0xc9b38a)
  const stone = 0xd9a066
  const arch = 0x6b4428
  box(frame, 0.34, 0.07, 0.03, 0, -0.075, 0.04, stone)
  box(frame, 0.32, 0.07, 0.03, 0, -0.005, 0.04, 0xe0ab73)
  box(frame, 0.24, 0.05, 0.03, -0.04, 0.055, 0.04, stone)
  box(frame, 0.06, 0.03, 0.03, -0.13, 0.095, 0.04, 0xe0ab73)
  for (let i = 0; i < 6; i++) {
    const x = -0.135 + i * 0.054
    box(frame, 0.026, 0.04, 0.01, x, -0.08, 0.056, arch)
    box(frame, 0.024, 0.035, 0.01, x, -0.005, 0.056, arch)
    if (x < 0.06) box(frame, 0.02, 0.02, 0.01, x, 0.055, 0.056, arch)
  }
  parts.frame = frame

  parts.clickable = { laptop, mug, books, cv, lamp, console: consoleG, frame }
  return parts
}

function setHighlight(obj, on) {
  obj.traverse(child => {
    const m = child.material
    if (!child.isMesh || !m || !m.emissive) return
    if (on) {
      if (!child.userData.base)
        child.userData.base = {
          color: m.emissive.clone(),
          intensity: m.emissiveIntensity
        }
      m.emissive.copy(HIGHLIGHT)
      m.emissiveIntensity = 0.9
    } else if (child.userData.base) {
      m.emissive.copy(child.userData.base.color)
      m.emissiveIntensity = child.userData.base.intensity
      child.userData.base = null
    }
  })
}

const NightCoder = () => {
  const ref = useRef()
  const router = useRouter()
  const { t, locale } = useT()
  const { colorMode, toggleColorMode } = useColorMode()
  const [failed, setFailed] = useState(false)
  const [tip, setTip] = useState(null)
  const live = useRef({})

  // Latest router, locale and theme for the click handler inside three.js
  live.current.actions = {
    laptop: { label: t("nav.works"), run: () => router.push("/works") },
    mug: { label: t("nav.projects"), run: () => router.push("/projects") },
    books: { label: t("nav.posts"), run: () => router.push("/posts") },
    cv: {
      label: t("nav.downloadCv"),
      run: () => window.open(cvHref(locale), "_blank", "noopener")
    },
    lamp: { label: t("nav.toggleTheme"), run: toggleColorMode },
    console: { label: t("desk.play"), run: () => router.push("/play") },
    frame: { label: t("desk.travels"), run: () => router.push("/travels") }
  }
  live.current.dark = colorMode === "dark"

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch (e) {
      setFailed(true) // no WebGL: hide the figure instead of crashing the page
      return
    }
    const size = () => [el.clientWidth, el.clientHeight]
    let [w, h] = size()
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(w, h)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100)
    const a = 0.2 * Math.PI
    cam.position.set(20 * Math.sin(a), 10.08, 20 * Math.cos(a))
    cam.lookAt(0, 0.14, 0)
    const frame = () => {
      const half = 1.52
      const r = w / h
      cam.left = -half * r
      cam.right = half * r
      cam.top = half
      cam.bottom = -half
      cam.updateProjectionMatrix()
    }
    frame()

    scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x2a2340, 1.6))
    const key = new THREE.DirectionalLight(0xffffff, 1.8)
    key.position.set(4, 8, 6)
    scene.add(key)
    const rim = new THREE.DirectionalLight(0x88aaff, 0.9)
    rim.position.set(-6, 4, -5)
    scene.add(rim)

    const root = new THREE.Group()
    scene.add(root)
    const parts = buildScene(root)
    const targets = Object.entries(parts.clickable)

    // cursor: the head follows it, and the object under it lights up
    const pointer = new THREE.Vector2(0, 0)
    const ndc = new THREE.Vector2()
    const ray = new THREE.Raycaster()
    let hovered = null
    const pick = (x, y) => {
      ndc.set(x, y)
      ray.setFromCamera(ndc, cam)
      for (const hit of ray.intersectObjects(root.children, true)) {
        let o = hit.object
        while (o && o !== root) {
          const found = targets.find(([, obj]) => obj === o)
          if (found) return found[0]
          o = o.parent
        }
        return null // the first thing hit is not clickable (e.g. his head)
      }
      return null
    }
    const local = e => {
      const r = renderer.domElement.getBoundingClientRect()
      return [
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -((e.clientY - r.top) / r.height) * 2 + 1,
        e.clientX - r.left,
        e.clientY - r.top
      ]
    }
    const hover = name => {
      if (name === hovered) return
      if (hovered) setHighlight(parts.clickable[hovered], false)
      hovered = name
      if (name) setHighlight(parts.clickable[name], true)
      renderer.domElement.style.cursor =
        name && live.current.actions[name].run ? "pointer" : "default"
    }
    const onMove = e => {
      if (dragging && dragged > 5) return
      const [x, y, px, py] = local(e)
      pointer.set(x, y)
      const name = pick(x, y)
      hover(name)
      setTip(name ? { label: live.current.actions[name].label, x: px, y: py } : null)
    }
    const onLeave = () => {
      hover(null)
      setTip(null)
    }
    // drag to turn the whole desk around; a drag is not a click
    let dragging = false
    let dragged = 0
    let lastX = 0
    let spin = 0
    let spinSpeed = 0
    let idle = 99
    const onDown = e => {
      dragging = true
      dragged = 0
      lastX = e.clientX
      renderer.domElement.setPointerCapture(e.pointerId)
    }
    const onDrag = e => {
      if (!dragging) return
      const dx = e.clientX - lastX
      lastX = e.clientX
      dragged += Math.abs(dx)
      spinSpeed = dx * 0.012
      spin += spinSpeed
      idle = 0
      if (dragged > 5) {
        renderer.domElement.style.cursor = "grabbing"
        setTip(null)
      }
    }
    const onUp = () => {
      dragging = false
      renderer.domElement.style.cursor = "default"
    }
    const onClick = e => {
      if (dragged > 5) return
      const [x, y] = local(e)
      const name = pick(x, y)
      const act = name && live.current.actions[name]
      if (act && act.run) act.run()
    }
    const onWindowMove = e => {
      const r = renderer.domElement.getBoundingClientRect()
      pointer.set(
        THREE.MathUtils.clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1.5, 1.5),
        THREE.MathUtils.clamp(-((e.clientY - r.top) / r.height) * 2 + 1, -1.5, 1.5)
      )
    }
    renderer.domElement.addEventListener("pointermove", onMove)
    renderer.domElement.addEventListener("pointerleave", onLeave)
    renderer.domElement.addEventListener("click", onClick)
    renderer.domElement.addEventListener("pointerdown", onDown)
    renderer.domElement.addEventListener("pointermove", onDrag)
    renderer.domElement.addEventListener("pointerup", onUp)
    renderer.domElement.addEventListener("pointercancel", onUp)
    renderer.domElement.style.touchAction = "pan-y"
    window.addEventListener("pointermove", onWindowMove)

    const onResize = () => {
      ;[w, h] = size()
      renderer.setSize(w, h)
      frame()
    }
    window.addEventListener("resize", onResize)

    const clock = new THREE.Clock()
    let req
    let lookX = 0
    let lookY = 0
    let lampLevel = live.current.dark ? 1 : 0
    const seen = new THREE.Vector3()
    const loop = () => {
      req = requestAnimationFrame(loop)
      const time = clock.getElapsedTime()
      // after a drag the desk keeps turning a little, then eases back to the front
      if (!dragging) {
        spin += spinSpeed
        spinSpeed *= 0.94
        idle += 1 / 60
        if (idle > 3) {
          spin = Math.atan2(Math.sin(spin), Math.cos(spin))
          spin = lerp(spin, 0, 0.03)
        }
      }
      root.rotation.y = spin + Math.sin(time * 0.25) * 0.4
      parts.code.update(time)
      parts.game.update(time)
      parts.arms.forEach((el2, i) => {
        el2.rotation.x =
          -0.78 +
          Math.sin(time * 15 + i * 2.1) * Math.max(0, Math.sin(time * 0.9 + i)) * 0.09
      })
      parts.torso.scale.y = 1 + Math.sin(time * 2) * 0.012
      let wantX = pointer.x * 0.55
      let wantY = -pointer.y * 0.25 + 0.02
      if (hovered) {
        // look at the object under the cursor
        parts.clickable[hovered].getWorldPosition(seen)
        parts.torso.worldToLocal(seen).sub(parts.head.position)
        if (hovered === "laptop") seen.set(0, 0.1, 0.45)
        wantX = THREE.MathUtils.clamp(Math.atan2(seen.x, seen.z), -1.1, 1.1)
        wantY = THREE.MathUtils.clamp(
          Math.atan2(-seen.y, Math.hypot(seen.x, seen.z)),
          -0.3,
          0.7
        )
      }
      lookX = lerp(lookX, wantX, 0.08)
      lookY = lerp(lookY, wantY, 0.08)
      parts.head.rotation.set(lookY, lookX, 0)
      const blink = time % 3.7 < 0.13
      parts.eyes.forEach(e => (e.scale.y = blink ? 0.15 : 1))
      parts.ring.emissiveIntensity = 0.8 + Math.sin(time * 3) * 0.5
      parts.glow.intensity = 1 + Math.sin(time * 9) * 0.1
      parts.logo.material.emissiveIntensity =
        hovered === "laptop" ? 0.9 : 1 + Math.sin(time * 2) * 0.4
      lampLevel = lerp(lampLevel, live.current.dark ? 1 : 0, 0.08)
      parts.warm.intensity = 1.6 * lampLevel
      if (hovered !== "lamp") parts.bulb.material.emissiveIntensity = 1.5 * lampLevel
      parts.steam.forEach((p, i) => {
        const k = (time * 0.45 + i / 4) % 1
        p.position.set(0.52 + Math.sin(k * 6 + i) * 0.05, 1.04 + k * 0.45, 0.05)
        p.material.opacity = 0.6 * (1 - k)
        p.scale.setScalar(1 + k * 1.2)
      })
      parts.leaves.forEach((p, i) => (p.rotation.z = Math.sin(time * 1.3 + i) * 0.08))
      parts.frame.position.y = 1.72 + Math.sin(time * 1.1) * 0.03
      renderer.render(scene, cam)
    }
    loop()

    return () => {
      cancelAnimationFrame(req)
      renderer.domElement.removeEventListener("pointermove", onMove)
      renderer.domElement.removeEventListener("pointerleave", onLeave)
      renderer.domElement.removeEventListener("click", onClick)
      renderer.domElement.removeEventListener("pointerdown", onDown)
      renderer.domElement.removeEventListener("pointermove", onDrag)
      renderer.domElement.removeEventListener("pointerup", onUp)
      renderer.domElement.removeEventListener("pointercancel", onUp)
      window.removeEventListener("pointermove", onWindowMove)
      window.removeEventListener("resize", onResize)
      scene.traverse(o => {
        if (o.geometry) o.geometry.dispose()
        if (o.material) {
          if (o.material.map) o.material.map.dispose()
          o.material.dispose()
        }
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  if (failed) return null

  return (
    <Box
      ref={ref}
      className="night-coder"
      m="auto"
      w={[280, 480, 640]}
      h={[280, 480, 640]}
      position="relative"
    >
      {tip && (
        <Box
          position="absolute"
          left={`${tip.x}px`}
          top={`${tip.y - 34}px`}
          transform="translateX(-50%)"
          bg="#ffd400"
          color="#1a1a1a"
          fontSize="sm"
          fontWeight="bold"
          px={2}
          py={0.5}
          borderRadius="md"
          pointerEvents="none"
          whiteSpace="nowrap"
        >
          {tip.label}
        </Box>
      )}
      <VisuallyHidden>{t("desk.alt")}</VisuallyHidden>
    </Box>
  )
}

export default NightCoder
