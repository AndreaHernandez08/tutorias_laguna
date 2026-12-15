// Estados de UI reutilizables: loading / error / vacío
export default function Estado({ tipo = 'loading', mensaje, children }) {
  const iconos = { loading: null, error: '⚠️', vacio: '📭' };
  return (
    <div className={`estado estado-${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
      {tipo === 'loading' ? <span className="spinner" aria-hidden="true" /> : <span className="estado-icono">{iconos[tipo]}</span>}
      <p>{mensaje}</p>
      {children}
    </div>
  );
}
