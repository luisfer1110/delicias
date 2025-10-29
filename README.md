# Delicias Bakery — Monorepo Next.js + NestJS

Aplicación web profesional para una panadería, migrada y consolidada en un monorepo con:
- Frontend: Next.js 15 (App Router, SSR/SSG), Tailwind CSS.
- Backend: NestJS 11 (JWT, Prisma), MySQL como base de datos.

## 🚀 Características

### Frontend (Next.js)
- Ruteo por archivos (App Router) y metadata por página.
- SSR/SSG donde aporta rendimiento (catálogo, páginas públicas).
- Autenticación con token JWT almacenado en cookie.
- Protección de rutas mediante `src/middleware.ts` (usuario y admin).
- Rewrites de `/api/*` y `/uploads/*` hacia el backend NestJS.
- Componentes de UI y diseño admin en `src/design/admin/`.

### Backend (NestJS)
- Módulos para autenticación, usuarios, productos, categorías, pedidos y facturación.
- Validación con `class-validator` y `ValidationPipe` global.
- JWT con expiración de 24h y estrategia Passport.
- Prisma ORM con `provider = "mysql"` y modelos listos para producción.
- Servido de archivos estáticos en `/uploads` (imágenes de productos).
- Documentación de API con Swagger en `/api/docs` y YAML en `/api/docs-yaml`.

## 📁 Estructura del Proyecto

```
delicias/
├── backend/               # NestJS + Prisma (MySQL)
│   ├── src/               # Módulos, controladores y servicios
│   ├── prisma/            # Esquema Prisma (MySQL)
│   ├── uploads/           # Archivos subidos (servidos en /uploads)
│   └── scripts/seed-admin.js
├── frontend/              # Next.js (App Router)
│   ├── src/app/           # Rutas y layouts
│   ├── src/components/    # Componentes UI
│   ├── src/context/       # Contextos (Auth, Cart)
│   └── next.config.ts     # Rewrites hacia backend
└── package.json           # Scripts del monorepo
```

## 📋 Requisitos Previos

- Node.js 18+ (recomendado 20+).
- MySQL 8.x en local o en servicio gestionado.
- npm (o yarn/pnpm).

## ⚙️ Configuración

1) Instalar dependencias del monorepo:

```bash
npm run install-all
```

2) Backend — Variables de entorno (`backend/.env`):

```env
PORT=5001
DATABASE_URL="mysql://usuario:password@localhost:3306/delicias"
JWT_SECRET="tu_jwt_secret_seguro"
# Opcional para seeding del admin por defecto
ADMIN_EMAIL="admin@delicias.com"
ADMIN_PASSWORD="admin123"
```

3) Inicializar Prisma (si es primera vez):

```bash
cd backend
npx prisma migrate dev
npx prisma generate
```

4) Sembrar admin por defecto (opcional):

```bash
cd backend
npm run seed:admin
```

## ▶️ Ejecución en Desarrollo

Desde la raíz del monorepo:

```bash
npm run dev
```

- Frontend (Next): http://localhost:3005
- Backend (Nest): http://localhost:5001

El frontend reescribe `/api/*` y `/uploads/*` hacia el backend, por lo que las llamadas `axios` a `/api/...` funcionan sin configurar dominios manualmente.

## ☁️ Despliegue en Hosting (cPanel / NodeJS)

Este proyecto está listo para alojarse en un hosting con cPanel que soporte Node.js y MySQL (como el plan que muestras). Recomendación: usar dos aplicaciones Node separadas y, si tienes subdominios, apuntar cada una a su propio subdominio:

- Backend NestJS: api.tudominio.com
- Frontend Next.js: tudominio.com

Pasos sugeridos:

1) Preparar variables de entorno

- Copia `backend/.env.example` a `backend/.env` y ajusta:
  - `DATABASE_URL` con los datos de tu MySQL del hosting.
  - `JWT_SECRET` con una clave segura.
  - `PORT` puede quedar, Passenger lo sobrescribe.
- Copia `frontend/.env.example` a `frontend/.env` y ajusta:
  - `NEXT_PUBLIC_API_BASE_URL` a la URL pública del backend (por ejemplo `https://api.tudominio.com`).

2) Base de datos (MySQL en el hosting)

- Crea la base de datos y usuario en cPanel (MySQL® Databases).
- Conecta desde tu equipo (Workbench) o desde el Terminal de cPanel y ejecuta:

```bash
cd backend
npx prisma db push      # crea tablas según el schema
npx prisma generate     # genera el cliente de Prisma
npm run seed:admin      # opcional: crea admin por defecto
```

3) Desplegar Backend (NestJS)

- En cPanel, abre “Application Manager” (Node.js) y crea una nueva App:
  - Application Root: `backend`
  - Startup file: `dist/main.js`
  - Node version: la más nueva disponible (18+)
- En el Terminal de cPanel (o por SSH):

```bash
cd backend
npm install
npm run build   # genera dist/
```

- Define las variables de entorno en la App (PORT, DATABASE_URL, JWT_SECRET).
- Reinicia la App desde cPanel para que Passenger levante tu backend.

4) Desplegar Frontend (Next.js)

- Crea otra App Node para el frontend:
  - Application Root: `frontend`
  - Startup file: `.next/standalone/server.js` (alternativa: `node_modules/next/dist/bin/next`, pero lo recomendado es usar `next start`)
- En el Terminal de cPanel:

```bash
cd frontend
npm install
npm run build
npm run start   # cPanel/Passenger asignará el PORT automáticamente
```

- Asegúrate de que `NEXT_PUBLIC_API_BASE_URL` apunte al dominio del backend. Los rewrites de `next.config.ts` redirigen `/api/*` y `/uploads/*` hacia ese backend.

5) Archivos de subida

- El backend sirve `/uploads` desde `backend/uploads`. Si necesitas subir imágenes desde cPanel/File Manager, colócalas dentro de esa carpeta.

6) SSL y dominio

- Activa SSL en cPanel (AutoSSL/LetsEncrypt) y usa `https://` tanto en el frontend como en el backend.

7) Alternativas

- Si tu hosting limita procesos Node, puedes exportar el frontend estático:

```bash
cd frontend
npm run build && npx next export
```

- Esto generará `out/` que puedes publicar como sitio estático. Ten en cuenta que ciertas páginas que usan SSR o autenticación avanzada pueden requerir el modo servidor (`next start`).

## ⬆️ Subir a GitHub

Para subir todo el monorepo a GitHub:

```bash
git init
git add .
git commit -m "Proyecto Delicias listo para hosting"
git branch -M main
git remote add origin https://github.com/tu-usuario/delicias.git
git push -u origin main
```

Consejos:
- No subas tus `.env` reales. Usa los `.env.example` como plantilla.
- Asegúrate de que `frontend/next.config.ts` tenga `NEXT_PUBLIC_API_BASE_URL` acorde al dominio de producción.

## 🧪 Pruebas

- Backend (Nest):
```bash
cd backend
npm run test
npm run test:e2e
```

- Frontend (Next): pendiente de integrar pruebas (p. ej. Vitest/Playwright).

## 🔐 Usuarios por Defecto

Si ejecutaste el seed:
- Admin: `admin@delicias.com` / `admin123` (puedes cambiarlo en `.env`).

## 🧰 Tecnologías

### Frontend
- Next.js 15, React 19, Tailwind CSS 4, Framer Motion, Lucide React, Swiper.

### Backend
- NestJS 11, Prisma, JWT, Bcrypt, Swagger.

## 📖 Notas de Migración

- Se eliminó la app independiente de React (CRA/Vite/React Router DOM). El frontend ahora es 100% Next.js con App Router.
- Las rutas protegidas se manejan vía `middleware.ts` y verificación en backend.
- Las llamadas a API se realizan contra `/api/*`, y son atendidas por NestJS mediante rewrites definidos en `next.config.ts`.

## 📄 Licencia

MIT.

## 📞 Soporte

Para soporte o preguntas, contacta a: soporte@delicias.com

---

¡Gracias por usar Delicias Bakery! 🥖🧁