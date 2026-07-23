# Análisis técnico de consumo de APIs - CineU

## Archivos del proyecto revisados

- `package.json`
- `app.json`
- `README.md`
- `src/services/api.ts`
- `src/context/auth-context.tsx`
- `src/types/index.ts`
- `src/app/login.tsx`
- `src/app/register.tsx`
- `src/app/index.tsx`
- `src/app/(user)/index.tsx`
- `src/app/movie/[id].tsx`
- `src/app/seats/[showtimeId].tsx`
- `src/app/confirmation.tsx`
- `src/app/(user)/favorites.tsx`
- `src/app/(user)/promotions.tsx`
- `src/app/(user)/reservations.tsx`
- `src/app/(user)/profile.tsx`
- `src/app/admin/index.tsx`
- `src/app/admin/movies.tsx`
- `src/app/admin/showtimes.tsx`
- `src/app/admin/cities.tsx`
- `src/app/admin/cinemas.tsx`
- `src/app/admin/rooms.tsx`
- `src/app/admin/promotions.tsx`
- `src/app/admin/reservations.tsx`
- `src/app/admin/comments.tsx`
- `src/components/admin-resource.tsx`
- `backend/package.json`
- `backend/src/server.ts`
- `backend/src/routes/auth-routes.ts`
- `backend/src/routes/api-routes.ts`
- `backend/src/controllers/auth-controller.ts`
- `backend/src/middlewares/auth.ts`
- `backend/prisma/schema.prisma`
- `backend/prisma/seed.ts`
- Migraciones dentro de `backend/prisma/migrations`

## Tecnologías verificadas

### Frontend móvil

- Expo SDK 54.
- React Native 0.81.5.
- TypeScript.
- Expo Router.
- Axios para peticiones HTTP.
- `expo-secure-store` para guardar el token `cineu_token`.
- `expo-image-picker` para imágenes.
- `expo-location` para ubicación.
- `@expo/vector-icons` para iconos.

### Backend

- Node.js.
- Express 5.
- TypeScript.
- Prisma ORM.
- PostgreSQL.
- JWT con `jsonwebtoken`.
- `bcryptjs` para cifrar contraseñas.
- `multer` para carga de imágenes.
- `cors` y `dotenv`.

### Base de datos

El proveedor definido en Prisma es PostgreSQL:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

## Servicio HTTP del frontend

Archivo principal: `src/services/api.ts`.

Funciones verificadas:

- `api`: instancia Axios con `baseURL`.
- `tokenStore`: obtiene, guarda y elimina el token JWT con SecureStore.
- Interceptor de request: agrega `Authorization: Bearer token`.
- Interceptor de response: transforma errores del backend en mensajes.
- `buildImageUrl`, `getImageUrl`, `toAbsoluteUrl`: construyen URLs de imágenes.
- `uploadMultipart`: envía formularios con archivo usando `multipart/form-data`.

## Flujo real de inicio de sesión

1. Pantalla: `src/app/login.tsx`.
2. El usuario ingresa correo y contraseña.
3. Se llama a `login(email, password)` desde `src/context/auth-context.tsx`.
4. El contexto ejecuta `api.post('/auth/login', { email, password })`.
5. Backend: `POST /api/auth/login`, definido en `auth-routes.ts` y procesado por `login` en `auth-controller.ts`.
6. El backend busca el usuario por correo y compara la contraseña con `bcrypt.compare`.
7. Si es correcto, devuelve `{ token, user }`.
8. El frontend guarda el token en SecureStore y redirige:
   - `ADMIN` a `/admin`.
   - `USER` a `/(user)`.

## Flujo real para consultar películas

1. Pantalla: `src/app/(user)/index.tsx`.
2. Se ejecutan llamadas simultáneas:
   - `api.get('/movies')`
   - `api.get('/cities')`
   - `api.get('/showtimes')`
3. Backend: `GET /api/movies` consulta películas con `status: 'ACTIVE'`.
4. La pantalla muestra carrusel y secciones de cartelera.
5. El detalle de película usa `api.get('/movies/{id}')` en `src/app/movie/[id].tsx`.

## Flujo real para horarios, salas y asientos

1. La pantalla de detalle recibe la película y sus horarios desde `GET /api/movies/{id}`.
2. La pantalla principal también consulta horarios con `GET /api/showtimes`.
3. Al seleccionar una función, se navega a `src/app/seats/[showtimeId].tsx`.
4. Esa pantalla llama a `GET /api/showtimes/{id}/seats`.
5. El backend calcula la disponibilidad:
   - `AVAILABLE`
   - `OCCUPIED`
   - `DISABLED`
6. Los asientos ocupados se calculan desde reservas confirmadas.

## Flujo real para registrar una reserva

1. Pantalla: `src/app/seats/[showtimeId].tsx`.
2. El usuario selecciona asientos disponibles.
3. Se envía `api.post('/reservations', { showtimeId, seatIds })`.
4. El backend valida:
   - Que exista el horario.
   - Que horario y película estén activos.
   - Que los asientos pertenezcan a la sala.
   - Que los asientos no estén ocupados.
5. Se crea una reserva con código `CINE-AÑO-XXXXXX`.
6. El frontend redirige a `src/app/confirmation.tsx`.

## Endpoints reales encontrados

### Autenticación

| Método | Endpoint |
| --- | --- |
| POST | `/api/auth/register` |
| POST | `/api/auth/login` |
| GET | `/api/auth/me` |

### Rutas públicas y de usuario

| Método | Endpoint |
| --- | --- |
| GET | `/api/movies` |
| GET | `/api/movies/:id` |
| GET | `/api/movies/:movieId/comments` |
| GET | `/api/cities` |
| GET | `/api/cinemas` |
| GET | `/api/rooms` |
| GET | `/api/showtimes` |
| GET | `/api/showtimes/:id/seats` |
| GET | `/api/promotions` |
| GET | `/api/favorites` |
| POST | `/api/favorites/:movieId` |
| DELETE | `/api/favorites/:movieId` |
| POST | `/api/reservations` |
| GET | `/api/reservations/my` |
| PUT | `/api/reservations/:id/cancel` |
| GET | `/api/comments` |
| POST | `/api/comments` |
| DELETE | `/api/comments/:id` |
| PUT | `/api/users/profile` |
| PUT | `/api/users/avatar` |

### Rutas administrativas

| Método | Endpoint |
| --- | --- |
| GET | `/api/admin/movies` |
| POST | `/api/admin/movies` |
| PUT | `/api/admin/movies/:id` |
| DELETE | `/api/admin/movies/:id` |
| GET | `/api/admin/showtimes` |
| POST | `/api/admin/showtimes` |
| PUT | `/api/admin/showtimes/:id` |
| DELETE | `/api/admin/showtimes/:id` |
| POST | `/api/admin/cities` |
| PUT | `/api/admin/cities/:id` |
| DELETE | `/api/admin/cities/:id` |
| POST | `/api/admin/cinemas` |
| PUT | `/api/admin/cinemas/:id` |
| DELETE | `/api/admin/cinemas/:id` |
| POST | `/api/admin/rooms` |
| PUT | `/api/admin/rooms/:id` |
| DELETE | `/api/admin/rooms/:id` |
| POST | `/api/admin/promotions` |
| PUT | `/api/admin/promotions/:id` |
| DELETE | `/api/admin/promotions/:id` |
| GET | `/api/admin/reservations` |
| GET | `/api/admin/comments` |
| DELETE | `/api/admin/comments/:id` |
| GET | `/api/admin/stats` |

## Métodos HTTP encontrados

- `GET`: consultas de películas, ciudades, cines, salas, horarios, asientos, promociones, favoritos, reservas, comentarios y estadísticas.
- `POST`: registro, login, creación de películas, comentarios, favoritos, reservas y recursos administrativos.
- `PUT`: actualización de películas, horarios, perfil, avatar, cancelación de reservas y recursos administrativos.
- `DELETE`: eliminación de favoritos, comentarios y recursos administrativos.
- `PATCH`: no se encontró ningún endpoint PATCH en el backend.

## Pantallas relacionadas con consumo de API

- `login.tsx`: login.
- `register.tsx`: registro.
- `(user)/index.tsx`: cartelera, ciudades y horarios.
- `movie/[id].tsx`: detalle de película, comentarios, favoritos y publicación de comentarios.
- `seats/[showtimeId].tsx`: consulta de asientos y creación de reserva.
- `confirmation.tsx`: muestra datos recibidos tras reservar.
- `(user)/favorites.tsx`: favoritos.
- `(user)/promotions.tsx`: promociones.
- `(user)/reservations.tsx`: historial y cancelación de reservas.
- `(user)/profile.tsx`: perfil y actualización de datos.
- `admin/index.tsx`: estadísticas administrativas.
- `admin/movies.tsx`: administración de películas.
- `admin/showtimes.tsx`: administración de horarios.
- `admin/cities.tsx`, `admin/cinemas.tsx`, `admin/rooms.tsx`, `admin/promotions.tsx`: administración de recursos mediante `AdminResource`.
- `admin/reservations.tsx`: consulta administrativa de reservas.
- `admin/comments.tsx`: moderación de comentarios.

## Entidades o tablas principales

Modelos Prisma encontrados:

- `User`
- `Movie`
- `City`
- `Cinema`
- `Room`
- `Showtime`
- `Seat`
- `Reservation`
- `ReservationSeat`
- `Favorite`
- `Promotion`
- `Comment`

Enums encontrados:

- `Role`
- `MovieStatus`
- `MovieCategory`
- `RoomType`
- `ShowtimeStatus`
- `SeatStatus`
- `ReservationStatus`

## Diferencias o puntos observados entre frontend y backend

- El backend tiene `PUT /api/users/avatar`, pero la pantalla de perfil usa principalmente `PUT /api/users/profile` mediante `uploadMultipart`.
- El backend expone `GET /api/comments`, aunque la pantalla de detalle usa `GET /api/movies/:movieId/comments` y el panel admin usa `GET /api/admin/comments`.
- Las pantallas administrativas de cines y salas usan campos de texto para algunos IDs (`cityId`, `cinemaId`) mediante `AdminResource`, mientras que la pantalla de horarios sí usa selectores para película, ciudad, cine y sala.
- No se encontraron endpoints PATCH.
- No se encontró una pantalla administrativa específica de usuarios; sí existe autenticación, perfil de usuario y roles ADMIN/USER.

## Funciones confirmadas en código

- Inicio de sesión con JWT.
- Registro de usuarios con rol USER.
- Consulta de cartelera pública.
- Consulta de detalle de película.
- Consulta de horarios.
- Consulta visual de asientos.
- Registro de reservas.
- Historial y cancelación de reservas del usuario.
- Favoritos.
- Comentarios con imagen y ubicación opcional.
- Promociones.
- Perfil editable con imagen.
- Panel administrativo para películas, horarios, ciudades, cines, salas, promociones, reservas, comentarios y estadísticas.

## Funciones mencionadas en la actividad que no se confirmaron como módulo completo

- No se confirmó un módulo administrativo completo para gestionar usuarios.
- No se encontró uso de método PATCH.
- No se encontró compra de comida, lo cual coincide con el alcance del proyecto.
