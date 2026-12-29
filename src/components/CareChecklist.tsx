import { DAILY_CARE_GROUPS } from '../data/worlds'
import { useGame } from '../state/GameContext'
import { todayKey } from '../state/logic'

const ALL_CARE_ITEMS = DAILY_CARE_GROUPS.flatMap((group) => group.items)

interface CareChecklistProps {
  itemIds: string[]
  limit?: number
}

export function CareChecklist({ itemIds, limit }: CareChecklistProps) {
  const { state, toggleDailyCare } = useGame()
  const day = state.dailyCare[todayKey()] ?? {}
  const items = itemIds.flatMap((id) => {
    const item = ALL_CARE_ITEMS.find((entry) => entry.id === id)
    return item ? [item] : []
  })
  const visibleItems = state.lowEnergy
    ? items.filter((item) => day[item.id] !== true).slice(0, limit ?? 3)
    : typeof limit === 'number'
      ? items.slice(0, limit)
      : items

  if (visibleItems.length === 0) {
    return <p className="care-all-done">Deine ausgewählten Care-Punkte sind schon abgehakt. 💛</p>
  }

  return (
    <ul className="quest-steps care-checklist">
      {visibleItems.map((item) => (
        <li key={item.id}>
          <label className="step-label">
            <input
              type="checkbox"
              checked={day[item.id] === true}
              onChange={() => toggleDailyCare(item.id)}
            />
            <span className={day[item.id] ? 'step-done' : undefined}>{item.label}</span>
          </label>
        </li>
      ))}
    </ul>
  )
}
