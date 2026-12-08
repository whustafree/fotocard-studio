import { expect, test } from '@playwright/test'

test('la app carga y navega entre secciones', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'FotoCard Studio' })).toBeVisible()

  await page.getByRole('button', { name: 'Editor', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Plantillas' })).toBeVisible()
  await expect(page.getByText('Clásica')).toBeVisible()

  await page.getByRole('button', { name: 'Hoja de impresión' }).click()
  await expect(page.getByRole('heading', { name: 'Configuración de la hoja' })).toBeVisible()
  await expect(page.getByText('6 tarjeta(s) por hoja')).toBeVisible()
  await expect(page.getByText('Hoja de impresión · 210 × 297 mm')).toBeVisible()
})

test('la calibración compensa el reverso según el borde de re-alimentación', async ({ page }) => {
  await page.goto('/')

  await page.getByLabel('Desplazamiento dx').fill('0.8')
  await page.getByLabel('Desplazamiento dy').fill('-0.4')
  await expect(page.getByText(/Kx = 0\.80 mm/)).toBeVisible()
  await expect(page.getByText(/Ky = 0\.40 mm/)).toBeVisible()

  await page.getByText('Borde corto', { exact: true }).click()
  await expect(page.getByText(/Kx = -0\.80 mm/)).toBeVisible()
  await expect(page.getByText(/Ky = -0\.40 mm/)).toBeVisible()
})

test('exporta el PDF de calibración', async ({ page }) => {
  await page.goto('/')
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Guardar PDF de calibración' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('calibracion-long.pdf')
})
