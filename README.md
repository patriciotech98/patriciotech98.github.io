# Taller PC - Fullstack (FULL)

Esta entrega contiene:
- backend/ (Express + SQLite + uploads + email + auth)
- frontend/ (Vite + React + Tailwind, admin panel, public ticket form)

## Despliegue recomendado
- Backend: Railway (o Heroku). Subir la carpeta `backend`.
- Frontend: GitHub Pages (o Vercel). Subir la carpeta `frontend`.

### Frontend -> GitHub Pages
1. En `frontend/vite.config.js` ajustar `base` si tu repo no es raíz.
2. Crear repo en GitHub y subir `frontend`.
3. Agregar `VITE_API_URL` como variable en Actions or build.
4. Usar `gh-pages` o GitHub Actions para desplegar `dist`.

### Backend -> Railway
1. Crear proyecto en Railway e importar repo (carpeta backend).
2. Setear variables de entorno de `.env.example` en Railway.
3. Deploy.

## Ejecutar localmente
### Backend
```
cd backend
npm install
cp .env.example .env
# editar .env
npm run dev
```
### Frontend
```
cd frontend
npm install
cp .env.example .env
# editar .env (VITE_API_URL)
npm run dev
```
