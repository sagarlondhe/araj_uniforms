const MAX_IMAGE_BYTES = 5 * 1024 * 1024

export function validateImageDataUrl(image) {
  if (typeof image !== 'string') return { valid: false, reason: 'invalid' }

  const match = image.match(/^data:image\/(?:png|jpe?g|gif|webp);base64,([A-Za-z0-9+/]+={0,2})$/i)
  if (!match) return { valid: false, reason: 'invalid' }
  if (Buffer.byteLength(match[1], 'base64') > MAX_IMAGE_BYTES) {
    return { valid: false, reason: 'too-large' }
  }

  return { valid: true }
}

export function parseImageDimension(value) {
  if (value === undefined) return undefined
  if (typeof value !== 'string' && typeof value !== 'number') return null

  const dimension = Number(value)
  return Number.isInteger(dimension) && dimension > 0 && dimension <= 4096
    ? dimension
    : null
}
