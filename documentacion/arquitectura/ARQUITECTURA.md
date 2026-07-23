# Arquitectura - CineU

## 1. Arquitectura real encontrada

Aunque la consigna menciona Laravel, el código real de CineU usa Express como backend. La arquitectura verificada es:

```text
Frontend móvil Expo React Native
        ↓
Axios - src/services/api.ts
        ↓
Backend Node.js / Express
        ↓
Rutas, controladores y middlewares
        ↓
Prisma ORM
        ↓
PostgreSQL
```

## 2. Frontend

La aplicación móvil está creada con Expo y React Native. Usa Expo Router para navegación por archivos y Axios para consumir la API.

| Elemento | Archivo/carpeta | Función |
| --- | --- | --- |
| Navegación | `src/app` | Rutas Expo Router |
| API | `src/services/api.ts` | Axios, token y errores |
| Sesión | `src/context/auth-context.tsx` | Login, registro y logout |
| UI | `src/components` | Componentes reutilizables |
| Tipos | `src/types/index.ts` | Tipos TypeScript |

Estructura principal:

```text
src/
├── app/
├── components/
├── context/
├── services/
├── styles/
├── types/
└── utils/
```

## 3. Backend

El backend está en `backend/src`.

```text
backend/src/
├── config/prisma.ts
├── controllers/auth-controller.ts
├── middlewares/auth.ts
├── routes/auth-routes.ts
├── routes/api-routes.ts
├── server.ts
└── types.ts
```

## 4. Flujo de autenticación

```text
Login/Register
     ↓
AuthContext
     ↓
POST /api/auth/login o /api/auth/register
     ↓
auth-controller.ts
     ↓
bcrypt + JWT
     ↓
SecureStore guarda cineu_token
     ↓
Redirección por rol
```

## 5. Flujo de reserva

```text
Cartelera
   ↓
Detalle de película
   ↓
Horario
   ↓
GET /api/showtimes/:id/seats
   ↓
Selección de asientos
   ↓
POST /api/reservations
   ↓
Transacción Prisma
   ↓
PostgreSQL
   ↓
Confirmación
```

## 6. Consumo de API

El archivo `src/services/api.ts` centraliza:

- URL base.
- Token JWT.
- Interceptores.
- Manejo de errores.
- Construcción de URLs de imágenes.
- Subida multipart.

## 7. Seguridad

El middleware `authenticate` valida JWT. El middleware `adminOnly` restringe rutas administrativas al rol ADMIN.

## 8. Archivos estáticos

El backend sirve `/uploads` como carpeta estática para imágenes subidas.
