import { useState } from 'react'
import { CalibrationPage } from './pages/CalibrationPage'
import { EditorPage } from './pages/EditorPage'
import { SheetPage } from './pages/SheetPage'
import type { CardFlip, OffsetMm } from './core/registration/compensate'
import type { RefeedEdge } from './core/registration/duplex'

type Tab = 'calibracion' | 'editor' | 'hoja'

export default function App() {
  const [tab, setTab] = useState<Tab>('calibracion')
  const [edge, setEdge] = useState<RefeedEdge>('long')
  const [offset, setOffset] = useState<OffsetMm>({ dx: 0, dy: 0 })
  const [cardFlip, setCardFlip] = useState<CardFlip>('horizontal')

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>FotoCard Studio</h1>
          <p className="subtitle">
            Fotocards K-pop · 54×86 mm · impresión a doble cara alineada
          </p>
        </div>
        <nav className="tabs" aria-label="Secciones">
          <button
            type="button"
            className={tab === 'calibracion' ? 'tab active' : 'tab'}
            onClick={() => setTab('calibracion')}
          >
            Calibración
          </button>
          <button
            type="button"
            className={tab === 'editor' ? 'tab active' : 'tab'}
            onClick={() => setTab('editor')}
          >
            Editor
          </button>
          <button
            type="button"
            className={tab === 'hoja' ? 'tab active' : 'tab'}
            onClick={() => setTab('hoja')}
          >
            Hoja de impresión
          </button>
        </nav>
      </header>
      <main>
        {tab === 'calibracion' && (
          <CalibrationPage
            edge={edge}
            onEdgeChange={setEdge}
            offset={offset}
            onOffsetChange={setOffset}
          />
        )}
        {tab === 'editor' && <EditorPage />}
        {tab === 'hoja' && (
          <SheetPage
            edge={edge}
            offset={offset}
            cardFlip={cardFlip}
            onCardFlipChange={setCardFlip}
          />
        )}
      </main>
    </div>
  )
}
