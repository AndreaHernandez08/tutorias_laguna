// Pruebas de la API que NO necesitan MongoDB (corren en el CI de GitHub).
// Ejecutar: npm test
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';

process.env.JWT_SECRET = 'secreto_de_prueba';
process.env.CORS_ORIGIN = 'http://localhost:5173';

const { default: app } = await import('../src/app.js');
const { default: Tutoria } = await import('../src/models/Tutoria.js');

let server;
let BASE;

const tokenDe = (rol) =>
    jwt.sign({ id: '64b000000000000000000001', rol, nombre: 'Prueba' }, process.env.JWT_SECRET);

before(async () => {
    server = app.listen(0);
    await new Promise((r) => server.once('listening', r));
    BASE = `http://127.0.0.1:${server.address().port}/api`;
});

after(() => server.close());

test('GET /api/health responde ok', async () => {
    const res = await fetch(`${BASE}/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.ok, true);
    assert.equal(body.servicio, 'tutorias-laguna');
});

test('GET /api/tutorias/catalogos regresa los enums en { data }', async () => {
    const res = await fetch(`${BASE}/tutorias/catalogos`);
    const { data } = await res.json();
    assert.equal(res.status, 200);
    assert.ok(data.materias.length > 0);
    assert.deepEqual(data.modalidades, ['Presencial', 'En línea', 'Híbrida']);
});

test('ruta inexistente responde 404 con { error }', async () => {
    const res = await fetch(`${BASE}/no-existe`);
    const body = await res.json();
    assert.equal(res.status, 404);
    assert.ok(body.error);
});

test('CORS permite el origen del frontend', async () => {
    const res = await fetch(`${BASE}/health`, { headers: { Origin: 'http://localhost:5173' } });
    assert.equal(res.headers.get('access-control-allow-origin'), 'http://localhost:5173');
});

test('CORS no permite otros orígenes', async () => {
    const res = await fetch(`${BASE}/health`, { headers: { Origin: 'http://otro-sitio.com' } });
    assert.equal(res.headers.get('access-control-allow-origin'), null);
});

test('POST /api/tutorias sin token responde 401', async () => {
    const res = await fetch(`${BASE}/tutorias`, { method: 'POST' });
    assert.equal(res.status, 401);
});

test('token inválido responde 401', async () => {
    const res = await fetch(`${BASE}/tutorias`, {
        method: 'POST',
        headers: { Authorization: 'Bearer token-falso' },
    });
    assert.equal(res.status, 401);
});

test('DELETE con rol usuario responde 403 (solo admin)', async () => {
    const res = await fetch(`${BASE}/tutorias/64b000000000000000000009`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${tokenDe('usuario')}` },
    });
    assert.equal(res.status, 403);
});

test('POST sin campos obligatorios responde 400', async () => {
    const res = await fetch(`${BASE}/tutorias`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenDe('usuario')}` },
        body: '{}',
    });
    assert.equal(res.status, 400);
});

test('POST con materia fuera del catálogo responde 400', async () => {
    const res = await fetch(`${BASE}/tutorias`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenDe('usuario')}` },
        body: JSON.stringify({ titulo: 'Prueba', materia: 'Magia', modalidad: 'Presencial', campus: 'ITL Torreón' }),
    });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.match(body.error, /materia/);
});

test('JSON mal formado responde 400', async () => {
    const res = await fetch(`${BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{mal',
    });
    assert.equal(res.status, 400);
});

test('registro con datos inválidos responde 400 con errores por campo', async () => {
    const res = await fetch(`${BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'no-es-correo' }),
    });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.ok(body.errores.nombre);
    assert.ok(body.errores.email);
    assert.ok(body.errores.password);
});

test('modelo Tutoria valida obligatorios y enums', () => {
    const err = new Tutoria({ materia: 'Magia', dias: [], creadoPor: '64b000000000000000000001' }).validateSync();
    for (const campo of ['titulo', 'materia', 'modalidad', 'campus', 'tutorNombre', 'descripcion', 'dias', 'horario', 'contacto']) {
        assert.ok(err.errors[campo], `debería fallar ${campo}`);
    }
});

test('modelo Tutoria acepta un documento válido', () => {
    const err = new Tutoria({
        titulo: 'Repaso de derivadas',
        materia: 'Cálculo Diferencial',
        modalidad: 'Presencial',
        campus: 'ITL Torreón',
        tutorNombre: 'Mariana',
        descripcion: 'Límites y regla de la cadena tipo examen.',
        dias: ['Lunes'],
        horario: '16:00 - 18:00',
        contacto: 'mariana@correo.com',
        creadoPor: '64b000000000000000000001',
    }).validateSync();
    assert.equal(err, undefined);
});
