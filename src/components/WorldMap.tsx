import { useEffect, useRef, useState } from 'react'
import type { GameState, World } from '../types'
import { isWorldComplete, overallProgress } from '../state/logic'

const PATH_D =
  'M 90 540 L 810 540 C 930 540 930 330 810 330 L 190 330 C 70 330 70 120 190 120 L 910 120'

const DECORATIONS = [
  { x: 60, y: 470, icon: '🌷' },
  { x: 960, y: 470, icon: '🍄' },
  { x: 60, y: 250, icon: '🌿' },
  { x: 955, y: 250, icon: '🌷' },
  { x: 400, y: 60, icon: '❀' },
  { x: 640, y: 600, icon: '✿' },
  { x: 300, y: 400, icon: '🍄' },
  { x: 700, y: 400, icon: '🌿' },
]

interface Point {
  x: number
  y: number
}

interface WorldMapProps {
  worlds: World[]
  state: GameState
  onSelectWorld: (worldId: string) => void
  onOpenFinale: () => void
}

export function WorldMap({ worlds, state, onSelectWorld, onOpenFinale }: WorldMapProps) {
  const pathRef = useRef<SVGPathElement>(null)
  const [stations, setStations] = useState<Point[]>([])
  const [player, setPlayer] = useState<Point>({ x: 90, y: 540 })
  const progress = overallProgress(worlds, state)

  useEffect(() => {
    const path = pathRef.current
    if (!path) return
    const total = path.getTotalLength()
    const points = worlds.map((_, index) => {
      const p = path.getPointAtLength((index / (worlds.length - 1)) * total)
      return { x: p.x, y: p.y }
    })
    setStations(points)
  }, [worlds])

  useEffect(() => {
    const path = pathRef.current
    if (!path || stations.length === 0) return
    const total = path.getTotalLength()
    const p = path.getPointAtLength((progress.percent / 100) * total)
    setPlayer({ x: p.x, y: p.y })
  }, [progress.percent, stations])

  return (
    <div className="world-map-wrapper">
      <svg viewBox="0 0 1000 640" className="world-map" role="img" aria-label="Spielkarte mit zehn Welten">
        <path d={PATH_D} fill="none" stroke="#e3d3c0" strokeWidth="34" strokeLinecap="round" />
        <path d={PATH_D} fill="none" stroke="#fdf6ee" strokeWidth="26" strokeLinecap="round" />
        <path
          ref={pathRef}
          d={PATH_D}
          fill="none"
          stroke="#d9b48f"
          strokeWidth="3"
          strokeDasharray="2 14"
          strokeLinecap="round"
        />
        {DECORATIONS.map((deco, index) => (
          <text key={index} x={deco.x} y={deco.y} fontSize="26" opacity="0.75">
            {deco.icon}
          </text>
        ))}
        {stations.map((point, index) => {
          const world = worlds[index]
          const complete = isWorldComplete(world, state)
          const above = index % 2 === 0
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
              <circle
                cx={point.x}
                cy={point.y}
                r="30"
                fill={world.planned ? '#f4ead9' : world.color}
                stroke={complete ? '#c9a45c' : '#8a6f5c'}
                strokeWidth={complete ? 5 : 2.5}
                strokeDasharray={world.planned ? '5 5' : undefined}
                opacity={world.planned ? 0.85 : 1}
              />
              <text x={point.x} y={point.y + 9} textAnchor="middle" fontSize="28">
                {world.icon}
              </text>
              {complete && (
                <text x={point.x + 24} y={point.y - 22} fontSize="20">
                  ⭐
                </text>
              )}
              <text
                x={point.x}
                y={above ? point.y - 44 : point.y + 56}
                textAnchor="middle"
                fontSize="17"
                fontWeight="bold"
                fill="#6b4f3f"
              >
                {world.number}. {world.title}
              </text>
              <text
                x={point.x}
                y={above ? point.y - 26 : point.y + 74}
                textAnchor="middle"
                fontSize="12.5"
                fill="#8a6f5c"
              >
                {world.planned ? 'Questline in gemeinsamer Planung' : world.subtitle}
              </text>
            </g>
          )
        })}
        {stations.length > 0 && (
          <g style={{ transform: `translate(${player.x}px, ${player.y}px)`, transition: 'transform 0.8s ease' }}>
            <circle r="15" fill="#c9a45c" stroke="#fdf6ee" strokeWidth="4" />
            <circle r="5" fill="#fdf6ee" />
          </g>
        )}
        {stations.length > 0 && (
          <text x={stations[0].x} y={stations[0].y + 100} textAnchor="middle" fontSize="14" fill="#8a6f5c" fontStyle="italic">
            START · 28.12.2026
          </text>
        )}
      </svg>
      <div className="map-footer">
        <p className="map-progress-text">
          Gesamtfortschritt: <strong>{progress.percent} %</strong> ({progress.done} von {progress.total} Hauptmissionen)
        </p>
        <button type="button" className="finale-button" onClick={onOpenFinale}>
          ✨ Finale-Vorschau: READY FOR 2027!
        </button>
      </div>
    </div>
  )
}
