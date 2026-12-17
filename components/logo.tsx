/* The source logo is a 1600×1600 square with the wordmark centered; this crops to the wordmark. */
const SOURCE = 1600
const MARK = { left: 270, top: 578, width: 1050, height: 500 }

export function Logo({ width = 120 }: { width?: number }) {
  const scale = width / MARK.width
  return (
    <span
      className="relative block overflow-hidden"
      style={{ width, height: MARK.height * scale }}
    >
      <img
        src="/images/thg-logo.png"
        alt="THG Veículos"
        width={SOURCE * scale}
        height={SOURCE * scale}
        className="absolute max-w-none"
        style={{ left: -MARK.left * scale, top: -MARK.top * scale }}
      />
    </span>
  )
}
