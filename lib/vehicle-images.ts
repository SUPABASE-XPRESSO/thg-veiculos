export const MAX_VEHICLE_IMAGES = 8
export const MAX_VEHICLE_IMAGE_SIZE_BYTES = 4 * 1024 * 1024
export const VEHICLE_IMAGE_CONTENT_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const

export function getVehicleImages(value: string | null | undefined): string[] {
  if (!value) return []

  try {
    const parsed: unknown = JSON.parse(value)
    if (Array.isArray(parsed)) {
      return parsed
        .filter((url): url is string => typeof url === 'string' && url.length > 0 && url.length <= 2048)
        .slice(0, MAX_VEHICLE_IMAGES)
    }
  } catch {
    // Existing records store a single URL rather than a JSON array.
  }

  return [value]
}

export function isVehicleImageUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return (
      url.protocol === 'https:' &&
      url.hostname.endsWith('.public.blob.vercel-storage.com') &&
      url.pathname.startsWith('/veiculos/')
    )
  } catch {
    return false
  }
}
