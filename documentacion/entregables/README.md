# CineU

Aplicación móvil híbrida para gestión y consulta de cartelera de cine. El proyecto permite ver películas, horarios, promociones y comentarios; además, usuarios autenticados pueden reservar asientos, guardar favoritos, comentar y editar su perfil. El administrador puede gestionar películas, horarios, ciudades, cines, salas, reservas, promociones, comentarios y estadísticas.

## Tecnologías

### Frontend

| Capa | Tecnología |
| --- | --- |
| App móvil | Expo React Native |
| Lenguaje | TypeScript |
| Navegación | Expo Router |
| HTTP | Axios |
| Token | Expo SecureStore |
| Backend | Express + Prisma |
| Base de datos | PostgreSQL |

- Expo SDK 54.
- React Native.
- TypeScript.
- Expo Router.
- Axios.
- Expo SecureStore.
- Expo Image Picker.
- Expo Location.

### Backend

- Node.js.
- Express.
- TypeScript.
- Prisma.
- PostgreSQL.
- JWT.
- bcryptjs.
- multer.

> Nota: el backend real no es Laravel; está implementado con Express y Prisma.

## Instalación

```bash
cd C:\Proyecto-Final\CineU\cineu-mobile
npm install
cd backend
npm install
```

## Configuración

Frontend `.env`:

```env
EXPO_PUBLIC_API_URL=http://IP_DE_TU_PC:3000/api
```

Backend `.env`:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/cine_u_db"
JWT_SECRET="change_this_secret"
PORT=3000
```

## Base de datos

```bash
cd C:\Proyecto-Final\CineU\cineu-mobile\backend
npx prisma migrate dev
npx prisma db seed
```

## Ejecución

Backend:

```bash
cd C:\Proyecto-Final\CineU\cineu-mobile\backend
npm run dev
```

Expo:

```bash
cd C:\Proyecto-Final\CineU\cineu-mobile
npx expo start -c
```

## API

Endpoints principales:

- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/movies`
- `GET /api/movies/:id`
- `GET /api/showtimes`
- `GET /api/showtimes/:id/seats`
- `POST /api/reservations`
- `GET /api/reservations/my`
- `PUT /api/users/profile`

## Estructura

```text
cineu-mobile/
├── src/
├── backend/
├── assets/
└── documentacion/
```

## Capturas

**PEGAR CAPTURA AQUÍ:** Login o registro.  
**PEGAR CAPTURA AQUÍ:** Cartelera o detalle.  
**PEGAR CAPTURA AQUÍ:** Selección de asientos o confirmación.

## Usuarios de prueba

- ADMIN: `admin@cineu.com` / `password123`
- USER: `user@cineu.com` / `password123`

## Licencia

Proyecto académico desarrollado para la asignatura Aplicaciones Móviles Híbridas.
