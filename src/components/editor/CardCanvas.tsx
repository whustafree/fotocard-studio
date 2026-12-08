import Konva from 'konva'
import { useEffect, useImperativeHandle, useRef, useState, type RefObject } from 'react'
import {
  Ellipse,
  Group,
  Image as KonvaImage,
  Layer as KonvaLayer,
  Line,
  Rect,
  Stage,
  Text,
  Transformer,
} from 'react-konva'
import type { ImageLayer, Layer, ShapeLayer, TextLayer } from '../../core/model/layers'
import { coverRect } from '../../core/geometry/fit'

/** Escala de pantalla: 6 px por mm (el arte mide 60×92 mm). */
export const MM_TO_PX = 6
const ART_W_MM = 60
const ART_H_MM = 92
const TRIM_INSET_MM = 3
const SAFE_INSET_MM = 6

export interface CardCanvasHandle {
  /** Exporta el arte a PNG a 300 DPI (sin guías ni transformador). */
  exportPng: () => string | null
}

interface CardCanvasProps {
  layers: Layer[]
  selectedId: string | null
  onSelect: (id: string | null) => void
  onChange: (id: string, patch: Partial<Layer>) => void
  assetUrls: ReadonlyMap<string, string>
  canvasRef: RefObject<CardCanvasHandle | null>
}

type ChangeFn = (id: string, patch: Partial<Layer>) => void

function useImage(url: string | undefined): HTMLImageElement | null {
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  useEffect(() => {
    if (!url) {
      setImage(null)
      return
    }
    const img = new window.Image()
    img.onload = () => setImage(img)
    img.src = url
    return () => {
      img.onload = null
    }
  }, [url])
  return image
}

/** Región de la imagen original que debe verse para cubrir el marco sin deformar. */
function coverCrop(
  image: HTMLImageElement,
  frame: { width: number; height: number },
): { x: number; y: number; width: number; height: number } {
  const imgW = image.naturalWidth || image.width
  const imgH = image.naturalHeight || image.height
  if (imgW <= 0 || imgH <= 0) return { x: 0, y: 0, width: 1, height: 1 }
  const cover = coverRect(frame, imgW / imgH)
  const scale = imgW / cover.width
  return {
    x: -cover.x * scale,
    y: -cover.y * scale,
    width: frame.width * scale,
    height: frame.height * scale,
  }
}

function ImageNode({
  layer,
  url,
  draggable,
  onChange,
}: {
  layer: ImageLayer
  url: string | undefined
  draggable: boolean
  onChange: ChangeFn
}) {
  const image = useImage(url)
  const nodeRef = useRef<Konva.Image>(null)

  useEffect(() => {
    const node = nodeRef.current
    if (!node || !image) return
    const filters: Konva.Filter[] = []
    if (layer.filters.brightness !== 0) {
      node.brightness(layer.filters.brightness)
      filters.push(Konva.Filters.Brighten)
    }
    if (layer.filters.contrast !== 0) {
      node.contrast(layer.filters.contrast * 100)
      filters.push(Konva.Filters.Contrast)
    }
    if (layer.filters.saturation !== 0) {
      node.saturation(layer.filters.saturation * 10)
      filters.push(Konva.Filters.HSL)
    }
    if (layer.filters.blurMm > 0) {
      node.blurRadius(layer.filters.blurMm * MM_TO_PX)
      filters.push(Konva.Filters.Blur)
    }
    node.filters(filters)
    if (filters.length > 0) {
      node.cache()
    } else {
      node.clearCache()
    }
    node.getLayer()?.batchDraw()
  }, [image, layer.filters])

  const frame = layer.frame
  const crop =
    image && frame.width > 0 && frame.height > 0 ? coverCrop(image, frame) : undefined
  return (
    <KonvaImage
      ref={nodeRef}
      id={`layer-${layer.id}`}
      image={image ?? undefined}
      {...(crop ? { crop } : {})}
      x={frame.x * MM_TO_PX}
      y={frame.y * MM_TO_PX}
      width={frame.width * MM_TO_PX}
      height={frame.height * MM_TO_PX}
      opacity={layer.opacity}
      rotation={layer.rotation}
      draggable={draggable}
      onDragEnd={(e) =>
        onChange(layer.id, {
          frame: { ...frame, x: e.target.x() / MM_TO_PX, y: e.target.y() / MM_TO_PX },
        })
      }
      onTransformEnd={(e) => {
        const node = e.target
        const scaleX = node.scaleX()
        const scaleY = node.scaleY()
        node.scaleX(1)
        node.scaleY(1)
        onChange(layer.id, {
          frame: {
            x: node.x() / MM_TO_PX,
            y: node.y() / MM_TO_PX,
            width: frame.width * scaleX,
            height: frame.height * scaleY,
          },
          rotation: node.rotation(),
        })
      }}
    />
  )
}

function TextNode({
  layer,
  draggable,
  onChange,
}: {
  layer: TextLayer
  draggable: boolean
  onChange: ChangeFn
}) {
  const frame = layer.frame
  return (
    <Text
      id={`layer-${layer.id}`}
      x={frame.x * MM_TO_PX}
      y={frame.y * MM_TO_PX}
      width={frame.width * MM_TO_PX}
      height={frame.height * MM_TO_PX}
      text={layer.text}
      fontSize={layer.fontSizeMm * MM_TO_PX}
      fontFamily={layer.fontFamily}
      fontStyle={layer.weight >= 600 ? 'bold' : 'normal'}
      fill={layer.color}
      align={layer.align}
      letterSpacing={layer.letterSpacingMm * MM_TO_PX}
      opacity={layer.opacity}
      rotation={layer.rotation}
      draggable={draggable}
      onDragEnd={(e) =>
        onChange(layer.id, {
          frame: { ...frame, x: e.target.x() / MM_TO_PX, y: e.target.y() / MM_TO_PX },
        })
      }
      onTransformEnd={(e) => {
        const node = e.target
        const scaleX = node.scaleX()
        const scaleY = node.scaleY()
        node.scaleX(1)
        node.scaleY(1)
        onChange(layer.id, {
          frame: {
            x: node.x() / MM_TO_PX,
            y: node.y() / MM_TO_PX,
            width: frame.width * scaleX,
            height: frame.height * scaleY,
          },
          rotation: node.rotation(),
        })
      }}
    />
  )
}

function ShapeNode({
  layer,
  draggable,
  onChange,
}: {
  layer: ShapeLayer
  draggable: boolean
  onChange: ChangeFn
}) {
  const frame = layer.frame
  const common = {
    id: `layer-${layer.id}`,
    x: frame.x * MM_TO_PX,
    y: frame.y * MM_TO_PX,
    opacity: layer.opacity,
    rotation: layer.rotation,
    draggable,
    stroke: layer.stroke,
    strokeWidth: layer.strokeWidthMm * MM_TO_PX,
    onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) =>
      onChange(layer.id, {
        frame: { ...frame, x: e.target.x() / MM_TO_PX, y: e.target.y() / MM_TO_PX },
      }),
    onTransformEnd: (e: Konva.KonvaEventObject<Event>) => {
      const node = e.target
      const scaleX = node.scaleX()
      const scaleY = node.scaleY()
      node.scaleX(1)
      node.scaleY(1)
      onChange(layer.id, {
        frame: {
          x: node.x() / MM_TO_PX,
          y: node.y() / MM_TO_PX,
          width: frame.width * scaleX,
          height: frame.height * scaleY,
        },
        rotation: node.rotation(),
      })
    },
  }

  if (layer.shape === 'ellipse') {
    return (
      <Ellipse
        {...common}
        x={(frame.x + frame.width / 2) * MM_TO_PX}
        y={(frame.y + frame.height / 2) * MM_TO_PX}
        radiusX={(frame.width / 2) * MM_TO_PX}
        radiusY={(frame.height / 2) * MM_TO_PX}
        fill={layer.fill}
      />
    )
  }
  if (layer.shape === 'line') {
    return (
      <Line
        {...common}
        points={[
          frame.x * MM_TO_PX,
          (frame.y + frame.height / 2) * MM_TO_PX,
          (frame.x + frame.width) * MM_TO_PX,
          (frame.y + frame.height / 2) * MM_TO_PX,
        ]}
      />
    )
  }
  return (
    <Rect
      {...common}
      width={frame.width * MM_TO_PX}
      height={frame.height * MM_TO_PX}
      fill={layer.fill}
      cornerRadius={layer.radiusMm * MM_TO_PX}
    />
  )
}

export function CardCanvas({
  layers,
  selectedId,
  onSelect,
  onChange,
  assetUrls,
  canvasRef,
}: CardCanvasProps) {
  const stageRef = useRef<Konva.Stage>(null)
  const trRef = useRef<Konva.Transformer>(null)
  const guidesRef = useRef<Konva.Group>(null)

  useImperativeHandle(
    canvasRef,
    () => ({
      exportPng: () => {
        const stage = stageRef.current
        if (!stage) return null
        guidesRef.current?.visible(false)
        trRef.current?.visible(false)
        stage.draw()
        const pixelRatio = 300 / 25.4 / MM_TO_PX
        const url = stage.toDataURL({ pixelRatio, mimeType: 'image/png' })
        guidesRef.current?.visible(true)
        trRef.current?.visible(true)
        stage.draw()
        return url
      },
    }),
    [],
  )

  useEffect(() => {
    const tr = trRef.current
    if (!tr) return
    const stage = tr.getStage()
    const node = selectedId && stage ? stage.findOne(`#layer-${selectedId}`) : null
    tr.nodes(node ? [node] : [])
    tr.getLayer()?.batchDraw()
  }, [selectedId, layers])

  return (
    <Stage
      ref={stageRef}
      width={ART_W_MM * MM_TO_PX}
      height={ART_H_MM * MM_TO_PX}
      className="card-stage"
      onMouseDown={(e) => {
        if (e.target === e.target.getStage()) onSelect(null)
      }}
    >
      <KonvaLayer>
        <Rect
          x={0}
          y={0}
          width={ART_W_MM * MM_TO_PX}
          height={ART_H_MM * MM_TO_PX}
          fill="#ffffff"
          listening={false}
        />
        <Group ref={guidesRef} listening={false}>
          <Rect
            x={TRIM_INSET_MM * MM_TO_PX}
            y={TRIM_INSET_MM * MM_TO_PX}
            width={(ART_W_MM - TRIM_INSET_MM * 2) * MM_TO_PX}
            height={(ART_H_MM - TRIM_INSET_MM * 2) * MM_TO_PX}
            stroke="#b0b6c2"
            dash={[4, 4]}
            strokeWidth={1}
          />
          <Rect
            x={SAFE_INSET_MM * MM_TO_PX}
            y={SAFE_INSET_MM * MM_TO_PX}
            width={(ART_W_MM - SAFE_INSET_MM * 2) * MM_TO_PX}
            height={(ART_H_MM - SAFE_INSET_MM * 2) * MM_TO_PX}
            stroke="#d6dae2"
            dash={[2, 4]}
            strokeWidth={1}
          />
        </Group>
        {layers
          .filter((layer) => layer.visible)
          .map((layer) => {
            const draggable = !layer.locked
            if (layer.type === 'image') {
              return (
                <ImageNode
                  key={layer.id}
                  layer={layer}
                  url={layer.assetId ? assetUrls.get(layer.assetId) : undefined}
                  draggable={draggable}
                  onChange={onChange}
                />
              )
            }
            if (layer.type === 'text') {
              return (
                <TextNode key={layer.id} layer={layer} draggable={draggable} onChange={onChange} />
              )
            }
            return (
              <ShapeNode key={layer.id} layer={layer} draggable={draggable} onChange={onChange} />
            )
          })}
        <Transformer ref={trRef} rotateEnabled />
      </KonvaLayer>
    </Stage>
  )
}
