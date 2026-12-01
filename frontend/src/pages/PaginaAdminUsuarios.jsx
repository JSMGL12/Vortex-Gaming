import { useState } from "react";
import { useSearchParams } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import { useDatos } from "../hooks/useDatos.js";
import { api } from "../services/api.js";
import { Cargando, PanelError, SinResultados } from "../components/Avisos.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { ROLES, formatearFecha } from "../services/validation.js";

// Lista de usuarios con filtro por rol (en la URL) y cambio de rol (solo ADMIN).
export default function PaginaAdminUsuarios() {
  const { usuario: yo } = useAuth();
  const [parametros, setParametros] = useSearchParams();
  const rolFiltro = parametros.get("rol") || "";
  const { datos, cargando, error, recargar } = useDatos(`/usuarios${rolFiltro ? `?rol=${rolFiltro}` : ""}`);
  const usuarios = datos ?? [];

  // cambio = { usuario, rol } pendiente de confirmar
  const [cambio, setCambio] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [errorCambio, setErrorCambio] = useState("");
  const [mensaje, setMensaje] = useState("");

  async function confirmarCambio() {
    setOcupado(true);
    setErrorCambio("");
    try {
      await api(`/usuarios/${cambio.usuario._id}/rol`, { method: "PATCH", body: { rol: cambio.rol } });
      setMensaje(`${cambio.usuario.nombre} ahora es ${ROLES[cambio.rol]}.`);
      setCambio(null);
      recargar();
    } catch (err) {
      setErrorCambio(err.message);
    } finally {
      setOcupado(false);
    }
  }

  const botonesRol = [["", "Todos"], ...Object.entries(ROLES)];

  return (
    <>
      <h1>Usuarios</h1>
      <p className="text-secondary">
        Los usuarios nuevos se registran siempre como Cliente. Desde aquí puedes convertirlos en Agente o
        Administrador.
      </p>

      <div className="btn-group flex-wrap mb-3" role="group" aria-label="Filtrar por rol">
        {botonesRol.map(([valor, texto]) => (
          <button
            key={valor || "todos"}
            type="button"
            className={`btn ${rolFiltro === valor ? "btn-vortex-verde" : "btn-outline-light"}`}
            aria-pressed={rolFiltro === valor}
            onClick={() => setParametros(valor ? { rol: valor } : {}, { replace: true })}
          >
            {texto}
          </button>
        ))}
      </div>

      {mensaje && (
        <div className="alert alert-success" role="status">
          {mensaje}
        </div>
      )}

      {cargando && !usuarios.length ? (
        <Cargando>Cargando usuarios…</Cargando>
      ) : error ? (
        <PanelError mensaje={error} alReintentar={recargar} />
      ) : !usuarios.length ? (
        <SinResultados titulo="No hay usuarios con ese rol" />
      ) : (
        <div
          className="table-responsive panel-vortex"
          tabIndex={0}
          role="region"
          aria-label="Usuarios; desplaza horizontalmente para ver todas las columnas"
        >
          <table className="table align-middle mb-0">
            <caption className="visually-hidden">Usuarios registrados</caption>
            <thead>
              <tr>
                <th scope="col">Nombre</th>
                <th scope="col">Email</th>
                <th scope="col">Alta</th>
                <th scope="col">Rol</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((usuario) => {
                const soyYo = usuario._id === yo.id;
                return (
                  <tr key={usuario._id}>
                    <td className="fw-semibold">
                      {usuario.nombre} {soyYo && <span className="text-secondary fw-normal">(tú)</span>}
                    </td>
                    <td>{usuario.email}</td>
                    <td className="small text-secondary text-nowrap">{formatearFecha(usuario.createdAt)}</td>
                    <td>
                      <label htmlFor={`rol-${usuario._id}`} className="visually-hidden">
                        Rol de {usuario.nombre}
                      </label>
                      {/* El backend no deja que un admin se cambie su propio rol */}
                      <select
                        id={`rol-${usuario._id}`}
                        className="form-select form-select-sm selector-rol"
                        value={usuario.rol}
                        disabled={soyYo}
                        title={soyYo ? "No puedes cambiar tu propio rol" : undefined}
                        onChange={(e) => {
                          setErrorCambio("");
                          setMensaje("");
                          setCambio({ usuario, rol: e.target.value });
                        }}
                      >
                        {Object.entries(ROLES).map(([valor, texto]) => (
                          <option key={valor} value={valor}>
                            {texto}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {cambio && (
        <ConfirmDialog
          titulo="¿Cambiar el rol?"
          textoConfirmar="Sí, cambiar"
          variante="primary"
          ocupado={ocupado}
          error={errorCambio}
          alCancelar={() => setCambio(null)}
          alConfirmar={confirmarCambio}
        >
          {cambio.usuario.nombre} pasará de {ROLES[cambio.usuario.rol]} a <strong>{ROLES[cambio.rol]}</strong>.
          El cambio se aplicará cuando vuelva a iniciar sesión.
        </ConfirmDialog>
      )}
    </>
  );
}
