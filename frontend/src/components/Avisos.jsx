// Componentes pequeños para avisar al usuario: cargando, error, error de un campo y sin resultados.
// className = clases de CSS o de Bootstrap que se aplican a ese elemento.

export function Cargando({ children = "Cargando datos…" }) {
  return (
    <div className="d-flex align-items-center gap-2 my-4" role="status">
      <span className="spinner-border spinner-border-sm" aria-hidden="true" />
      {children}
    </div>
  );
}

// titulo es opcional: p. ej. "Acceso denegado" cuando el backend responde 403
export function PanelError({ mensaje, alReintentar, titulo = "No se ha podido completar la operación" }) {
  return (
    <div className="alert alert-danger" role="alert">
      <strong>{titulo}</strong>
      <p className="mb-2">{mensaje}</p>
      {alReintentar && (
        <button
          type="button"
          className="btn btn-outline-danger btn-sm"
          onClick={alReintentar}
        >
          Volver a intentarlo
        </button>
      )}
    </div>
  );
}

export function ErrorCampo({ id, children }) {
  return children ? ( // esto equivale a un if: si hay texto de error pinta el párrafo...
    <p className="text-danger small mt-1" id={id}>
      {children}
    </p>
  ) : null; // ...y si no hay texto de error no pinta nada
}

// Estado "sin resultados": el padre decide el título y, con children, el texto o un botón.
export function SinResultados({ titulo = "No hay resultados", children }) {
  return (
    <div className="panel-vortex text-center py-5 px-3">
      <h2 className="h5">{titulo}</h2>
      {children && <div className="text-secondary">{children}</div>}
    </div>
  );
}
