import { useEffect, useRef, useState } from 'react'
import { BrowserMultiFormatReader, type IScannerControls } from '@zxing/browser'
import { ActionButton } from './ActionButton'

interface Props {
  onDetected: (isbn: string) => void
  onClose: () => void
}

/** Escanea el código de barras (EAN-13 = ISBN) con la cámara trasera. */
export function IsbnScanner({ onDetected, onClose }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const controlsRef = useRef<IScannerControls | null>(null)
  const doneRef = useRef(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const reader = new BrowserMultiFormatReader()
    let cancelled = false

    reader
      .decodeFromConstraints(
        { video: { facingMode: 'environment' } },
        videoRef.current!,
        (result, _err, controls) => {
          controlsRef.current = controls
          if (cancelled || doneRef.current || !result) return
          const code = result.getText().replace(/[^0-9Xx]/g, '')
          // EAN-13 de libros: 978/979. Aceptamos también ISBN-10 (10 dígitos).
          if (code.length === 13 || code.length === 10) {
            doneRef.current = true
            controls.stop()
            onDetected(code)
          }
        },
      )
      .catch((err: unknown) => {
        if (cancelled) return
        const name = (err as { name?: string }).name
        setError(
          name === 'NotAllowedError'
            ? 'Permiso de cámara denegado. Actívalo en el navegador para escanear.'
            : 'No se pudo abrir la cámara en este dispositivo.',
        )
      })

    return () => {
      cancelled = true
      controlsRef.current?.stop()
    }
  }, [onDetected])

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/70 p-4" onClick={onClose}>
      <div className="w-full max-w-sm rounded-2xl bg-paper p-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <h2 className="mb-2 font-serif text-lg font-semibold text-ink">Escanear ISBN</h2>
        {error ? (
          <p className="py-6 text-center text-sm text-red-600">{error}</p>
        ) : (
          <>
            <div className="relative overflow-hidden rounded-lg bg-black">
              <video ref={videoRef} className="aspect-[3/4] w-full object-cover" muted playsInline />
              <div className="pointer-events-none absolute inset-x-6 top-1/2 h-0.5 -translate-y-1/2 bg-red-500/80" />
            </div>
            <p className="mt-2 text-center text-xs text-muted">
              Apunta al código de barras de la contraportada.
            </p>
          </>
        )}
        <ActionButton onClick={onClose} className="mt-3 w-full py-2 text-sm">
          Cancelar
        </ActionButton>
      </div>
    </div>
  )
}
