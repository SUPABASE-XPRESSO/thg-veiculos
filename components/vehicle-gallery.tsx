'use client'

import { useState } from 'react'
import type { VehiclePhoto } from '@/lib/vehicle-photos'

type Props = {
  title: string
  coverImage: string
  photos: VehiclePhoto[]
}

export function VehicleGallery({ title, coverImage, photos }: Props) {
  const images = [
    ...(coverImage ? [{ url: coverImage, pathname: 'cover' }] : []),
    ...photos,
  ]
  const [selectedUrl, setSelectedUrl] = useState(images[0]?.url ?? '')
  const selectedImage = images.find((image) => image.url === selectedUrl) ?? images[0]

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-hidden rounded-lg border bg-muted">
        <img
          src={selectedImage?.url || '/placeholder.svg'}
          alt={`${title}${images.length > 1 ? ` — foto ${images.findIndex((image) => image.url === selectedImage?.url) + 1} de ${images.length}` : ''}`}
          className="aspect-[4/3] size-full object-cover"
        />
      </div>
      {images.length > 1 && (
        <div role="group" className="grid grid-cols-4 gap-3 sm:grid-cols-6 lg:grid-cols-8" aria-label={`Fotos de ${title}`}>
          {images.map((image, index) => (
            <button
              key={image.pathname}
              type="button"
              aria-label={`Exibir foto ${index + 1} de ${images.length}`}
              aria-pressed={image.url === selectedImage?.url}
              onClick={() => setSelectedUrl(image.url)}
              className={`overflow-hidden rounded-md border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${image.url === selectedImage?.url ? 'border-primary' : 'border-border hover:border-foreground/50'}`}
            >
              <img
                src={image.url}
                alt=""
                aria-hidden="true"
                className="aspect-[4/3] size-full object-cover"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
