interface Props {
  url: string | null
  title: string
  className?: string
}

/** Portada del libro; si no hay imagen, muestra un lomo con la inicial. */
export function BookCover({ url, title, className = '' }: Props) {
  if (url) {
    return (
      <img
        src={url}
        alt={`Portada de ${title}`}
        loading="lazy"
        className={`object-cover rounded shadow-book bg-paper ${className}`}
      />
    )
  }
  return (
    <div
      className={`flex items-center justify-center rounded shadow-book bg-gradient-to-br from-shelf to-shelf-dark text-paper font-serif ${className}`}
      aria-hidden
    >
      <span className="text-2xl">{title.charAt(0).toUpperCase()}</span>
    </div>
  )
}
