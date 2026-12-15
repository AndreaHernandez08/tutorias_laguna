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
        <h1>Tutorías disponibles</h1>
        <Link to="/tutorias/nueva" className="btn btn-primary">+ Publicar</Link>
      </div>

      <div className="card filtros">
        <form onSubmit={buscar} className="buscador">
          <input
            type="search"
            placeholder="Buscar por título, tutor o tema..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
          <button className="btn btn-primary" type="submit">Buscar</button>
        </form>
        <div className="grid-3">
          <select value={filtros.materia} onChange={(e) => setFiltro('materia', e.target.value)} aria-label="Materia">
            <option value="">Todas las materias</option>
            {catalogos.materias.map((m) => <option key={m}>{m}</option>)}
          </select>
          <select value={filtros.modalidad} onChange={(e) => setFiltro('modalidad', e.target.value)} aria-label="Modalidad">
            <option value="">Todas las modalidades</option>
            {catalogos.modalidades.map((m) => <option key={m}>{m}</option>)}
          </select>
          <select value={filtros.campus} onChange={(e) => setFiltro('campus', e.target.value)} aria-label="Campus">
            <option value="">Todos los campus</option>
            {catalogos.campus.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        {hayFiltros && (
          <button className="btn btn-link" onClick={limpiar}>Limpiar filtros</button>
        )}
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
        <>
          <p className="muted">{tutorias.length} resultado(s)</p>
          <div className="grid-cards">
            {tutorias.map((t) => <TutoriaCard key={t._id} tutoria={t} />)}
          </div>
        </>
      )}
    </section>
  );
}
