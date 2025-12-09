# Backend - Taller PC

## Instalación local

```bash
cd backend
npm install
cp .env.example .env
# editar .env (JWT_SECRET, SMTP settings, ADMIN_PASSWORD)
npm run dev
```

Admin por defecto se crea con variables de entorno ADMIN_EMAIL/ADMIN_PASSWORD.

## Endpoints
- POST /api/auth/login {email,password}
- POST /api/clients {name,email,phone}
- POST /api/technicians (admin)
- GET /api/technicians (admin)
- POST /api/tickets (public) - form-data supports 'attachment' file
- GET /api/tickets (admin) - admite query params ?status=open&assigned_to=1
- PUT /api/tickets/:id/assign (admin) {technician_id}
- PUT /api/tickets/:id (admin) actualizar ticket
- GET /api/activity (admin)

# Notas de producción
- El servidor usa almacenamiento local para uploads; para producción usar S3 o similar.
- Configurar SMTP real para notificaciones.
