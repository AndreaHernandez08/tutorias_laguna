import jwt from 'jsonwebtoken';

// Exige un JWT válido en el header Authorization: Bearer <token>
export function requireAuth(req, res, next) {
    const header = req.headers.authorization || '';
    const [tipo, token] = header.split(' ');

    if (tipo !== 'Bearer' || !token) {
        return res.status(401).json({ error: 'Necesitas iniciar sesión' });
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        req.user = { id: payload.id, rol: payload.rol, nombre: payload.nombre };
        next();
    } catch {
        return res.status(401).json({ error: 'Sesión inválida o expirada, vuelve a iniciar sesión' });
    }
}

// Exige uno de los roles indicados. Usar después de requireAuth.
export function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.rol)) {
            return res.status(403).json({ error: 'No tienes permiso para realizar esta acción' });
        }
        next();
    };
}
