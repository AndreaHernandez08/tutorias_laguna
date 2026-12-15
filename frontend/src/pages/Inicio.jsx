import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getHealth, getTutorias } from '../services/api.js';
import { useCatalogos } from '../hooks/useCatalogos.js';
import TutoriaCard from '../components/TutoriaCard.jsx';

export default function Inicio() {
  const navigate = useNavigate();
  const { catalogos } = useCatalogos();
  const [api, setApi] = useState('verificando');
  const [tutorias, setTutorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [q, setQ] = useState('');
  const [materia, setMateria] = useState('');

  useEffect(() => {
    let cancel = false;

    getHealth()
      .then((h) => { if (!cancel) setApi(h.ok && h.mongo === 'conectado' ? 'ok' : 'sin-mongo'); })
      .catch(() => { if (!cancel) setApi('caida'); });

    getTutorias()
      .then((data) => { if (!cancel) setTutorias(data); })
      .catch(() => {})
      .finally(() => { if (!cancel) setCargando(false); });

    return () => {
      cancel = true;
    };
  }, []);

  const buscar = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (materia) params.set('materia', materia);
    navigate(`/tutorias${params.toString() ? `?${params}` : ''}`);
  };

  const textoApi = {
    verificando: 'Verificando servicio…',
    ok: 'Servicio en línea',
    'sin-mongo': 'Base de datos desconectada',
    caida: 'Sin conexión con el servidor'
  };

  return (
    <section>
      {/* Encabezado con buscador */}
      <div className="banner">
        <h1>Tutorías entre estudiantes</h1>
        <p>
          Encuentra apoyo académico con compañeros de Torreón, Gómez Palacio y Lerdo, o publica una
          tutoría en la materia que dominas.
        </p>

        <form className="banner-busqueda" onSubmit={buscar}>
          <input
            type="search"
            placeholder="¿Qué tema necesitas? Ej. derivadas, SQL, inglés"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Tema"
          />
          <select value={materia} onChange={(e) => setMateria(e.target.value)} aria-label="Materia">
            <option value="">Todas las materias</option>
            {catalogos.materias.map((m) => <option key={m}>{m}</option>)}
          </select>
          <button className="btn btn-primary" type="submit">Buscar</button>
        </form>
      </div>

      <div className="con-lateral con-lateral-derecha">
        {/* Recientes */}
        <div className="panel resultados">
          <div className="panel-encabezado">
            <h2 className="panel-titulo">Publicadas recientemente</h2>
            <Link to="/tutorias">Ver todas</Link>
          </div>

          {cargando ? (
            <p className="panel-vacio">Cargando…</p>
          ) : tutorias.length === 0 ? (
            <p className="panel-vacio">
              Todavía no hay tutorías. <Link to="/tutorias/nueva">Publica la primera</Link>.
            </p>
          ) : (
            <div className="lista-filas">
              {tutorias.slice(0, 5).map((t) => <TutoriaCard key={t._id} tutoria={t} />)}
            </div>
          )}
        </div>

        {/* Lateral */}
        <aside className="lateral">
          <div className="panel">
            <h2 className="panel-titulo">Cómo funciona</h2>
            <ol className="pasos">
              <li><strong>Busca</strong> por materia, modalidad o campus.</li>
              <li><strong>Revisa</strong> horario, cupo y costo de la tutoría.</li>
              <li><strong>Contacta</strong> al tutor por correo o WhatsApp.</li>
            </ol>
          </div>

          <div className="panel">
            <h2 className="panel-titulo">¿Dominas una materia?</h2>
            <p className="muted">Crea tu cuenta y publica tu tutoría. Un administrador modera las publicaciones.</p>
            <Link to="/tutorias/nueva" className="btn btn-primary btn-bloque">Publicar tutoría</Link>
          </div>

          <p className={`api-status api-${api}`}>
            <span className="punto" /> {textoApi[api]}
          </p>
        </aside>
      </div>
    </section>
  );
}
