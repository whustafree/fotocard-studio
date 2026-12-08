# Guía de calibración de la doble cara

Objetivo: que el **reverso** de tus fotocards quede exactamente detrás del frente al cortar, aunque re-alimentes la hoja a mano.

## Antes de empezar

- Usa **la misma impresora y la misma tanda de papel** que usarás para el trabajo final.
- Desactiva **«Ajustar a la página»** o cualquier escalado en el diálogo de impresión. Escala **100 %**.
- No es necesario imprimir en color: es más barato en escala de grises.

## Paso 1 · Elige cómo re-alimentas la hoja

En la pestaña **Calibración**:

- **Borde largo**: volteas la hoja por el lado largo (como una página de libro).
- **Borde corto**: volteas la hoja por el lado corto (como un calendario).
- **Sin volteo**: el reverso entra en la misma orientación.

Si no sabes cuál es: imprime una hoja de prueba con una flecha «↑ ARRIBA» en el frente y mira cómo sale el reverso.

## Paso 2 · Imprime la hoja de calibración

1. Pulsa **Guardar PDF de calibración**.
2. Imprime la **página 1 (FRENTE)**.
3. Re-alimenta la hoja **exactamente como lo harás con las fotocards**.
4. Imprime la **página 2 (REVERSO)** sobre la misma hoja.

La hoja tiene 9 cruces en cada cara, identificadas (c0…c8), una regla de 100 mm y el aviso de escala.

> La hoja de calibración **nunca** aplica compensación: mide el error real.

## Paso 3 · Mide el desplazamiento

1. Pon la hoja contra una ventana o una luz para ver las dos caras superpuestas.
2. Alinea una cruz del frente (c4, el centro, es la más cómoda) con su correspondiente del reverso.
3. Mide con una regla:
   - **dx**: cuánto está el reverso a la **derecha** del frente (positivo si a la derecha).
   - **dy**: cuánto está el reverso **más abajo** (positivo si más abajo).
4. Repite con varias cruces. Si el desplazamiento cambia mucho entre esquinas (más de ~0.5 mm), la hoja está torcida o el papel deriva: repite con otra hoja.

Introduce los valores en **Desplazamiento dx / dy** (paso 0.1 mm).

## Paso 4 · Verifica la compensación

En la vista **Superponer** de la hoja de calibración, las cruces del reverso (55 % de opacidad) deben caer sobre las del frente.

Fíjate en el resumen:

```
Kx = ... mm · Ky = ... mm
```

Con borde largo (espejo horizontal), **el signo de Kx es el opuesto a dx**; con borde corto, el opuesto a dy. Es normal: el reverso se imprime espejado.

## Paso 5 · Imprime tus fotocards

1. Ve a **Hoja de impresión**.
2. Carga las imágenes de frente y reverso de cada tarjeta.
3. Revisa la vista **Superponer**.
4. Pulsa **Guardar PDF de impresión** e imprime la página 1, re-alimenta y la página 2.

## Si algo no cuadra

| Síntoma | Causa probable | Solución |
|---|---|---|
| El reverso queda corrido varios mm | dx/dy mal medidos o signo invertido | Vuelve a medir con la cruz central |
| El reverso sale girado | Borde equivocado (largo vs corto) | Cambia el modo y recalibra |
| Pequeño desplazamiento residual variable | Deriva del papel o giro de la hoja | Usa varias cruces, misma tanda de papel, una sola sesión de impresión |
| Todo sale más grande/pequeño | El driver escaló | Desactiva «Ajustar a la página»; verifica la regla de 100 mm |
| El texto del reverso sale espejado | Es correcto si se ve por transparencia | Al voltear la tarjeta terminada se lee bien |
