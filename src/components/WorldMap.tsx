import { useEffect, useRef, useState } from 'react'
import type { GameState, World } from '../types'
import { isWorldComplete, nextAction, overallProgress } from '../state/logic'
import { CHEST_CONTENTS } from '../data/chests'
import { useGame } from '../state/GameContext'

const W = 640
const H = 2600

interface Point {
  x: number
  y: number
}

const START: Point = { x: 320, y: 120 }
const FINALE: Point = { x: 320, y: 2480 }

const WORLD_POINTS: Point[] = [
  { x: 150, y: 340 },
  { x: 490, y: 560 },
  { x: 160, y: 780 },
  { x: 480, y: 1000 },
  { x: 170, y: 1220 },
  { x: 470, y: 1440 },
  { x: 160, y: 1660 },
  { x: 480, y: 1880 },
  { x: 180, y: 2100 },
  { x: 460, y: 2300 },
]

const CHEST_FRACTIONS = [0.35, 0.65, 0.9]

const PINES = [
  { x: 55, y: 2380, s: 1.1 },
  { x: 585, y: 2230, s: 0.9 },
  { x: 65, y: 1980, s: 1 },
  { x: 575, y: 1780, s: 1.15 },
  { x: 55, y: 1520, s: 0.9 },
  { x: 585, y: 1320, s: 1 },
  { x: 70, y: 1080, s: 1.1 },
  { x: 565, y: 870, s: 0.95 },
  { x: 55, y: 660, s: 1 },
  { x: 580, y: 470, s: 1.1 },
  { x: 110, y: 260, s: 0.9 },
  { x: 530, y: 190, s: 0.8 },
]

const SMALL_DECOS = [
  { x: 335, y: 2180, icon: '🌷' },
  { x: 330, y: 1930, icon: '🍄' },
  { x: 340, y: 1690, icon: '🌿' },
  { x: 320, y: 1470, icon: '❀' },
  { x: 335, y: 1240, icon: '🍄' },
  { x: 315, y: 1030, icon: '🌷' },
  { x: 330, y: 820, icon: '🌿' },
  { x: 325, y: 590, icon: '❀' },
  { x: 210, y: 380, icon: '✨' },
  { x: 435, y: 420, icon: '🍄' },
  { x: 90, y: 860, icon: '🌷' },
  { x: 555, y: 1450, icon: '❀' },
]

function smoothPath(points: Point[]): string {
  let d = `M ${points[0].x} ${points[0].y}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2] ?? p2
    const c1x = p1.x + (p2.x - p0.x) / 6
    const c1y = p1.y + (p2.y - p0.y) / 6
    const c2x = p2.x - (p3.x - p1.x) / 6
    const c2y = p2.y - (p3.y - p1.y) / 6
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x} ${p2.y}`
  }
  return d
}

const PATH_D = smoothPath([START, ...WORLD_POINTS, FINALE])

function Pine({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity="0.9">
      <rect x="-4" y="-2" width="8" height="16" rx="2" fill="#b08d6a" />
      <path d="M0 -48 L17 -16 L-17 -16 Z" fill="#a8c3a0" />
      <path d="M0 -30 L21 4 L-21 4 Z" fill="#97b58f" />
    </g>
  )
}

function Chapel({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-22" y="-14" width="44" height="30" rx="3" fill="#fdf6ee" stroke="#b98a9b" strokeWidth="2" />
      <path d="M-26 -14 L0 -36 L26 -14 Z" fill="#d9b8c0" stroke="#b98a9b" strokeWidth="2" />
      <path d="M0 -36 L0 -50 M-6 -44 L6 -44" stroke="#c9a45c" strokeWidth="3" strokeLinecap="round" />
      <rect x="-6" y="2" width="12" height="14" rx="6" fill="#c9a45c" opacity="0.85" />
      <rect x="-17" y="-6" width="7" height="9" rx="3" fill="#f3d9a0" stroke="#c9a45c" strokeWidth="1.5" />
      <rect x="10" y="-6" width="7" height="9" rx="3" fill="#f3d9a0" stroke="#c9a45c" strokeWidth="1.5" />
    </g>
  )
}

function Chest({ x, y, open, index, onSelect }: { x: number; y: number; open: boolean; index: number; onSelect: () => void }) {
  return (
    <g
      transform={`translate(${x} ${y})`}
      className={open ? 'chest open map-station' : 'chest map-station'}
      role="button"
      tabIndex={0}
      aria-label={`Schatztruhe ${index + 1}${open ? ', geöffnet' : ', noch geschlossen'}`}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') onSelect()
      }}
    >
      <title>{open ? 'Geöffnete Schatztruhe ✨ – klicken zum Anschauen' : 'Schatztruhe – sie öffnet sich mit deinem Fortschritt'}</title>
      <rect x="-17" y="-6" width="34" height="20" rx="4" fill={open ? '#c9a45c' : '#b98a5e'} stroke="#8a6f5c" strokeWidth="2" />
      <path d={`M-17 -6 Q0 ${open ? -28 : -20} 17 -6`} fill={open ? '#e3c88f' : '#a87a50'} stroke="#8a6f5c" strokeWidth="2" />
      <rect x="-3.5" y="-7" width="7" height="13" rx="2" fill="#f3ecdd" stroke="#8a6f5c" strokeWidth="1.5" />
      {open && (
        <text x="0" y="-32" textAnchor="middle" fontSize="17">
          ✨
        </text>
      )}
    </g>
  )
}

interface WorldMapProps {
  worlds: World[]
  state: GameState
  onSelectWorld: (worldId: string) => void
  onOpenFinale: () => void
}

export function WorldMap({ worlds, state, onSelectWorld, onOpenFinale }: WorldMapProps) {
  const { setChestReward } = useGame()
  const pathRef = useRef<SVGPathElement>(null)
  const totalRef = useRef(0)
  const [stones, setStones] = useState<Point[]>([])
  const [chestPoints, setChestPoints] = useState<Point[]>([])
  const [player, setPlayer] = useState<Point>(START)
  const [openChest, setOpenChest] = useState<number | null>(null)
  const progress = overallProgress(worlds, state)
  const currentWorldId = nextAction(worlds, state)?.world.id

  useEffect(() => {
    const path = pathRef.current
    if (!path) return
    const total = path.getTotalLength()
    totalRef.current = total
    const at = (length: number) => {
      const p = path.getPointAtLength(length)
      return { x: p.x, y: p.y }
    }
    const stonePoints: Point[] = []
    for (let length = 70; length < total; length += 95) stonePoints.push(at(length))
    setStones(stonePoints)
    setChestPoints(CHEST_FRACTIONS.map((f) => at(f * total)))
  }, [])

  useEffect(() => {
    const path = pathRef.current
    if (!path || totalRef.current === 0) return
    const p = path.getPointAtLength((progress.percent / 100) * totalRef.current)
    setPlayer({ x: p.x, y: p.y })
  }, [progress.percent])

  const percentX = (x: number) => `${(x / W) * 100}%`
  const percentY = (y: number) => `${(y / H) * 100}%`

  return (
    <div className="world-map-wrapper">
      <div className="map-canvas">
        <svg viewBox={`0 0 ${W} ${H}`} className="world-map" role="img" aria-label="Spielkarte: eine lange Reise durch zehn Welten hinauf zum Finale">
          <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f6ecdd" />
              <stop offset="45%" stopColor="#faf3ea" />
              <stop offset="80%" stopColor="#f7e8ec" />
              <stop offset="100%" stopColor="#efe6f4" />
            </linearGradient>
            <radialGradient id="sunGlow">
              <stop offset="0%" stopColor="#f3d9a0" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#f3d9a0" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#f3d9a0" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="faithGlow">
              <stop offset="0%" stopColor="#f3d9a0" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#f3d9a0" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect x="0" y="0" width={W} height={H} fill="url(#sky)" />

          <path d="M0 350 Q160 460 320 370 T640 420 L640 0 L0 0 Z" fill="#eedfc8" opacity="0.45" />
          <path d="M0 1040 Q200 1150 380 1060 T640 1120 L640 850 L0 850 Z" fill="#e7dce8" opacity="0.35" />
          <path d="M0 1780 Q180 1880 360 1800 T640 1840 L640 1600 L0 1600 Z" fill="#e3e8dc" opacity="0.4" />

          {PINES.map((pine, index) => (
            <Pine key={index} x={pine.x} y={H - pine.y} s={pine.s} />
          ))}
          {SMALL_DECOS.map((deco, index) => (
            <text key={index} x={deco.x} y={H - deco.y} fontSize="23" opacity="0.85">
              {deco.icon}
            </text>
          ))}
          <g opacity="0.8">
            <ellipse cx="105" cy="2270" rx="42" ry="14" fill="#fffdf9" />
            <ellipse cx="140" cy="2278" rx="30" ry="11" fill="#fffdf9" />
            <ellipse cx="540" cy="2040" rx="38" ry="12" fill="#fffdf9" />
          </g>

          <circle cx={FINALE.x} cy={FINALE.y} r="85" fill="url(#sunGlow)" />
          <circle cx={WORLD_POINTS[1].x} cy={WORLD_POINTS[1].y} r="100" fill="url(#faithGlow)" />

          <path d={PATH_D} fill="none" stroke="#e3d3c0" strokeWidth="30" strokeLinecap="round" />
          <path d={PATH_D} fill="none" stroke="#fdf6ee" strokeWidth="22" strokeLinecap="round" />
          <path ref={pathRef} d={PATH_D} fill="none" stroke="#d9b48f" strokeWidth="2.5" strokeDasharray="2 12" strokeLinecap="round" />
          {stones.map((stone, index) => (
            <circle key={index} cx={stone.x} cy={stone.y} r="3.4" fill="#e3d3c0" />
          ))}

          {chestPoints.map((point, index) => (
            <Chest
              key={index}
              x={point.x}
              y={point.y}
              index={index}
              open={progress.percent >= CHEST_FRACTIONS[index] * 100}
              onSelect={() => setOpenChest(index)}
            />
          ))}

          <Chapel x={WORLD_POINTS[1].x + 82} y={WORLD_POINTS[1].y - 62} />
          <text x={WORLD_POINTS[1].x - 66} y={WORLD_POINTS[1].y + 62} fontSize="21">🕯️</text>
          <text x={WORLD_POINTS[1].x + 58} y={WORLD_POINTS[1].y + 66} fontSize="21">🕯️</text>
          <text x={WORLD_POINTS[1].x - 84} y={WORLD_POINTS[1].y - 48} fontSize="21">🕊️</text>

          <g>
            <circle cx={START.x} cy={START.y} r="11" fill="#c9a45c" stroke="#fdf6ee" strokeWidth="3" />
            <text x={START.x} y={START.y + 62} textAnchor="middle" fontSize="17" fontStyle="italic" fill="#8a6f5c">
              START · 28.12.2026
            </text>
          </g>

          <g role="button" tabIndex={0} aria-label="Finale: READY FOR 2027!" onClick={onOpenFinale}
            onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') onOpenFinale() }}
            className="map-station">
            <circle cx={FINALE.x} cy={FINALE.y} r="25" fill="#f6d98e" stroke="#c9a45c" strokeWidth="3" />
            <text x={FINALE.x} y={FINALE.y + 11} textAnchor="middle" fontSize="27">🌟</text>
          </g>

          {worlds.map((world, index) => {
            const point = WORLD_POINTS[index]
            const complete = isWorldComplete(world, state)
            const faith = world.id === 'faith-spiritual-life'
            const radius = faith ? 40 : 30
            const current = currentWorldId === world.id
            return (
              <g
                key={world.id}
                className="map-station"
                onClick={() => onSelectWorld(world.id)}
                role="button"
                aria-label={`Welt ${world.number}: ${world.title}`}
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') onSelectWorld(world.id)
                }}
              >
                {current && <circle cx={point.x} cy={point.y} r={radius + 9} fill="none" stroke="#c9a45c" strokeWidth="2.5" className="current-ring" />}
                {faith && <circle cx={point.x} cy={point.y} r={radius + 7} fill="none" stroke="#c9a45c" strokeWidth="2" opacity="0.6" />}
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={radius}
                  fill={world.planned ? '#f4ead9' : world.color}
                  stroke={complete || faith ? '#c9a45c' : '#8a6f5c'}
                  strokeWidth={complete ? 4.5 : faith ? 3 : 2.5}
                  strokeDasharray={world.planned && !complete ? '5 5' : undefined}
                />
                <text x={point.x} y={point.y + (faith ? 12 : 10)} textAnchor="middle" fontSize={faith ? 34 : 29}>
                  {world.icon}
                </text>
                <circle cx={point.x - radius + 4} cy={point.y - radius + 4} r="11" fill="#6b4f3f" />
                <text x={point.x - radius + 4} y={point.y - radius + 8} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#fdf6ee">
                  {world.number}
                </text>
                {complete && (
                  <text x={point.x + radius - 2} y={point.y - radius + 2} fontSize="19">⭐</text>
                )}
              </g>
            )
          })}

          <g style={{ transform: `translate(${player.x}px, ${player.y}px)`, transition: 'transform 0.8s ease' }}>
            <circle r="15" fill="#c9a45c" stroke="#fdf6ee" strokeWidth="4" />
            <circle r="5" fill="#fdf6ee" />
          </g>
        </svg>

        <div className="map-overlay" aria-hidden={false}>
          {worlds.map((world, index) => {
            const point = WORLD_POINTS[index]
            const complete = isWorldComplete(world, state)
            const faith = world.id === 'faith-spiritual-life'
            const leftSide = point.x < W / 2
            const status = complete
              ? 'Abgeschlossen ⭐'
              : world.planned
                ? 'Questline in gemeinsamer Planung'
                : world.subtitle
            return (
              <div
                key={world.id}
                className={`map-label ${leftSide ? 'left' : 'right'} ${faith ? 'faith' : ''}`}
                style={{
                  top: percentY(point.y),
                  ...(leftSide
                    ? { left: percentX(point.x + (faith ? 52 : 42)) }
                    : { right: percentX(W - point.x + (faith ? 52 : 42)) }),
                }}
              >
                <button
                  type="button"
                  className="map-label-title"
                  onClick={() => onSelectWorld(world.id)}
                  aria-label={`${world.title} öffnen (Welt ${world.number})`}
                >
                  {faith && '🕊️ '}{world.title}
                </button>
                <span className="map-label-status">{status}</span>
              </div>
            )
          })}
          <button
            type="button"
            className="map-label map-finale-label"
            style={{ left: '50%', top: percentY(H - 38) }}
            onClick={onOpenFinale}
          >
            ✨ READY FOR 2027! ✨
          </button>
          <div className="player-bubble" style={{ left: percentX(player.x), top: percentY(player.y) }}>
            Du bist hier 🐾
          </div>
        </div>
      </div>
      <div className="map-footer">
        <p className="map-progress-text">
          Gesamtfortschritt: <strong>{progress.percent} %</strong> ({progress.done} von {progress.total} Hauptmissionen)
        </p>
        <button type="button" className="finale-button" onClick={onOpenFinale}>
          {progress.percent >= 100 && progress.total > 0
            ? '✨ Zum großen Finale: READY FOR 2027!'
            : '✨ Finale-Vorschau: READY FOR 2027!'}
        </button>
      </div>
      {openChest !== null && (
        <div className="chest-backdrop" onClick={() => setOpenChest(null)}>
          <div
            className="chest-modal"
            role="dialog"
            aria-label={`Schatztruhe ${openChest + 1}`}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sidekick-panel-header">
              <strong>{progress.percent >= CHEST_FRACTIONS[openChest] * 100 ? '🎁 Schatztruhe geöffnet' : '🎁 Schatztruhe'}</strong>
              <button type="button" className="icon-button" onClick={() => setOpenChest(null)} aria-label="Schatztruhe schließen">
                ✕
              </button>
            </div>
            {progress.percent >= CHEST_FRACTIONS[openChest] * 100 ? (
              <>
                <p className="chest-message">{CHEST_CONTENTS[openChest].message}</p>
                <blockquote className="chest-verse">
                  „{CHEST_CONTENTS[openChest].verse}“
                  <footer>{CHEST_CONTENTS[openChest].reference}</footer>
                </blockquote>
              </>
            ) : (
              <p className="chest-message">
                Diese Truhe öffnet sich bei <strong>{CHEST_FRACTIONS[openChest] * 100} %</strong> Gesamtfortschritt
                (du bist bei {progress.percent} %). Sie wartet geduldig auf dich – dein Fortschritt läuft nicht weg. 💛
              </p>
            )}
            <label className="field-label chest-reward">
              <span>Deine Belohnung für diese Truhe (optional, nur für dich)</span>
              <input
                type="text"
                value={state.chestRewards[openChest] ?? ''}
                placeholder="z. B. Lieblingstee, ein Kapitel deines Buches …"
                onChange={(event) => setChestReward(openChest, event.target.value)}
              />
            </label>
            <p className="save-hint">
              Grundbedürfnisse wie Essen, Schlaf, Pausen oder Gebet sind niemals Belohnungen – die schenchst du dir
              sowieso, ohne sie zu verdienen.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
