import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getHealth } from '../services/api.js';

export default function Inicio() {
  const [api, setApi] = useState('verificando');

  useEffect(() => {
    getHealth()
      .then((h) => setApi(h.ok && h.mongo === 'conectado' ? 'ok' : 'sin-mongo'))
      .catch(() => setApi('caida'));
  }, []);

  const textoApi = {
    verificando: 'Verificando API...',
    ok: 'API y base de datos en línea',
    'sin-mongo': 'API en línea, base de datos desconectada',
    caida: 'No se pudo conectar con la API'
  };

  return (
    <section>
      <div className="hero">
        <h1>Encuentra quién te explique esa materia que se te atora</h1>
        <p>
          <strong>Tutorías Laguna</strong> conecta a estudiantes de Torreón, Gómez Palacio y Lerdo que necesitan
          apoyo en una materia con compañeros que ya la dominan. Busca por materia, modalidad o campus, o publica tu
          propia tutoría.
        </p>
        <div className="hero-actions">
          <Link to="/tutorias" className="btn btn-primary">Ver tutorías</Link>
          <Link to="/tutorias/nueva" className="btn btn-ghost">Publicar una tutoría</Link>
        </div>
        <p className={`api-status api-${api}`}>● {textoApi[api]}</p>
      </div>

      <div className="features">
        <div className="card">
          <h3>🔎 Busca con filtros</h3>
          <p className="muted">Filtra por materia, modalidad (presencial, en línea o híbrida) y campus.</p>
        </div>
        <div className="card">
          <h3>📚 Publica tu tutoría</h3>
          <p className="muted">Crea tu cuenta y comparte lo que sabes: horario, cupo, costo y contacto.</p>
        </div>
        <div className="card">
          <h3>🛡️ Contenido moderado</h3>
          <p className="muted">Un administrador puede retirar publicaciones que no cumplan las reglas.</p>
        </div>
      </div>
    </section>
  );
}
