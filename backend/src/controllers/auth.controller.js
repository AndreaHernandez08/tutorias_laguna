import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

function firmarToken(user) {
    return jwt.sign(
        { id: user._id.toString(), rol: user.rol, nombre: user.nombre },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );
}

// POST /api/auth/register  -> siempre crea rol "usuario"
export async function register(req, res, next) {
    try {
        const { nombre, email, password } = req.body || {};
        const errores = {};

        if (!nombre || String(nombre).trim().length < 2) errores.nombre = 'El nombre debe tener al menos 2 caracteres';
        if (!email || !/^\S+@\S+\.\S+$/.test(email)) errores.email = 'El correo no es válido';
        if (!password || String(password).length < 6) errores.password = 'La contraseña debe tener al menos 6 caracteres';

        if (Object.keys(errores).length) {
            return res.status(400).json({ error: 'Datos inválidos', errores });
        }

        const existe = await User.findOne({ email: String(email).toLowerCase().trim() });
        if (existe) {
            return res.status(409).json({ error: 'Ese correo ya está registrado' });
        }

        const passwordHash = await bcrypt.hash(String(password), 10);
        const user = await User.create({ nombre, email, passwordHash, rol: 'usuario' });

        res.status(201).json({ data: { token: firmarToken(user), user: user.toPublic() } });
    } catch (err) {
        next(err);
    }
}

// POST /api/auth/login
export async function login(req, res, next) {
    try {
        const { email, password } = req.body || {};

        if (!email || !password) {
            return res.status(400).json({ error: 'Correo y contraseña son obligatorios' });
        }

        const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+passwordHash');
        const ok = user && (await bcrypt.compare(String(password), user.passwordHash));

        if (!ok) {
            return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
        }

        res.json({ data: { token: firmarToken(user), user: user.toPublic() } });
    } catch (err) {
        next(err);
    }
}

// GET /api/auth/me  (protegida)
export async function me(req, res, next) {
    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
        res.json({ data: user.toPublic() });
    } catch (err) {
        next(err);
    }
}
