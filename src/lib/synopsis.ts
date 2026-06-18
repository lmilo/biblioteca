// Sinopsis de un libro vía Google Books (gratis, sin API key). Sus descripciones
// son bastante mejores que las de Open Library. Se usa al mostrar un libro y,
// sobre todo, en la página pública de "compartir".

interface SynopsisQuery {
  isbn?: string | null
  title?: string | null
  author?: string | null
}

interface GoogleVolume {
  volumeInfo?: { description?: string }
}

async function fetchDescription(q: string, signal?: AbortSignal): Promise<string | null> {
  const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=5&langRestrict=es`
  const res = await fetch(url, { signal })
  if (!res.ok) return null
  const data: { items?: GoogleVolume[] } = await res.json()
  const withDesc = data.items?.find((v) => v.volumeInfo?.description)
  return withDesc?.volumeInfo?.description ?? null
}

/** Devuelve la sinopsis o null. Prioriza ISBN; cae a título + autor. */
export async function getSynopsis(q: SynopsisQuery, signal?: AbortSignal): Promise<string | null> {
  try {
    if (q.isbn?.trim()) {
      const byIsbn = await fetchDescription(`isbn:${q.isbn.trim()}`, signal)
      if (byIsbn) return byIsbn
    }
    if (q.title?.trim()) {
      const author = q.author?.trim() ? ` inauthor:${q.author.trim()}` : ''
      return await fetchDescription(`intitle:${q.title.trim()}${author}`, signal)
    }
    return null
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err
    return null
  }
}
