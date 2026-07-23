# Manual técnico - CineU

## 1. Estructura general

```text
cineu-mobile/
├── app.json
├── package.json
├── src/
│   ├── app/
│   ├── components/
│   ├── context/
│   ├── services/
│   ├── styles/
│   ├── types/
│   └── utils/
├── backend/
│   ├── src/
│   └── prisma/
└── documentacion/
```

## 2. Frontend

El frontend usa Expo, React Native, TypeScript y Expo Router. La navegación se basa en archivos dentro de `src/app`.

| Área | Archivo | Descripción |
| --- | --- | --- |
| API | `src/services/api.ts` | Configura Axios, token y errores |
| Sesión | `src/context/auth-context.tsx` | Maneja usuario autenticado |
| Pantallas | `src/app` | Rutas móviles |
| Componentes | `src/components` | UI reutilizable |
| Estilos | `src/styles/theme.ts` | Colores y tarjetas |

Archivos principales:

- `src/services/api.ts`: cliente Axios, token, errores y URLs de imágenes.
- `src/context/auth-context.tsx`: sesión, login, registro, perfil y logout.
- `src/components/ui.tsx`: componentes básicos reutilizables.
- `src/types/index.ts`: tipos principales.

## 3. Backend

El backend real es Node.js con Express y TypeScript. No se encontró Laravel.

Archivos principales:

- `backend/src/server.ts`: configuración del servidor.
- `backend/src/routes/auth-routes.ts`: rutas de autenticación.
- `backend/src/routes/api-routes.ts`: rutas principales y administrativas.
- `backend/src/controllers/auth-controller.ts`: login, registro y usuario actual.
- `backend/src/middlewares/auth.ts`: autenticación y rol admin.
- `backend/src/config/prisma.ts`: cliente Prisma.

## 4. Base de datos

La base se define con Prisma en `backend/prisma/schema.prisma` y usa PostgreSQL.

Modelos principales: User, Movie, City, Cinema, Room, Showtime, Seat, Reservation, ReservationSeat, Favorite, Promotion y Comment.

## 5. Variables de entorno

Frontend:

```env
EXPO_PUBLIC_API_URL=http://IP_DE_TU_PC:3000/api
```

Backend:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/cine_u_db"
JWT_SECRET="change_this_secret"
PORT=3000
```

## 6. Instalación

```bash
cd C:\Proyecto-Final\CineU\cineu-mobile
npm install
cd backend
npm install
```

## 7. Base de datos

Crear la base PostgreSQL configurada en `DATABASE_URL`. Luego:

```bash
cd C:\Proyecto-Final\CineU\cineu-mobile\backend
npx prisma migrate dev
npx prisma db seed
```

No ejecutar migraciones destructivas sin respaldo.

## 8. Ejecución

Backend:

```bash
cd C:\Proyecto-Final\CineU\cineu-mobile\backend
npm run dev
```

Frontend:

```bash
cd C:\Proyecto-Final\CineU\cineu-mobile
npx expo start -c
```

## 9. Dependencias principales

Frontend: `expo`, `expo-router`, `react-native`, `axios`, `expo-secure-store`, `expo-image-picker`, `expo-location`, `@expo/vector-icons`.

Backend: `express`, `@prisma/client`, `prisma`, `jsonwebtoken`, `bcryptjs`, `multer`, `cors`, `dotenv`.

## 10. Verificación técnica

Comandos seguros ejecutados:

- `npx.cmd tsc --noEmit`: frontend sin errores TypeScript.
- `npx.cmd tsc --noEmit -p backend\tsconfig.json`: backend sin errores TypeScript.
- `npx.cmd prisma validate`: schema válido.
- `npx.cmd expo-doctor`: 17/18, con observación de patch de Expo.
