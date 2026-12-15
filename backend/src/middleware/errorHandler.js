// Manejador central de errores. Siempre responde { error, errores? }
export function errorHandler(err, _req, res, _next) {
    // Validaciones de Mongoose (obligatorios, enums, min/max)
    if (err.name === 'ValidationError') {
        const errores = {};
        for (const [campo, detalle] of Object.entries(err.errors)) {
            errores[campo.split('.')[0]] = detalle.message;
        }
        return res.status(400).json({ error: 'Datos inválidos', errores });
    }

    // ID con formato inválido -> se trata como "no encontrado"
    if (err.name === 'CastError') {
        return res.status(404).json({ error: 'Recurso no encontrado' });
    }

    // Llave duplicada (ej. correo ya registrado)
    if (err.code === 11000) {
        const campo = Object.keys(err.keyValue || {})[0] || 'campo';
        return res.status(409).json({ error: `Ya existe un registro con ese ${campo}` });
    }

    // JSON mal formado en el body
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'El cuerpo de la petición no es JSON válido' });
    }

    const status = err.status || 500;
    if (status >= 500) console.error(err);
    res.status(status).json({
        error: status >= 500 ? 'Error interno del servidor' : err.message,
    });
}
