# Tutorías Laguna 📚

![CI](https://github.com/AndreaHernandez08/tutorias_laguna/actions/workflows/ci.yml/badge.svg)

**Proyecto #7 del catálogo: Tutorías entre estudiantes. Entidad: `Tutoria`**
Desarrollo Web Fullstack I, Proyecto Final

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

Probado con **Rocky Linux 9 / Oracle Linux 9**. Si el sistema operativo del lab es otro, cambia `dnf` por el gestor que use.

### 0. En la consola de OCI
1. Instancia en estado **Running**, con la llave SSH que descargaste al crearla.
2. **Security List / NSG** de la subred, en Ingress Rules: TCP **22** y TCP **80** desde `0.0.0.0/0`.
3. Anota la **IP pública**.

### 1. Conectarse por SSH (PowerShell en Windows)
```powershell
ssh -i C:\ruta\a\tu-llave.key rocky@IP_PUBLICA
# En Oracle Linux el usuario es "opc"
```
Si marca error de permisos de la llave en Windows:
```powershell
icacls C:\ruta\a\tu-llave.key /inheritance:r /grant:r "$($env:USERNAME):R"
```

### 2. Paquetes base, Node 20, Git y Nginx
```bash
sudo dnf update -y
sudo dnf module enable -y nodejs:20
sudo dnf install -y nodejs git nginx
sudo npm install -g pm2
node -v && npm -v
```

### 3. MongoDB en la misma instancia
```bash
sudo tee /etc/yum.repos.d/mongodb-org-8.0.repo > /dev/null <<'EOF'
[mongodb-org-8.0]
name=MongoDB Repository
baseurl=https://repo.mongodb.org/yum/redhat/9/mongodb-org/8.0/$basearch/
gpgcheck=1
enabled=1
gpgkey=https://pgp.mongodb.com/server-8.0.asc
EOF

sudo dnf install -y mongodb-org
sudo systemctl enable --now mongod
mongosh --eval "db.runCommand({ ping: 1 })"   # → ok: 1
```
Mongo queda escuchando solo en `127.0.0.1:27017`, que es lo correcto: el puerto no se abre al exterior.

### 4. Firewall y SELinux (Rocky/Oracle Linux)
```bash
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --reload
# Permite que Nginx haga proxy a Node (sin esto /api da 502)
sudo setsebool -P httpd_can_network_connect 1
```

### 5. Clonar el repo y levantar la API con PM2
```bash
cd ~
git clone https://github.com/AndreaHernandez08/tutorias_laguna.git
cd tutorias_laguna/backend
npm ci --omit=dev

cp .env.example .env
nano .env
#   NODE_ENV=production
#   JWT_SECRET=<cadena larga nueva>        (puedes generarla con: openssl rand -hex 32)
#   CORS_ORIGIN=http://IP_PUBLICA
#   SEED_*_PASSWORD=<contraseñas reales>

npm run seed
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup        # copia y ejecuta el comando "sudo env PATH=..." que te imprime
pm2 status         # tutorias-api → online
curl http://127.0.0.1:3000/api/health
```

### 6. Build del frontend
```bash
cd ~/tutorias_laguna/frontend
echo "VITE_API_URL=/api" > .env.production
npm ci
npm run build
sudo mkdir -p /var/www/tutorias
sudo cp -r dist/* /var/www/tutorias/
sudo restorecon -Rv /var/www/tutorias     # contexto SELinux correcto
```

### 7. Nginx
```bash
sudo cp ~/tutorias_laguna/deploy/nginx-tutorias.conf /etc/nginx/conf.d/tutorias.conf
```
En Rocky/Oracle Linux, `/etc/nginx/nginx.conf` ya trae un bloque `server { listen 80 default_server; ... }`. **Comenta o borra ese bloque** para que no choque con el nuestro:
```bash
sudo nano /etc/nginx/nginx.conf
sudo nginx -t
sudo systemctl enable --now nginx
sudo systemctl reload nginx
```

### 8. Probar
Abre `http://IP_PUBLICA` en el navegador y prueba el flujo: login, listar y crear.
API: `http://IP_PUBLICA/api/health`

**Plan B si el puerto 80 no abre** (túnel SSH):
```powershell
ssh -i C:\ruta\llave.key -L 8080:127.0.0.1:80 rocky@IP_PUBLICA
# luego abre http://localhost:8080
```

### 🔁 Redeploy (después de un `git push`)
```bash
cd ~/tutorias_laguna && git pull
cd backend && npm ci --omit=dev && pm2 restart tutorias-api
cd ../frontend && npm ci && npm run build && sudo cp -r dist/* /var/www/tutorias/ && sudo restorecon -Rv /var/www/tutorias
```

### 🩺 Problemas comunes
| Síntoma | Causa / solución |
|---|---|
| No abre la IP | Falta la regla del puerto 80 en la Security List o en firewalld |
| `502 Bad Gateway` en `/api` | PM2 caído (`pm2 logs tutorias-api`) o falta `setsebool -P httpd_can_network_connect 1` |
| `403 Forbidden` en la página | Falta `restorecon` en `/var/www/tutorias` o no se copió `dist/` |
| Recargar `/tutorias/123` da 404 | Falta `try_files ... /index.html` en Nginx |
| La API no arranca | Mongo apagado: `sudo systemctl status mongod` |
| Error de CORS en local | `CORS_ORIGIN` en `backend/.env` debe ser `http://localhost:5173` |

---

## 🎬 Guion de demo (≤ 5 min)
1. Abrir `http://IP_PUBLICA` y explicar en Inicio qué problema resuelve.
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
