import { useCallback, useEffect, useRef, useState } from "react"
import {
  Box,
  Button,
  HStack,
  Input,
  ListItem,
  OrderedList,
  SimpleGrid,
  Text,
  VStack
} from "@chakra-ui/react"
import { useT } from "../libs/i18n"

// A small dungeon room: survive 90 seconds, swing at the slimes, keep your hearts.
// Scores live only in this browser (localStorage).

const W = 320
const H = 240
const T = 16
const ROUND = 90
const SCORES_KEY = "desk-dungeon-scores"
const NAME_KEY = "desk-dungeon-name"
const DOORS = [
  [W / 2, T],
  [W / 2, H - T],
  [T, H / 2],
  [W - T, H / 2]
]
const KEYS = {
  ArrowUp: "up",
  KeyW: "up",
  ArrowDown: "down",
  KeyS: "down",
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  Space: "attack",
  KeyJ: "attack"
}

const readScores = () => {
  try {
    return JSON.parse(localStorage.getItem(SCORES_KEY)) || []
  } catch {
    return []
  }
}

const saveScore = (name, score) => {
  const list = [...readScores(), { name, score, at: Date.now() }]
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
  localStorage.setItem(SCORES_KEY, JSON.stringify(list))
  return list
}

const newGame = () => ({
  p: { x: W / 2, y: H / 2, fx: 0, fy: 1, hp: 3, hurt: 0, swing: 0, cool: 0 },
  foes: [],
  sparks: [],
  score: 0,
  time: ROUND,
  wave: 0,
  waveTimer: 1.5,
  clock: 0,
  over: false
})

const spawnWave = g => {
  g.wave++
  const count = 2 + g.wave
  for (let i = 0; i < count; i++) {
    const [x, y] = DOORS[(i + g.wave) % 4]
    const brute = g.wave > 2 && i % 3 === 0
    g.foes.push({
      x: x + (Math.random() - 0.5) * 12,
      y: y + (Math.random() - 0.5) * 12,
      hp: brute ? 3 : 1,
      brute,
      speed: (brute ? 14 : 18) + g.wave * 3 + Math.random() * 10,
      hit: 0,
      wobble: Math.random() * 6
    })
  }
  g.waveTimer = 12
}

const update = (g, dt, input) => {
  const p = g.p
  g.clock += dt
  g.time -= dt
  if (g.time <= 0) {
    g.time = 0
    g.over = true
    return
  }

  let dx = (input.right ? 1 : 0) - (input.left ? 1 : 0)
  let dy = (input.down ? 1 : 0) - (input.up ? 1 : 0)
  if (dx || dy) {
    p.fx = dx
    p.fy = dy
    const len = Math.hypot(dx, dy)
    p.x += (dx / len) * 72 * dt
    p.y += (dy / len) * 72 * dt
  }
  p.x = Math.min(W - T - 6, Math.max(T + 6, p.x))
  p.y = Math.min(H - T - 6, Math.max(T + 8, p.y))

  p.cool -= dt
  p.swing -= dt
  p.hurt -= dt
  if (input.attack && p.cool <= 0) {
    p.swing = 0.18
    p.cool = 0.32
  }

  if (p.swing > 0) {
    const len = Math.hypot(p.fx, p.fy) || 1
    const hx = p.x + (p.fx / len) * 14
    const hy = p.y + (p.fy / len) * 14
    for (const f of g.foes) {
      if (f.hit > 0 || Math.hypot(f.x - hx, f.y - hy) > 18) continue
      f.hp--
      f.hit = 0.2
      f.x += (p.fx / len) * 14
      f.y += (p.fy / len) * 14
      if (f.hp <= 0) {
        g.score += f.brute ? 30 : 10
        for (let i = 0; i < 6; i++)
          g.sparks.push({ x: f.x, y: f.y, vx: (Math.random() - 0.5) * 90, vy: (Math.random() - 0.5) * 90, life: 0.4 })
      }
    }
    g.foes = g.foes.filter(f => f.hp > 0)
  }

  for (const f of g.foes) {
    f.hit -= dt
    const ax = p.x - f.x
    const ay = p.y - f.y
    const d = Math.hypot(ax, ay) || 1
    if (f.hit <= 0) {
      f.x += (ax / d) * f.speed * dt
      f.y += (ay / d) * f.speed * dt
    }
    if (d < (f.brute ? 12 : 10) && p.hurt <= 0) {
      p.hp--
      p.hurt = 1.2
      f.x -= (ax / d) * 24
      f.y -= (ay / d) * 24
      f.hit = 0.3
      if (p.hp <= 0) g.over = true
    }
  }

  for (const s of g.sparks) {
    s.x += s.vx * dt
    s.y += s.vy * dt
    s.life -= dt
  }
  g.sparks = g.sparks.filter(s => s.life > 0)

  g.waveTimer -= dt
  if (g.waveTimer <= 0 || (g.wave > 0 && g.foes.length === 0)) {
    if (g.wave > 0 && g.foes.length === 0) g.score += 20
    spawnWave(g)
  }
}

const rect = (ctx, color, x, y, w, h) => {
  ctx.fillStyle = color
  ctx.fillRect(Math.round(x), Math.round(y), w, h)
}

const drawRoom = (ctx, clock) => {
  for (let y = 0; y < H; y += T)
    for (let x = 0; x < W; x += T)
      rect(ctx, (x / T + y / T) % 2 ? "#2a2238" : "#2f2640", x, y, T, T)
  rect(ctx, "#4a3b5c", 0, 0, W, T)
  rect(ctx, "#4a3b5c", 0, H - T, W, T)
  rect(ctx, "#4a3b5c", 0, 0, T, H)
  rect(ctx, "#4a3b5c", W - T, 0, T, H)
  for (let x = 0; x < W; x += 8) {
    rect(ctx, "#3a2d4a", x, 7, 1, 8)
    rect(ctx, "#3a2d4a", x + 4, H - 9, 1, 8)
  }
  for (const [x, y] of DOORS) rect(ctx, "#120d1a", x - 10, y - 8, 20, 16)
  const flick = 0.6 + Math.sin(clock * 12) * 0.15
  for (const [x, y] of [[112, 8], [W - 112, 8]]) {
    ctx.fillStyle = `rgba(255, 212, 0, ${0.12 * flick})`
    ctx.beginPath()
    ctx.arc(x, y + 6, 22, 0, Math.PI * 2)
    ctx.fill()
    rect(ctx, "#6b4a2b", x - 1, y, 3, 7)
    rect(ctx, "#ffd400", x - 1, y - 3, 3, 3)
  }
}

const drawPlayer = (ctx, p) => {
  if (p.hurt > 0 && Math.floor(p.hurt * 10) % 2) return
  const x = p.x - 6
  const y = p.y - 8
  rect(ctx, "#1d6fa5", x, y + 6, 12, 8) // body
  rect(ctx, "#c9ced6", x + 1, y, 10, 7) // helmet
  rect(ctx, "#00b8f0", x + 3, y + 3, 6, 2) // visor
  rect(ctx, "#3b2a20", x + 2, y + 14, 3, 2)
  rect(ctx, "#3b2a20", x + 7, y + 14, 3, 2)
  if (p.swing > 0) {
    const len = Math.hypot(p.fx, p.fy) || 1
    const ang = Math.atan2(p.fy / len, p.fx / len)
    const t = 1 - p.swing / 0.18
    ctx.strokeStyle = "#ffd400"
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(p.x, p.y, 14, ang - 1 + t * 0.6, ang + 0.4 + t * 0.6)
    ctx.stroke()
  }
}

const drawFoe = (ctx, f, clock) => {
  const s = f.brute ? 9 : 6
  const bob = Math.sin(clock * 8 + f.wobble) * 1
  const body = f.hit > 0 ? "#ffffff" : f.brute ? "#8e4fd6" : "#4fd67a"
  rect(ctx, body, f.x - s, f.y - s + bob + 2, s * 2, s * 2 - 2)
  rect(ctx, body, f.x - s + 2, f.y - s + bob, s * 2 - 4, 2)
  rect(ctx, "#120d1a", f.x - 3, f.y - 1 + bob, 2, 2)
  rect(ctx, "#120d1a", f.x + 1, f.y - 1 + bob, 2, 2)
}

const drawHud = (ctx, g, labels) => {
  ctx.font = "8px monospace"
  ctx.textBaseline = "top"
  ctx.fillStyle = "#e9dcc0"
  ctx.fillText(`${labels.score} ${g.score}`, 6, 4)
  ctx.fillText(`${labels.time} ${Math.ceil(g.time)}`, W - 52, 4)
  for (let i = 0; i < 3; i++) rect(ctx, i < g.p.hp ? "#ff4554" : "#2a2238", 64 + i * 10, 4, 7, 7)
}

const draw = (ctx, g, labels) => {
  drawRoom(ctx, g.clock)
  for (const f of g.foes) drawFoe(ctx, f, g.clock)
  for (const s of g.sparks) rect(ctx, "#ffd400", s.x, s.y, 2, 2)
  drawPlayer(ctx, g.p)
  drawHud(ctx, g, labels)
}

const PadButton = ({ label, action, input }) => (
  <Button
    size="lg"
    variant="outline"
    onPointerDown={e => {
      e.preventDefault()
      input.current[action] = true
    }}
    onPointerUp={() => (input.current[action] = false)}
    onPointerLeave={() => (input.current[action] = false)}
    onPointerCancel={() => (input.current[action] = false)}
    style={{ touchAction: "none" }}
  >
    {label}
  </Button>
)

const DungeonGame = () => {
  const { t } = useT()
  const canvasRef = useRef(null)
  const input = useRef({})
  const [phase, setPhase] = useState("name") // name | play | over
  const [name, setName] = useState("")
  const [scores, setScores] = useState([])
  const [last, setLast] = useState(0)

  useEffect(() => {
    setScores(readScores())
    setName(localStorage.getItem(NAME_KEY) || "")
  }, [])

  const start = useCallback(() => {
    const clean = name.trim().slice(0, 12)
    if (!clean) return
    localStorage.setItem(NAME_KEY, clean)
    setName(clean)
    input.current = {}
    setPhase("play")
  }, [name])

  useEffect(() => {
    if (phase !== "play") return
    canvasRef.current.scrollIntoView({ behavior: "smooth", block: "center" })
    const ctx = canvasRef.current.getContext("2d")
    const labels = { score: t("play.score"), time: t("play.time") }
    const g = newGame()
    let prev = performance.now()
    let raf

    const down = e => {
      const k = KEYS[e.code]
      if (!k) return
      e.preventDefault()
      input.current[k] = true
    }
    const up = e => {
      const k = KEYS[e.code]
      if (k) input.current[k] = false
    }
    window.addEventListener("keydown", down)
    window.addEventListener("keyup", up)

    const loop = now => {
      const dt = Math.min(0.05, (now - prev) / 1000)
      prev = now
      update(g, dt, input.current)
      draw(ctx, g, labels)
      if (g.over) {
        setLast(g.score)
        setScores(saveScore(name, g.score))
        setPhase("over")
        return
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("keydown", down)
      window.removeEventListener("keyup", up)
    }
  }, [phase]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <VStack spacing={4} align="stretch">
      <Box position="relative" borderRadius="md" overflow="hidden" bg="#120d1a">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          style={{ width: "100%", display: "block", imageRendering: "pixelated" }}
        />
        {phase !== "play" && (
          <VStack
            position="absolute"
            inset={0}
            justify="center"
            spacing={3}
            bg="rgba(18, 13, 26, 0.85)"
            color="#e9dcc0"
            px={6}
            textAlign="center"
          >
            {phase === "over" && (
              <Text fontSize="xl" fontWeight="bold">
                {t("play.over")} {last}
              </Text>
            )}
            {phase === "name" && <Text>{t("play.intro")}</Text>}
            <Input
              maxW="220px"
              maxLength={12}
              placeholder={t("play.name")}
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === "Enter" && start()}
              bg="whiteAlpha.100"
              textAlign="center"
            />
            <Button colorScheme="yellow" onClick={start} isDisabled={!name.trim()}>
              {phase === "over" ? t("play.again") : t("play.start")}
            </Button>
            <Text fontSize="xs" opacity={0.8}>
              {t("play.controls")}
            </Text>
          </VStack>
        )}
      </Box>

      {phase === "play" && (
        <HStack justify="space-between" display={{ base: "flex", md: "none" }}>
          <SimpleGrid columns={3} spacing={1} w="150px">
            <Box />
            <PadButton label="↑" action="up" input={input} />
            <Box />
            <PadButton label="←" action="left" input={input} />
            <PadButton label="↓" action="down" input={input} />
            <PadButton label="→" action="right" input={input} />
          </SimpleGrid>
          <PadButton label={t("play.attack")} action="attack" input={input} />
        </HStack>
      )}

      <Box>
        <Text fontWeight="bold" mb={2}>
          {t("play.best")}
        </Text>
        {scores.length ? (
          <OrderedList>
            {scores.map(s => (
              <ListItem key={s.at}>
                {s.name}: {s.score}
              </ListItem>
            ))}
          </OrderedList>
        ) : (
          <Text opacity={0.7}>{t("play.empty")}</Text>
        )}
        <Text fontSize="xs" opacity={0.6} mt={2}>
          {t("play.local")}
        </Text>
      </Box>
    </VStack>
  )
}

export default DungeonGame
