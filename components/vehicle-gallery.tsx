'use client'

import { useState } from 'react'

export function VehicleGallery({ images, title }: { images: string[]; title: string }) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const currentImage = images[selectedIndex] ?? '/placeholder.svg'

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-hidden rounded-lg border bg-muted">
        <img
          src={currentImage}
          alt={`${title} — foto ${images.length ? selectedIndex + 1 : 1} de ${images.length || 1}`}
          className="aspect-[4/3] size-full object-cover"
        />
      </div>
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-8" aria-label={`Galeria com ${images.length} fotos`}>
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              aria-label={`Ver foto ${index + 1} de ${images.length}`}
              aria-pressed={selectedIndex === index}
              onClick={() => setSelectedIndex(index)}
              className={`overflow-hidden rounded-md border-2 bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                selectedIndex === index ? 'border-primary' : 'border-transparent'
              }`}
            >
              <img src={image} alt="" className="aspect-[4/3] size-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        Foto {images.length ? selectedIndex + 1 : 1} de {images.length || 1}
      </p>
    </div>
  )
}
