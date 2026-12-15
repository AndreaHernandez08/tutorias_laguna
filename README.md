# Tutorías Laguna 📚

![CI](https://github.com/AndreaHernandez08/tutorias_laguna/actions/workflows/ci.yml/badge.svg)

**Proyecto #7 del catálogo: Tutorías entre estudiantes. Entidad: `Tutoria`**
Desarrollo Web Fullstack I, Proyecto Final

🌐 **En producción (OCI):** http://163.192.154.196

App MERN donde estudiantes de La Laguna (Torreón, Gómez Palacio, Lerdo) publican y encuentran tutorías por **materia**, **modalidad** y **campus**. Usuarios registrados pueden publicar y editar sus tutorías, y solo el **admin** puede eliminarlas.

| Capa | Tecnología |
|---|---|
| Base de datos | MongoDB local (Community o Docker) + Mongoose |
| API | Node.js + Express 5 (ESM), misma arquitectura que Directorio Laguna |
| Frontend | React + Vite + React Router |
| Auth | Registro/login, bcrypt (`bcryptjs`), JWT, roles `usuario` / `admin` |
| Producción | Instancia OCI + MongoDB + PM2 + Nginx |

---

## 👥 Equipo y roles

| Integrante | Rol | Enfoque |
|---|---|---|
| Giovanni Paolo García Favela | Backend | API, Mongo, JWT, validaciones, README de endpoints |
| Andrea Sofía Rodríguez Hernández | Frontend | Páginas React, formularios, `services/api.js`, estados de UI |
| Diego Arias Gómez | Integración / OCI | CORS, env, auth E2E, README, instancia OCI (SSH, PM2, Nginx), ensayo de demo |

---

## 📁 Estructura

```
tutorias_laguna/
├── .github/workflows/ci.yml   # CI: pruebas del backend + build del frontend
├── backend/
│   ├── src/
│   │   ├── app.js              # Express: logger, JSON, CORS, /api/health, rutas, 404, errores
│   │   ├── server.js           # Conecta a Mongo y levanta el servidor
│   │   ├── config/db.js
│   │   ├── constants/catalogos.js   # enums: materias, modalidades, campus, días
│   │   ├── models/             # Tutoria.js, User.js
│   │   ├── controllers/        # tutorias.controller.js, auth.controller.js
│   │   ├── routes/             # tutorias.routes.js, auth.routes.js
│   │   ├── middleware/         # logger, validarTutoria, auth (JWT + roles), notFound, errorHandler
│   │   └── seed/seed.js        # datos de ejemplo
│   ├── test/api.test.js        # pruebas (npm test), corren en el CI
│   ├── ecosystem.config.cjs    # PM2
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/         # Header, TutoriaCard, TutoriaForm, Estado, ProtectedRoute
│   │   ├── pages/              # Inicio, TutoriasLista, TutoriaDetalle, TutoriaNueva, TutoriaEditar,
│   │   │                       # Login, Registro, NoEncontrado
│   │   ├── services/api.js     # TODAS las llamadas a la API
│   │   ├── context/AuthContext.jsx
│   │   └── hooks/useCatalogos.js
│   ├── .env.example
│   └── package.json
├── deploy/nginx-tutorias.conf
├── docs/Tutorias-Laguna.postman_collection.json
└── README.md
```

---

## 💻 Instalación local (Windows)

### 1. Requisitos
- [Node.js LTS](https://nodejs.org) (20 o superior)
- MongoDB: **una** de estas dos opciones:
  - [MongoDB Community Server](https://www.mongodb.com/try/download/community). Instálalo como servicio con "Install MongoDB as a Service" marcado, más [mongosh](https://www.mongodb.com/try/download/shell).
  - [Docker Desktop](https://www.docker.com/products/docker-desktop/) y luego:
    ```powershell
    docker run -d --name mongo-tutorias -p 27017:27017 -v mongo-tutorias:/data/db mongo:8
    ```
- Git

Verifica que Mongo responde:
```powershell
mongosh --eval "db.runCommand({ ping: 1 })"
# → { ok: 1 }
```

### 2. Backend
```powershell
cd backend
npm install
copy .env.example .env      # edita JWT_SECRET y las contraseñas SEED_*
npm run seed                # crea admin, usuario y 10 tutorías de ejemplo
npm run dev                 # http://localhost:3000/api/health
npm test                    # pruebas (no necesitan Mongo)
```

### 3. Frontend (en otra terminal)
```powershell
cd frontend
npm install
copy .env.example .env      # VITE_API_URL=http://localhost:3000/api
npm run dev                 # http://localhost:5173
```

---

## 🔌 Endpoints

Base: `/api`

**Formato de respuesta** (igual que Directorio Laguna): éxito → `{ "data": ... }`, error → `{ "error": "mensaje" }`. En errores de validación también viene `errores: { campo: mensaje }`.

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| GET | `/health` | — | `{ ok: true, servicio, mongo }` |
| POST | `/auth/register` | — | Crea cuenta (rol `usuario`). Body: `nombre, email, password` |
| POST | `/auth/login` | — | Devuelve `{ token, user }` |
| GET | `/auth/me` | Bearer | Usuario de la sesión |
| GET | `/tutorias/catalogos` | — | Enums: materias, modalidades, campus, días |
| GET | `/tutorias` | — | Lista. Filtros: `?materia=&modalidad=&campus=&q=` |
| GET | `/tutorias/:id` | — | Detalle |
| POST | `/tutorias` | Bearer | Crear |
| PUT | `/tutorias/:id` | Bearer (autor o admin) | Actualizar |
| DELETE | `/tutorias/:id` | Bearer **admin** | Eliminar |

**Ejemplos de filtros**
```
GET /api/tutorias?materia=Bases de Datos&modalidad=Presencial
GET /api/tutorias?campus=ITL Torreón&q=derivadas
```

**Modelo `Tutoria`**

| Campo | Tipo | Reglas |
|---|---|---|
| titulo | String | obligatorio, 5–100 |
| materia | String | obligatorio, enum (catálogo) |
| modalidad | String | obligatorio, enum: Presencial, En línea, Híbrida |
| campus | String | obligatorio, enum (ITL Torreón, UAdeC Torreón, UJED Gómez Palacio, ...) |
| tutorNombre | String | obligatorio |
| carrera | String | opcional |
| semestre | Number | 1–12 |
| descripcion | String | obligatorio, 20–1000 |
| dias | [String] | al menos 1, enum Lunes–Sábado |
| horario | String | obligatorio |
| cupo | Number | 1–30 (default 5) |
| costo | Number | ≥ 0 (0 = gratis) |
| contacto | String | obligatorio |
| creadoPor | ObjectId → User | lo pone la API desde el JWT |

**Códigos**: `200` OK, `201` creado, `400` datos inválidos, `401` sin sesión, `403` sin permiso (ej. DELETE sin ser admin), `404` no encontrado o id inválido, `409` correo duplicado, `500` error interno.

**Ejemplo de body (POST/PUT)**
```json
{
  "titulo": "Repaso de derivadas para el primer parcial",
  "materia": "Cálculo Diferencial",
  "modalidad": "Presencial",
  "campus": "ITL Torreón",
  "tutorNombre": "Mariana López",
  "carrera": "Ing. Industrial",
  "semestre": 5,
  "descripcion": "Límites, regla de la cadena y derivadas implícitas tipo examen.",
  "dias": ["Martes", "Jueves"],
  "horario": "16:00 - 18:00",
  "cupo": 8,
  "costo": 0,
  "contacto": "WhatsApp 871 123 4567"
}
```

La colección de Postman está en `docs/Tutorias-Laguna.postman_collection.json`. "Login" guarda el token y "Crear" guarda el id automáticamente.

---

## 🔑 Usuarios de prueba

`npm run seed` crea:
- **admin**: `admin@tutorias.mx`
- **usuario**: `usuario@tutorias.mx`

Las contraseñas se definen en `backend/.env` (`SEED_ADMIN_PASSWORD`, `SEED_USER_PASSWORD`) y **se entregan por Moodle / canal privado**, no en este repositorio.

---

## ☁️ Despliegue en OCI

**Producción:** http://163.192.154.196 · API: http://163.192.154.196/api/health

| Dato | Valor |
|---|---|
| Instancia | `ServerFullStack` (VM.Standard.E5.Flex, 1 OCPU, 12 GB) |
| Región | Mexico Central (Querétaro) |
| Sistema operativo | Rocky Linux 9.6 (x86_64) |
| Usuario SSH | `rocky` |
| Puertos abiertos (Security List) | 22 (SSH) y 80 (HTTP) |

```
Navegador ──► Nginx :80 ──┬── /        → /var/www/tutorias (build de React)
                          └── /api/*   → Node + Express :3000 (PM2) ──► MongoDB 127.0.0.1:27017
```

### 0. En la consola de OCI
1. Instancia en estado **Running** y su **IP pública**.
2. Subnet → **Security** → *Default Security List* → **Add Ingress Rules**: Source `0.0.0.0/0`, TCP, puerto **80**. (El **22** ya viene por defecto.)

### 1. Conectarse por SSH (Git Bash en Windows)
La llave privada (`.key`, sin `.pub`) se descarga al crear la instancia. Conviene copiarla fuera de OneDrive:
```bash
mkdir -p /c/llaves
cp RUTA/ssh-key-AAAA-MM-DD.key /c/llaves/
chmod 400 /c/llaves/ssh-key-AAAA-MM-DD.key
ssh -i /c/llaves/ssh-key-AAAA-MM-DD.key rocky@163.192.154.196
```

### 2. Node 22, npm, Git, Nginx y PM2
> Vite 8 necesita Node **22.12 o mayor**. En Rocky, `npm` es un paquete aparte de `nodejs`.
```bash
sudo dnf update -y
sudo dnf module reset -y nodejs
sudo dnf module enable -y nodejs:22
sudo dnf install -y nodejs npm git nginx nano
sudo npm install -g pm2
node -v && npm -v && pm2 -v
```

### 3. MongoDB en la misma instancia
```bash
sudo tee /etc/yum.repos.d/mongodb-org-8.0.repo > /dev/null <<'REPO'
[mongodb-org-8.0]
name=MongoDB Repository
baseurl=https://repo.mongodb.org/yum/redhat/9/mongodb-org/8.0/x86_64/
gpgcheck=1
enabled=1
gpgkey=https://www.mongodb.org/static/pgp/server-8.0.asc
REPO
sudo dnf install -y mongodb-org
sudo systemctl enable --now mongod
mongosh --quiet --eval "db.runCommand({ ping: 1 })"   # → { ok: 1 }
```
Mongo escucha solo en `127.0.0.1`: no queda expuesto a internet.

### 4. Firewall y SELinux
```bash
# Si firewalld está activo, abre HTTP (si dice "inactive" no hay nada que hacer)
sudo systemctl is-active firewalld && sudo firewall-cmd --permanent --add-service=http && sudo firewall-cmd --reload
# Permite que Nginx haga proxy a Node (sin esto /api da 502)
sudo setsebool -P httpd_can_network_connect 1
```

### 5. Backend con PM2
```bash
cd ~
git clone https://github.com/AndreaHernandez08/tutorias_laguna.git
cd tutorias_laguna/backend
npm ci --omit=dev
cat > .env <<ENV
PORT=3000
NODE_ENV=production
MONGODB_URI=mongodb://127.0.0.1:27017/tutorias_laguna
JWT_SECRET=$(openssl rand -hex 32)
JWT_EXPIRES_IN=8h
CORS_ORIGIN=http://163.192.154.196
SEED_ADMIN_NOMBRE=Administrador
SEED_ADMIN_EMAIL=admin@tutorias.mx
SEED_ADMIN_PASSWORD=<contraseña admin>
SEED_USER_NOMBRE=Usuario Demo
SEED_USER_EMAIL=usuario@tutorias.mx
SEED_USER_PASSWORD=<contraseña usuario>
ENV
npm run seed                      # → Tutorías insertadas: 10
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup                       # ejecutar la línea "sudo env PATH=..." que imprime
curl -s http://127.0.0.1:3000/api/health
```

### 6. Build del frontend
```bash
cd ~/tutorias_laguna/frontend
echo "VITE_API_URL=/api" > .env.production
npm ci
npm run build
sudo mkdir -p /var/www/tutorias
sudo cp -r dist/* /var/www/tutorias/
sudo restorecon -Rv /var/www/tutorias     # contexto SELinux para que Nginx pueda leerlos
```

### 7. Nginx
```bash
sudo cp ~/tutorias_laguna/deploy/nginx-tutorias.conf /etc/nginx/conf.d/tutorias.conf
sudo nginx -t
sudo systemctl enable --now nginx
sudo systemctl reload nginx
curl -s http://127.0.0.1/api/health
```
`nginx -t` muestra dos avisos `conflicting server name "_"` por el bloque de ejemplo de Rocky en `nginx.conf`. No afectan: nuestro `server` es `default_server` y es el que responde por la IP.

### 8. Probar
- http://163.192.154.196 → página de Tutorías Laguna con "API y base de datos en línea"
- http://163.192.154.196/api/health → `{"ok":true,"servicio":"tutorias-laguna","mongo":"conectado",...}`

### 🔁 Actualizar después de un merge a `main`
En el servidor existe `~/actualizar.sh`:
```bash
#!/bin/bash
set -e
cd ~/tutorias_laguna
git pull
cd backend && npm ci --omit=dev && pm2 restart tutorias-api
cd ../frontend && npm ci && npm run build
sudo cp -r dist/* /var/www/tutorias/
sudo restorecon -Rv /var/www/tutorias > /dev/null
echo "✅ Actualizado"
curl -s http://127.0.0.1/api/health; echo
```
Uso: `~/actualizar.sh`. No se vuelve a instalar nada ni se toca el `.env`.

### 🩺 Problemas comunes
| Síntoma | Causa / solución |
|---|---|
| No abre la IP | Falta la regla del puerto 80 en la Security List |
| `502 Bad Gateway` en `/api` | PM2 caído (`pm2 logs tutorias-api`) o falta `setsebool -P httpd_can_network_connect 1` |
| `403 Forbidden` en la página | Falta `restorecon` en `/var/www/tutorias` o no se copió `dist/` |
| Recargar `/tutorias/123` da 404 | Falta `try_files ... /index.html` en Nginx |
| La API no arranca | Mongo apagado: `sudo systemctl status mongod` |
| `npm: command not found` | `sudo dnf install -y npm` |
| `Status code: 404` al instalar Mongo | La `gpgkey` debe ser `https://www.mongodb.org/static/pgp/server-8.0.asc` |
| SSH: `Permission denied (publickey)` | Usuario incorrecto (`rocky`) o se usó el `.pub` en vez del `.key` |
| Error de CORS en local | `CORS_ORIGIN` en `backend/.env` debe ser `http://localhost:5173` |

---

## 🎬 Guion de demo (≤ 5 min)
1. Abrir http://163.192.154.196 y explicar en Inicio qué problema resuelve.
2. Ir al **Listado** y filtrar por materia + modalidad.
3. **Iniciar sesión** como `usuario`.
4. **Publicar** una tutoría desde el formulario; redirige al detalle.
5. El botón **Eliminar** no aparece porque no es admin (y la API responde 403).
6. Salir y entrar como **admin**, **eliminar** la tutoría; el listado se actualiza.
7. Evidencia en el servidor: `pm2 status`, `systemctl status nginx mongod`.

---

## ✅ Extras implementados
- CI en GitHub Actions: cada Pull Request corre las pruebas del backend y el build del frontend
- Edición (PUT) desde la UI, para el autor o el admin
- Colección de Postman en `docs/`
- Script de seed con datos de La Laguna (`npm run seed`)
