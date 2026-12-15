import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getTutorias } from '../services/api.js';
import { useCatalogos } from '../hooks/useCatalogos.js';
import TutoriaCard from '../components/TutoriaCard.jsx';
import Estado from '../components/Estado.jsx';

export default function TutoriasLista() {
  const { catalogos } = useCatalogos();
  const [params, setParams] = useSearchParams();
  const [tutorias, setTutorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [busqueda, setBusqueda] = useState(params.get('q') || '');
  const [reintento, setReintento] = useState(0);

  const filtros = {
    materia: params.get('materia') || '',
    modalidad: params.get('modalidad') || '',
    campus: params.get('campus') || '',
    q: params.get('q') || ''
  };
  const clave = params.toString();

  useEffect(() => {
    let cancel = false;
    setCargando(true);
    setError('');
    getTutorias(filtros)
      .then((data) => { if (!cancel) setTutorias(data); })
      .catch((err) => { if (!cancel) setError(err.message); })
      .finally(() => { if (!cancel) setCargando(false); });
    return () => {
      cancel = true; // ignora respuestas tardías al cambiar filtros
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave, reintento]);

  // Mantiene la caja de búsqueda sincronizada si cambia la URL (ej. desde Inicio)
  useEffect(() => {
    setBusqueda(params.get('q') || '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave]);

  const setFiltro = (nombre, valor) => {
    const nuevos = new URLSearchParams(params);
    if (valor) nuevos.set(nombre, valor);
    else nuevos.delete(nombre);
    setParams(nuevos);
  };

  const buscar = (e) => {
    e.preventDefault();
    setFiltro('q', busqueda.trim());
  };

  const limpiar = () => {
    setBusqueda('');
    setParams({});
  };

  const hayFiltros = Object.values(filtros).some(Boolean);

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Tutorías disponibles</h1>
          <p className="muted">Consulta las tutorías publicadas y contacta directamente al tutor.</p>
        </div>
        <Link to="/tutorias/nueva" className="btn btn-primary">Publicar tutoría</Link>
      </div>

      <div className="con-lateral">
        <aside className="panel filtros" aria-label="Filtros">
          <h2 className="panel-titulo">Filtrar</h2>

          <form onSubmit={buscar} className="field">
            <label htmlFor="q">Buscar</label>
            <div className="buscador">
              <input
                id="q"
                type="search"
                placeholder="Título, tutor o tema"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
              <button className="btn btn-primary" type="submit">Ir</button>
            </div>
          </form>

          <div className="field">
            <label htmlFor="f-materia">Materia</label>
            <select id="f-materia" value={filtros.materia} onChange={(e) => setFiltro('materia', e.target.value)}>
              <option value="">Todas</option>
              {catalogos.materias.map((m) => <option key={m}>{m}</option>)}
            </select>
          </div>

          <div className="field">
            <label htmlFor="f-modalidad">Modalidad</label>
            <select id="f-modalidad" value={filtros.modalidad} onChange={(e) => setFiltro('modalidad', e.target.value)}>
              <option value="">Todas</option>
              {catalogos.modalidades.map((m) => <option key={m}>{m}</option>)}
            </select>
          </div>

          <div className="field">
            <label htmlFor="f-campus">Campus</label>
            <select id="f-campus" value={filtros.campus} onChange={(e) => setFiltro('campus', e.target.value)}>
              <option value="">Todos</option>
              {catalogos.campus.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>

          {hayFiltros && (
            <button type="button" className="btn btn-ghost" onClick={limpiar}>Limpiar filtros</button>
          )}
        </aside>

        <div className="panel resultados">
          <div className="panel-encabezado">
            <span>
              {cargando ? 'Cargando…' : `${tutorias.length} ${tutorias.length === 1 ? 'resultado' : 'resultados'}`}
            </span>
          </div>

          {cargando ? (
            <Estado tipo="loading" mensaje="Cargando tutorías..." />
          ) : error ? (
            <Estado tipo="error" mensaje={error}>
              <button className="btn btn-ghost" onClick={() => setReintento((n) => n + 1)}>Reintentar</button>
            </Estado>
          ) : tutorias.length === 0 ? (
            <Estado
              tipo="vacio"
              mensaje={hayFiltros ? 'No hay tutorías con esos filtros.' : 'Todavía no hay tutorías publicadas.'}
            >
              {hayFiltros ? (
                <button className="btn btn-ghost" onClick={limpiar}>Quitar filtros</button>
              ) : (
                <Link to="/tutorias/nueva" className="btn btn-primary">Publica la primera</Link>
              )}
            </Estado>
          ) : (
            <div className="lista-filas">
              {tutorias.map((t) => <TutoriaCard key={t._id} tutoria={t} />)}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
