import type { BookStatus } from '../types/book'
import { Icon, type IconName } from './Icon'

export type Tab = BookStatus | 'collection' | 'stats'

export const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'to_read', label: 'Por leer', icon: 'books' },
  { id: 'read', label: 'Leídos', icon: 'check' },
  { id: 'want_to_buy', label: 'Quiero comprar', icon: 'cart' },
  { id: 'collection', label: 'Colección', icon: 'library' },
  { id: 'stats', label: 'Stats', icon: 'chart' },
]

interface Props {
  active: Tab
  onChange: (tab: Tab) => void
  counts: Partial<Record<Tab, number>>
}

export function Tabs({ active, onChange, counts }: Props) {
  return (
    <nav className="flex gap-1 overflow-x-auto">
      {TABS.map((tab) => {
        const isActive = active === tab.id
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              isActive ? 'bg-shelf text-paper shadow-book' : 'text-ink/70 hover:bg-ink/5'
            }`}
          >
            <Icon name={tab.icon} />
            <span>{tab.label}</span>
            {counts[tab.id] !== undefined && (
              <span
                className={`rounded-full px-1.5 text-xs ${
                  isActive ? 'bg-paper/20' : 'bg-ink/10'
                }`}
              >
                {counts[tab.id]}
              </span>
            )}
          </button>
        )
      })}
    </nav>
  )
}
