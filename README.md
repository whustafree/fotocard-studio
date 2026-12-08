# FotoCard Studio

Editor e impresión de fotocards K-pop (54×86 mm) pensado para resolver el problema clásico de la doble cara: **cuando re-alimentas la hoja para imprimir el reverso, las dos caras no coinciden al cortar**.

## Qué hace

- **Calibración del reverso**: imprime una hoja con cruces en ambas caras, mide el desplazamiento (dx, dy) y el sistema compensa el arte del reverso automáticamente.
- **Hoja de impresión**: coloca tus fotocards en A4 o Letter con sangrado de 3 mm, zona segura y marcas de corte; el reverso se genera ya espejado y compensado.
- **Editor de tarjetas**: lienzo con capas (imagen, texto, forma), filtros de imagen, plantillas K-pop, proyecto guardable y exportación PNG a 300 DPI.
- **Salida PDF exacta en milímetros** (sin redondeos de píxeles) lista para imprimir al 100 %.

## Inicio rápido

```bash
npm install
npm run dev        # vista web en http://localhost:5173
npm run electron   # app de escritorio (requiere el binario de Electron)
```

Para resolver la desalineación, sigue [`docs/GUIA-CALIBRACION.md`](docs/GUIA-CALIBRACION.md).

## Scripts

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo (Vite) |
| `npm run build` | Compila la interfaz a `dist/renderer` |
| `npm run electron` | Abre la app de escritorio |
| `npm test` | Pruebas unitarias y de integración (Vitest) |
| `npm run test:coverage` | Cobertura con umbral del 80 % |
| `npm run typecheck` | TypeScript estricto (`tsc --noEmit`) |
| `npm run e2e` | Pruebas E2E (Playwright + Edge) |
| `npm run calibracion` | Genera `calibracion.pdf` por CLI |
| `npm run atlas` | Genera el atlas de impresión desde carpetas de imágenes |

## Cómo se garantiza la alineación

El reverso se imprime con esta cadena de transformaciones (en este orden):

```
Translate(K) ∘ MirrorSheet ∘ PlaceCell ∘ CardFlip
```

- `MirrorSheet`: espeja la hoja según cómo re-alimentaste (borde largo → espejo horizontal; borde corto → vertical).
- `CardFlip`: gira el arte dentro de la tarjeta para que el reverso coincida al girarla.
- `K = -A·ε`: compensación del desplazamiento medido `ε = (dx, dy)`. **El signo se invierte en el eje espejado** (por eso «a la derecha en el frente» puede implicar mover el reverso a la izquierda).

El núcleo puro (`src/core`) está cubierto por pruebas numéricas con tolerancia de 1e-6 mm, incluida la verificación inversa de que el punto impreso cae físicamente donde debe.

## Estructura

```
src/core/            Núcleo puro, sin React ni Electron (lo más testeado)
  registration/      Espejo dúplex, compensación y calibración
  layout/            Celdas de hoja, validación y marcas de corte
  export/            Comandos de dibujo + adaptadores PDF
  model/             Capas, plantillas y proyecto
src/components/      UI React (hoja y editor)
src/pages/           Calibración, Editor y Hoja de impresión
electron/            Proceso principal y preload seguro
tests/unit|integration|e2e
docs/                Guía de calibración y planes
```

## Seguridad (Electron)

- `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`.
- API mínima expuesta por `contextBridge` (solo guardar archivos).
- CSP estricta en producción; sin código remoto.
- Los proyectos cargados se validan antes de usarse.

## Limitaciones conocidas

- El PDF admite imágenes PNG y JPG (no WebP).
- La compensación es de traslación; si el desregistro tiene rotación, la hoja lo advierte indirectamente con el spread de las 9 cruces.
- Ajuste fino del registro por debajo de ~0.1 mm depende de la impresora.
