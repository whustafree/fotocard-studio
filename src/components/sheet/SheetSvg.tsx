import type { DrawCommand, DrawPage } from '../../core/export/drawCommands'
import type { SizeMm } from '../../core/model/types'

interface SheetSvgProps {
  sheet: SizeMm
  pages: DrawPage[]
  assetUrls: ReadonlyMap<string, string>
  label: string
  /** Muestra la hoja a tamaño real (96 px por pulgada) con scroll. */
  realSize?: boolean
}

/** px CSS por mm a 96 DPI (tamaño físico real en pantalla estándar). */
const PX_PER_MM_96DPI = 96 / 25.4

function Command({
  cmd,
  assetUrls,
}: {
  cmd: DrawCommand
  assetUrls: ReadonlyMap<string, string>
}) {
  switch (cmd.kind) {
    case 'line':
      return (
        <line
          x1={cmd.segment.x1}
          y1={cmd.segment.y1}
          x2={cmd.segment.x2}
          y2={cmd.segment.y2}
          stroke="#1c1f26"
          strokeWidth={cmd.widthMm}
        />
      )
    case 'cross': {
      const h = cmd.sizeMm / 2
      return (
        <g stroke="#1c1f26" strokeWidth={cmd.widthMm}>
          <line x1={cmd.center.x - h} y1={cmd.center.y} x2={cmd.center.x + h} y2={cmd.center.y} />
          <line x1={cmd.center.x} y1={cmd.center.y - h} x2={cmd.center.x} y2={cmd.center.y + h} />
        </g>
      )
    }
    case 'ruler':
      return (
        <g stroke="#1c1f26" strokeWidth={cmd.widthMm} fill="#1c1f26">
          <line
            x1={cmd.start.x}
            y1={cmd.start.y}
            x2={cmd.start.x + cmd.lengthMm}
            y2={cmd.start.y}
          />
          <line
            x1={cmd.start.x}
            y1={cmd.start.y - 2}
            x2={cmd.start.x}
            y2={cmd.start.y + 2}
          />
          <line
            x1={cmd.start.x + cmd.lengthMm}
            y1={cmd.start.y - 2}
            x2={cmd.start.x + cmd.lengthMm}
            y2={cmd.start.y + 2}
          />
          <text
            x={cmd.start.x + cmd.lengthMm / 2}
            y={cmd.start.y + 3.5}
            fontSize={2.6}
            stroke="none"
            textAnchor="middle"
          >
            {cmd.lengthMm} mm
          </text>
        </g>
      )
    case 'text': {
      const anchor = cmd.anchor === 'middle' ? 'middle' : 'start'
      return (
        <text
          x={cmd.position.x}
          y={cmd.position.y}
          fontSize={cmd.sizeMm}
          textAnchor={anchor}
          dominantBaseline="hanging"
          fill="#1c1f26"
          transform={
            cmd.mirrored
              ? `translate(${cmd.position.x * 2}, 0) scale(-1, 1)`
              : undefined
          }
        >
          {cmd.text}
        </text>
      )
    }
    case 'image': {
      const url = assetUrls.get(cmd.assetId)
      if (!url) {
        return (
          <rect
            x={cmd.rect.x}
            y={cmd.rect.y}
            width={cmd.rect.width}
            height={cmd.rect.height}
            fill="none"
            stroke="#9aa3b2"
            strokeWidth={0.3}
            strokeDasharray="1.5 1.5"
          />
        )
      }
      const t = `translate(${cmd.rect.x + (cmd.flipH ? cmd.rect.width : 0)}, ${
        cmd.rect.y + (cmd.flipV ? cmd.rect.height : 0)
      }) scale(${cmd.flipH ? -1 : 1}, ${cmd.flipV ? -1 : 1})`
      const preserveAspectRatio =
        cmd.fit === 'cover' ? 'xMidYMid slice' : cmd.fit === 'contain' ? 'xMidYMid meet' : 'none'
      return (
        <image
          href={url}
          x={0}
          y={0}
          width={cmd.rect.width}
          height={cmd.rect.height}
          transform={t}
          preserveAspectRatio={preserveAspectRatio}
        />
      )
    }
  }
}

/** Vista previa SVG en milímetros, idéntica a lo que se exporta al PDF. */
export function SheetSvg({ sheet, pages, assetUrls, label, realSize = false }: SheetSvgProps) {
  return (
    <figure className="sheet-figure">
      <div className={realSize ? 'sheet-scroll' : 'sheet-frame'}>
        <svg
          className="sheet-svg"
          viewBox={`0 0 ${sheet.width} ${sheet.height}`}
          role="img"
          aria-label={label}
          style={{
            aspectRatio: `${sheet.width} / ${sheet.height}`,
            width: realSize ? `${sheet.width * PX_PER_MM_96DPI}px` : '100%',
            maxWidth: realSize ? 'none' : `calc(72vh * ${sheet.width / sheet.height})`,
          }}
        >
          <rect x={0} y={0} width={sheet.width} height={sheet.height} fill="#ffffff" />
          {pages.map((page, pi) => (
            <g key={page.label} opacity={pages.length > 1 && pi > 0 ? 0.55 : 1}>
              {page.commands.map((cmd, ci) => (
                <Command key={`${pi}-${ci}`} cmd={cmd} assetUrls={assetUrls} />
              ))}
            </g>
          ))}
        </svg>
      </div>
      <figcaption className="sheet-caption">
        {label} · {sheet.width} × {sheet.height} mm{realSize ? ' · tamaño real' : ''}
      </figcaption>
    </figure>
  )
}
