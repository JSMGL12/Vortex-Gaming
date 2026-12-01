import { useEffect, useRef } from "react";

// Ventana de confirmación con el <dialog> del navegador (como en clase).
// Se abre al montarse; Escape o "Cancelar" llaman a alCancelar.
// variante: "danger" (rojo, para borrar) o "primary".
export default function ConfirmDialog({
  titulo,
  children,
  textoConfirmar = "Confirmar",
  variante = "danger",
  ocupado = false,
  error = "",
  alConfirmar,
  alCancelar,
}) {
  const refDialogo = useRef(null);

  useEffect(() => {
    const dialogo = refDialogo.current;
    dialogo.showModal(); // modal: bloquea el resto de la página y atrapa el foco
    return () => dialogo.close();
  }, []);

  return (
    <dialog
      ref={refDialogo}
      className="dialogo-vortex"
      aria-labelledby="dialogo-titulo"
      aria-describedby="dialogo-texto"
      onCancel={(evento) => {
        evento.preventDefault(); // la tecla Escape la gestionamos nosotros
        if (!ocupado) alCancelar();
      }}
    >
      <h2 id="dialogo-titulo" className="h5">
        {titulo}
      </h2>
      <div id="dialogo-texto" className="text-secondary">
        {children}
      </div>
      {error && (
        <p className="text-danger small mt-2 mb-0" role="alert">
          {error}
        </p>
      )}
      <div className="d-flex justify-content-end gap-2 mt-3">
        {/* autoFocus en Cancelar: la opción segura es la que tiene el foco */}
        <button type="button" className="btn btn-outline-secondary" onClick={alCancelar} disabled={ocupado} autoFocus>
          Cancelar
        </button>
        <button type="button" className={`btn btn-${variante}`} onClick={alConfirmar} disabled={ocupado}>
          {ocupado ? "Un momento…" : textoConfirmar}
        </button>
      </div>
    </dialog>
  );
}
