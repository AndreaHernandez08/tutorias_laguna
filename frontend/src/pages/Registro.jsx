import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Registro() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const destino = location.state?.from || '/tutorias';

  const [form, setForm] = useState({ nombre: '', email: '', password: '', confirmar: '' });
  const [errores, setErrores] = useState({});
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validar = () => {
    const e = {};
    if (form.nombre.trim().length < 2) e.nombre = 'Mínimo 2 caracteres';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Correo no válido';
    if (form.password.length < 6) e.password = 'Mínimo 6 caracteres';
    if (form.password !== form.confirmar) e.confirmar = 'Las contraseñas no coinciden';
    return e;
  };

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    const errs = validar();
    setErrores(errs);
    if (Object.keys(errs).length) return;

    setEnviando(true);
    try {
      await register(form.nombre.trim(), form.email.trim(), form.password);
      navigate(destino, { replace: true });
    } catch (err) {
      setError(err.message);
      if (err.errores) setErrores(err.errores);
    } finally {
      setEnviando(false);
    }
  };

  const Campo = ({ name, label, type = 'text', autoComplete }) => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} value={form[name]} onChange={cambiar} autoComplete={autoComplete} aria-invalid={Boolean(errores[name])} />
      {errores[name] && <small className="field-error">{errores[name]}</small>}
    </div>
  );

  return (
    <section className="auth">
      <form className="card form" onSubmit={enviar} noValidate>
        <h1>Crear cuenta</h1>
        {error && <div className="alert alert-error">{error}</div>}
        {Campo({ name: 'nombre', label: 'Nombre', autoComplete: 'name' })}
        {Campo({ name: 'email', label: 'Correo', type: 'email', autoComplete: 'email' })}
        {Campo({ name: 'password', label: 'Contraseña', type: 'password', autoComplete: 'new-password' })}
        {Campo({ name: 'confirmar', label: 'Confirmar contraseña', type: 'password', autoComplete: 'new-password' })}
        <button className="btn btn-primary" type="submit" disabled={enviando}>
          {enviando ? 'Creando cuenta...' : 'Registrarme'}
        </button>
        <p className="muted">
          ¿Ya tienes cuenta? <Link to="/login" state={location.state}>Inicia sesión</Link>
        </p>
      </form>
    </section>
  );
}
