/**
 * Qué hace la pantalla de rescate cuando el celular pide una pantalla que no
 * tiene guardada y la red no contesta.
 *
 * **El usuario no se entera de nada.** Antes mostraba un cartel con un botón
 * «Ir al inicio». Pasó el 2026-11-26: con el Wi-Fi de casa, un microcorte justo
 * al abrir la app desde el ícono (Android reabrió la última pantalla, que
 * necesita internet) dejó al usuario frente a ese cartel sin motivo. Ahora va
 * sola y al instante al inicio, que está guardado y decide: con señal, Salidas;
 * sin señal, Circuitos.
 *
 * **Única excepción: que lo que faltó sea el inicio mismo.** Ahí no hay a dónde
 * ir —mandarlo al inicio sería dar vueltas en círculo— y se muestra el cartel.
 *
 * Esto corre como un guion escrito dentro de la página, antes de que se dibuje
 * nada y sin esperar al código de la app: si ese código tampoco estuviera
 * guardado, igual funciona.
 */

/** La clase que se le pone a la página mientras se va al inicio, para que el cartel no se asome. */
export const CLASE_YENDO_AL_INICIO = "yendo-al-inicio";

/** Si la pantalla que faltó no es el inicio, se va al inicio. Si es el inicio, se queda y muestra el cartel. */
export function hayQueIrAlInicio(direccion: string): boolean {
  return direccion !== "/" && direccion !== "";
}

export const GUION_DEL_RESCATE = `(function(){try{var d=window.location.pathname;if(d!=="/"&&d!==""){document.documentElement.classList.add("${CLASE_YENDO_AL_INICIO}");window.location.replace("/");}}catch(e){}})();`;

export const ESTILOS_DEL_RESCATE = `.${CLASE_YENDO_AL_INICIO} [data-rescate]{visibility:hidden}`;
