import { useState } from 'react';
import { useCatalogos } from '../hooks/useCatalogos.js';

export const FORM_VACIO = {
  titulo: '',
  materia: '',
  modalidad: '',
  campus: '',
  tutorNombre: '',
  carrera: '',
  semestre: '',
  descripcion: '',
  dias: [],
  horario: '',
  cupo: 5,
  costo: 0,
  contacto: ''
};

// Validación en cliente (las mismas reglas que el backend)
function validar(f) {
  const e = {};
  if (f.titulo.trim().length < 5) e.titulo = 'Mínimo 5 caracteres';
  if (f.titulo.trim().length > 100) e.titulo = 'Máximo 100 caracteres';
  if (!f.materia) e.materia = 'Selecciona una materia';
  if (!f.modalidad) e.modalidad = 'Selecciona una modalidad';
  if (!f.campus) e.campus = 'Selecciona un campus';
  if (!f.tutorNombre.trim()) e.tutorNombre = 'Escribe el nombre del tutor';
  if (f.semestre !== '' && (Number(f.semestre) < 1 || Number(f.semestre) > 12)) e.semestre = 'Entre 1 y 12';
  if (f.descripcion.trim().length < 20) e.descripcion = 'Mínimo 20 caracteres';
  if (f.descripcion.trim().length > 1000) e.descripcion = 'Máximo 1000 caracteres';
  if (f.dias.length === 0) e.dias = 'Selecciona al menos un día';
  if (!f.horario.trim()) e.horario = 'Escribe el horario (ej. 16:00 - 18:00)';
  if (!(Number(f.cupo) >= 1 && Number(f.cupo) <= 30)) e.cupo = 'Entre 1 y 30';
  if (Number(f.costo) < 0 || f.costo === '') e.costo = 'No puede ser negativo';
  if (!f.contacto.trim()) e.contacto = 'Agrega un correo o WhatsApp';
  return e;
}

export default function TutoriaForm({ inicial = FORM_VACIO, onSubmit, textoBoton = 'Publicar tutoría' }) {
  const { catalogos, error: errorCatalogos } = useCatalogos();
  const [form, setForm] = useState({ ...FORM_VACIO, ...inicial });
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [enviando, setEnviando] = useState(false);

  const cambiar = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errores[name]) setErrores((er) => ({ ...er, [name]: undefined }));
  };

  const toggleDia = (dia) => {
    setForm((f) => ({
      ...f,
      dias: f.dias.includes(dia) ? f.dias.filter((d) => d !== dia) : [...f.dias, dia]
    }));
    if (errores.dias) setErrores((er) => ({ ...er, dias: undefined }));
  };

  const enviar = async (e) => {
    e.preventDefault();
    setErrorGeneral('');
    const errs = validar(form);
    setErrores(errs);
    if (Object.keys(errs).length) return;

    const datos = {
      ...form,
      titulo: form.titulo.trim(),
      tutorNombre: form.tutorNombre.trim(),
      carrera: form.carrera.trim(),
      descripcion: form.descripcion.trim(),
      horario: form.horario.trim(),
      contacto: form.contacto.trim(),
      semestre: form.semestre === '' ? undefined : Number(form.semestre),
      cupo: Number(form.cupo),
      costo: Number(form.costo)
    };

    setEnviando(true);
    try {
      await onSubmit(datos);
    } catch (err) {
      setErrorGeneral(err.message);
      if (err.errores) setErrores(err.errores); // errores de validación del backend
    } finally {
      setEnviando(false);
    }
  };

  const campo = (name) => ({
    id: name,
    name,
    value: form[name],
    onChange: cambiar,
    'aria-invalid': Boolean(errores[name])
  });

  const ErrorCampo = ({ name }) => (errores[name] ? <small className="field-error">{errores[name]}</small> : null);

  return (
    <form className="card form" onSubmit={enviar} noValidate>
      {errorCatalogos && <div className="alert alert-error">No se cargaron los catálogos: {errorCatalogos}</div>}
      {errorGeneral && <div className="alert alert-error">{errorGeneral}</div>}

      <div className="field">
        <label htmlFor="titulo">Título *</label>
        <input {...campo('titulo')} placeholder="Ej. Repaso de derivadas para el primer parcial" />
        <ErrorCampo name="titulo" />
      </div>

      <div className="grid-3">
        <div className="field">
          <label htmlFor="materia">Materia *</label>
          <select {...campo('materia')}>
            <option value="">Selecciona...</option>
            {catalogos.materias.map((m) => <option key={m}>{m}</option>)}
          </select>
          <ErrorCampo name="materia" />
        </div>
        <div className="field">
          <label htmlFor="modalidad">Modalidad *</label>
          <select {...campo('modalidad')}>
            <option value="">Selecciona...</option>
            {catalogos.modalidades.map((m) => <option key={m}>{m}</option>)}
          </select>
          <ErrorCampo name="modalidad" />
        </div>
        <div className="field">
          <label htmlFor="campus">Campus *</label>
          <select {...campo('campus')}>
            <option value="">Selecciona...</option>
            {catalogos.campus.map((c) => <option key={c}>{c}</option>)}
          </select>
          <ErrorCampo name="campus" />
        </div>
      </div>

      <div className="grid-3">
        <div className="field">
          <label htmlFor="tutorNombre">Nombre del tutor *</label>
          <input {...campo('tutorNombre')} placeholder="Tu nombre" />
          <ErrorCampo name="tutorNombre" />
        </div>
        <div className="field">
          <label htmlFor="carrera">Carrera</label>
          <input {...campo('carrera')} placeholder="Ej. Ing. en Sistemas" />
          <ErrorCampo name="carrera" />
        </div>
        <div className="field">
          <label htmlFor="semestre">Semestre</label>
          <input {...campo('semestre')} type="number" min="1" max="12" />
          <ErrorCampo name="semestre" />
        </div>
      </div>

      <div className="field">
        <label htmlFor="descripcion">Descripción *</label>
        <textarea {...campo('descripcion')} rows="4" placeholder="¿Qué temas verán, dónde y qué deben llevar?" />
        <small className="muted">{form.descripcion.trim().length}/1000</small>
        <ErrorCampo name="descripcion" />
      </div>

      <div className="field">
        <span className="label">Días *</span>
        <div className="chips">
          {catalogos.dias.map((d) => (
            <label key={d} className={`chip ${form.dias.includes(d) ? 'chip-on' : ''}`}>
              <input type="checkbox" checked={form.dias.includes(d)} onChange={() => toggleDia(d)} />
              {d}
            </label>
          ))}
        </div>
        <ErrorCampo name="dias" />
      </div>

      <div className="grid-3">
        <div className="field">
          <label htmlFor="horario">Horario *</label>
          <input {...campo('horario')} placeholder="16:00 - 18:00" />
          <ErrorCampo name="horario" />
        </div>
        <div className="field">
          <label htmlFor="cupo">Cupo *</label>
          <input {...campo('cupo')} type="number" min="1" max="30" />
          <ErrorCampo name="cupo" />
        </div>
        <div className="field">
          <label htmlFor="costo">Costo por sesión (MXN, 0 = gratis)</label>
          <input {...campo('costo')} type="number" min="0" />
          <ErrorCampo name="costo" />
        </div>
      </div>

      <div className="field">
        <label htmlFor="contacto">Contacto *</label>
        <input {...campo('contacto')} placeholder="correo@ejemplo.com o WhatsApp 871..." />
        <ErrorCampo name="contacto" />
      </div>

      <button className="btn btn-primary" type="submit" disabled={enviando}>
        {enviando ? 'Guardando...' : textoBoton}
      </button>
    </form>
  );
}
