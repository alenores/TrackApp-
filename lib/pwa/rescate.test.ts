import { describe, expect, it, vi } from "vitest";
import { CLASE_YENDO_AL_INICIO, GUION_DEL_RESCATE, hayQueIrAlInicio } from "./rescate";

/** Corre el guion tal como va escrito en la página, con un navegador de mentira. */
function correrElGuion(direccion: string) {
  const replace = vi.fn();
  const clases = new Set<string>();
  const ventana = { location: { pathname: direccion, replace } };
  const documento = { documentElement: { classList: { add: (c: string) => clases.add(c) } } };
  new Function("window", "document", GUION_DEL_RESCATE)(ventana, documento);
  return { replace, clases };
}

describe("pantalla de rescate", () => {
  it("si faltó cualquier pantalla que no sea el inicio, va sola al inicio sin mostrar el cartel", () => {
    for (const direccion of ["/salidas", "/mapas/consultas", "/circuitos/12", "/offline"]) {
      expect(hayQueIrAlInicio(direccion)).toBe(true);
      const { replace, clases } = correrElGuion(direccion);
      expect(replace).toHaveBeenCalledWith("/");
      expect(clases.has(CLASE_YENDO_AL_INICIO)).toBe(true);
    }
  });

  it("si lo que faltó es el inicio mismo, no da vueltas: se queda y muestra el cartel", () => {
    expect(hayQueIrAlInicio("/")).toBe(false);
    const { replace, clases } = correrElGuion("/");
    expect(replace).not.toHaveBeenCalled();
    expect(clases.size).toBe(0);
  });
});
