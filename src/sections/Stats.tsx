import { useMemo } from 'react'
import type { Book } from '../types/book'
import { EmptyState } from '../components/EmptyState'

interface Props {
  books: Book[]
}

function topCounts(values: (string | null)[], limit: number): [string, number][] {
  const counts = new Map<string, number>()
  for (const v of values) {
    if (!v) continue
    counts.set(v, (counts.get(v) ?? 0) + 1)
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit)
}

/** Barra horizontal simple (sin librerías de charts). */
function Bar({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0
  return (
    <div className="flex items-center gap-2">
      <span className="w-28 shrink-0 truncate text-sm text-ink/80" title={label}>
        {label}
      </span>
      <div className="h-4 flex-1 overflow-hidden rounded bg-shelf/10">
        <div className="h-full rounded bg-shelf" style={{ width: `${pct}%` }} />
      </div>
      <span className="w-6 shrink-0 text-right text-sm font-medium text-ink">{value}</span>
    </div>
  )
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl bg-card p-4 shadow-book">
      <h3 className="mb-3 font-serif text-base font-semibold text-shelf">{title}</h3>
      {children}
    </section>
  )
}

export function Stats({ books }: Props) {
  const stats = useMemo(() => {
    const owned = books.filter((b) => b.status !== 'want_to_buy')
    const read = books.filter((b) => b.status === 'read')

    const byYear = new Map<string, number>()
    for (const b of read) {
      const year = b.finished_at ? b.finished_at.slice(0, 4) : 'Sin fecha'
      byYear.set(year, (byYear.get(year) ?? 0) + 1)
    }
    const years = [...byYear.entries()].sort((a, b) => a[0].localeCompare(b[0]))

    const ratings = [5, 4, 3, 2, 1].map(
      (r) => [r, read.filter((b) => b.rating === r).length] as [number, number],
    )

    return {
      total: owned.length,
      read: read.length,
      toRead: books.filter((b) => b.status === 'to_read').length,
      wantToBuy: books.filter((b) => b.status === 'want_to_buy').length,
      sagas: new Set(owned.map((b) => b.saga_name).filter(Boolean)).size,
      years,
      ratings,
      topAuthors: topCounts(owned.map((b) => b.author), 5),
      topPublishers: topCounts(owned.map((b) => b.publisher), 5),
    }
  }, [books])

  if (books.length === 0) {
    return <EmptyState text="Aún no hay datos. Agrega y marca libros como leídos para ver tus estadísticas." />
  }

  const metrics = [
    { label: 'En la biblioteca', value: stats.total },
    { label: 'Leídos', value: stats.read },
    { label: 'Por leer', value: stats.toRead },
    { label: 'Por comprar', value: stats.wantToBuy },
    { label: 'Sagas', value: stats.sagas },
  ]

  const maxYear = Math.max(1, ...stats.years.map(([, n]) => n))
  const maxRating = Math.max(1, ...stats.ratings.map(([, n]) => n))

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-xl bg-card p-3 text-center shadow-book">
            <div className="font-serif text-2xl font-semibold text-shelf">{m.value}</div>
            <div className="text-xs text-muted">{m.label}</div>
          </div>
        ))}
      </div>

      {stats.read > 0 && (
        <>
          <Card title="Leídos por año">
            <div className="space-y-1.5">
              {stats.years.map(([year, n]) => (
                <Bar key={year} label={year} value={n} max={maxYear} />
              ))}
            </div>
          </Card>

          <Card title="Cómo los califiqué">
            <div className="space-y-1.5">
              {stats.ratings.map(([r, n]) => (
                <Bar key={r} label={'★'.repeat(r)} value={n} max={maxRating} />
              ))}
            </div>
          </Card>
        </>
      )}

      {stats.topAuthors.length > 0 && (
        <Card title="Autores con más libros">
          <div className="space-y-1.5">
            {stats.topAuthors.map(([author, n]) => (
              <Bar key={author} label={author} value={n} max={stats.topAuthors[0][1]} />
            ))}
          </div>
        </Card>
      )}

      {stats.topPublishers.length > 0 && (
        <Card title="Editoriales con más libros">
          <div className="space-y-1.5">
            {stats.topPublishers.map(([pub, n]) => (
              <Bar key={pub} label={pub} value={n} max={stats.topPublishers[0][1]} />
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
