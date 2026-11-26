import { MarcaDeAppLista } from "@/components/armazon/marca-de-app-lista";
import { ESTILOS_DEL_RESCATE, GUION_DEL_RESCATE } from "@/lib/pwa/rescate";

/**
 * La pantalla de rescate: el celular la usa cuando se pide una pantalla que no
 * está guardada y la red no contesta.
 *
 * **El usuario no la ve.** El guion de abajo corre antes de que se dibuje nada
 * y lo lleva solo al inicio, que sí está guardado (ver `lib/pwa/rescate.ts`).
 *
 * El cartel queda solo para cuando lo que faltó es el inicio mismo: la app
 * nunca se abrió con señal o el celular borró todo lo guardado para hacer
 * lugar. Ahí no hay a dónde llevarlo.
 *
 * **Es la última red.** Si el cartel no se ve, el usuario se queda mirando
 * negro. Por eso avisa que está lista apenas se dibuja: sin ese aviso, la tapa
 * del arranque se queda encima y este texto no se lee nunca.
 */
export default function OfflinePage() {
  return (
    <main className="min-h-screen bg-fondo px-4 py-10 text-texto">
      <style dangerouslySetInnerHTML={{ __html: ESTILOS_DEL_RESCATE }} />
      <script dangerouslySetInnerHTML={{ __html: GUION_DEL_RESCATE }} />
      <MarcaDeAppLista />

      <section
        data-rescate
        className="mx-auto w-full max-w-md space-y-4 rounded-2xl border border-borde bg-superficie p-6 shadow-lg"
      >
        <h1 className="text-2xl font-bold">La app todavía no está lista para usar sin señal</h1>

        <p className="text-base leading-7 text-texto-suave">
          No hay conexión y en el celular no quedó nada guardado: la app nunca
          se abrió con señal, o el teléfono borró lo guardado para hacer lugar.
        </p>

        <p className="text-base leading-7 text-texto-suave">
          Abrí la app una vez con señal para que quede lista.
        </p>

        {/*
          Un link pelado a propósito, y es el único de la app. Acá la pantalla
          que está dibujada no es la de la dirección que se pidió, así que la
          navegación interna no tiene de dónde agarrarse. Un pedido nuevo, en
          cambio, vuelve a probar la red.
        */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a
          href="/"
          className="flex min-h-10 w-full items-center justify-center rounded-xl border border-acento-borde bg-acento px-4 text-sm font-semibold text-acento-texto"
        >
          Probar de nuevo
        </a>
      </section>
    </main>
  );
}
