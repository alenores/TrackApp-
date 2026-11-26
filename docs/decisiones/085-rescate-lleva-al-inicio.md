# 085 — La pantalla de rescate lleva sola al inicio

**Fecha:** 2026-11-26 · **Estado:** vigente · Decisión de Ale.

## Problema

Al abrir la app desde el ícono, con el Wi-Fi de casa, apareció el cartel
«Esta pantalla no está en el celular» con un botón «Ir al inicio». Tocándolo,
todo andaba normal y no se pudo repetir.

Causa probable: Android había cerrado la app (hacía dos días que no se usaba) y
al abrirla reabrió la última pantalla, probablemente Salidas, que nunca se
guarda en el celular. Justo en ese segundo el Wi-Fi no contestó (microcorte o
teléfono recién despertando). Sin red y sin copia guardada, el motor offline
muestra la pantalla de rescate.

Ese cartel no le sirve a nadie: el inicio sí estaba guardado y funcionaba.

## Decisión

- La pantalla de rescate **no se muestra**: lleva al instante y **sin aviso** al
  inicio. El usuario no se tiene que enterar de nada.
- El inicio decide como siempre: con señal, Salidas; sin señal, Circuitos.
- **Única excepción:** si lo que faltó es el inicio mismo (la app nunca se abrió
  con señal, o el celular borró lo guardado), no hay a dónde ir. Ahí se muestra
  un cartel corto que pide abrir la app una vez con señal, con «Probar de nuevo».
- El salto corre como guion dentro de la página, antes de dibujar nada y sin
  depender del código de la app, y el cartel se esconde mientras salta.

## Auditoría de fuentes

- Leído en tiempo real: reglas del motor offline (`next.config.ts`), pantalla
  de rescate, tapa del arranque, `start_url` del manifiesto.
- Comprobado: versión de producción con el servidor apagado. Pedir Salidas sin
  red lleva al inicio guardado; sin inicio guardado aparece el cartel. Prueba
  automática `lib/pwa/rescate.test.ts`.
- Inferido: que Android reabrió la última pantalla y hubo un microcorte (no se
  pudo reproducir en el celular de Ale).
- Pendiente de verificación: probarlo en el celular real en modo avión.
