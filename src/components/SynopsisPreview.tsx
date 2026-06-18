import { useState } from 'react'
import { getSynopsis } from '../lib/synopsis'

interface Props {
  isbn: string | null
  title: string
  author: string | null
}

/** Carga la sinopsis bajo demanda (Google Books) y la muestra colapsable. */
export function SynopsisPreview({ isbn, title, author }: Props) {
  const [text, setText] = useState<string | null>(null)
  const [state, setState] = useState<'idle' | 'loading' | 'empty' | 'done'>('idle')

  const load = async () => {
    setState('loading')
    const result = await getSynopsis({ isbn, title, author })
    setText(result)
    setState(result ? 'done' : 'empty')
  }

  if (!title.trim()) return null

  return (
    <div>
      {state === 'idle' && (
        <button
          type="button"
          onClick={load}
          className="text-sm font-medium text-shelf underline hover:text-shelf-dark"
        >
          Ver sinopsis (Google Books)
        </button>
      )}
      {state === 'loading' && <p className="text-sm text-muted">Buscando sinopsis…</p>}
      {state === 'empty' && (
        <p className="text-sm text-muted">No se encontró sinopsis para este libro.</p>
      )}
      {state === 'done' && text && (
        <p className="max-h-40 overflow-y-auto whitespace-pre-line rounded-md bg-paper p-3 text-sm leading-relaxed text-ink/80">
          {text}
        </p>
      )}
    </div>
  )
}
