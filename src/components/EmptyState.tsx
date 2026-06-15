interface Props {
  text: string
}

export function EmptyState({ text }: Props) {
  return (
    <div className="rounded-xl border-2 border-dashed border-muted/30 px-6 py-12 text-center">
      <p className="font-serif text-muted">{text}</p>
    </div>
  )
}
