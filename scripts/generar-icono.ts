/**
 * Genera build/icon.png (512×512) rasterizando un SVG con Edge/Chromium.
 * Uso: npx tsx scripts/generar-icono.ts
 */
import { mkdir } from 'node:fs/promises'
import { chromium } from '@playwright/test'

const SVG = `
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1b1e28"/>
      <stop offset="1" stop-color="#0b0d12"/>
    </linearGradient>
    <linearGradient id="photo" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffb3d1"/>
      <stop offset="0.45" stop-color="#ff5c8a"/>
      <stop offset="1" stop-color="#a06bff"/>
    </linearGradient>
    <clipPath id="photoClip">
      <rect x="172" y="122" width="168" height="244" rx="10"/>
    </clipPath>
  </defs>

  <rect width="512" height="512" rx="112" fill="url(#bg)"/>

  <rect x="156" y="104" width="200" height="304" rx="20" fill="#ffffff"/>

  <rect x="172" y="122" width="168" height="244" rx="10" fill="url(#photo)"/>

  <g clip-path="url(#photoClip)">
    <circle cx="256" cy="232" r="44" fill="#ffffff" opacity="0.9"/>
    <path d="M 176 366 Q 256 290 336 366 L 336 380 L 176 380 Z" fill="#ffffff" opacity="0.9"/>
  </g>

  <path d="M256 362 c-12 -14 -30 -9 -30 5 c0 12 16 21 30 32 c14 -11 30 -20 30 -32 c0 -14 -18 -19 -30 -5 z" fill="#ff5c8a"/>

  <path d="M 106 128 l 6 16 l 16 6 l -16 6 l -6 16 l -6 -16 l -16 -6 l 16 -6 z" fill="#ffd1e3"/>
  <path d="M 402 296 l 5 13 l 13 5 l -13 5 l -5 13 l -5 -13 l -13 -5 l 13 -5 z" fill="#d9c4ff"/>
  <circle cx="408" cy="140" r="7" fill="#ff8ab3"/>
  <circle cx="112" cy="356" r="6" fill="#b48aff"/>
</svg>`

await mkdir('build', { recursive: true })
const browser = await chromium.launch({ channel: 'msedge' })
const page = await browser.newPage({ viewport: { width: 512, height: 512 } })
await page.setContent(
  `<html><body style="margin:0;background:transparent">${SVG}</body></html>`,
)
await page.screenshot({ path: 'build/icon.png', omitBackground: true })
await browser.close()
console.log('Icono generado: build/icon.png')
