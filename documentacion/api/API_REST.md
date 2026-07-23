# API REST - CineU

## 1. Base

La API se monta en Express desde `backend/src/server.ts`:

- Health: `/api/health`
- Auth: `/api/auth`
- Rutas generales: `/api`

El frontend consume la API desde `src/services/api.ts` usando Axios.

## 1.1 Resumen de endpoints principales

| Módulo | Método | Ruta | Protección |
| --- | --- | --- | --- |
| Auth | POST | `/api/auth/register` | Pública |
| Auth | POST | `/api/auth/login` | Pública |
| Auth | GET | `/api/auth/me` | JWT |
| Películas | GET | `/api/movies` | Pública |
| Películas | GET | `/api/movies/:id` | Pública |
| Horarios | GET | `/api/showtimes` | Pública |
| Asientos | GET | `/api/showtimes/:id/seats` | Pública |
| Reservas | POST | `/api/reservations` | JWT |
| Perfil | PUT | `/api/users/profile` | JWT |
| Admin | GET | `/api/admin/stats` | JWT + ADMIN |

## 2. Autenticación

### POST `/api/auth/register`

Descripción: registra un usuario con rol USER.  
Body:

```json
{ "name": "Usuario CineU", "email": "user@cineu.com", "password": "password123" }
```

Respuesta:

```json
{ "token": "jwt", "user": { "id": 1, "name": "Usuario", "email": "user@cineu.com", "role": "USER" } }
```

Errores: 400 por datos inválidos, 409 por correo registrado.

### POST `/api/auth/login`

Descripción: valida credenciales y devuelve token JWT.  
Body:

```json
{ "email": "admin@cineu.com", "password": "password123" }
```

Errores: 400 si faltan datos, 401 si credenciales son incorrectas.

### GET `/api/auth/me`

Descripción: devuelve el usuario autenticado.  
Header: `Authorization: Bearer <token>`.  
Errores: 401 si no hay token o es inválido, 404 si el usuario no existe.

## 3. Películas

### GET `/api/movies`

Descripción: lista películas activas.  
Parámetros: ninguno.  
Respuesta: arreglo de películas con campos como `id`, `title`, `synopsis`, `genre`, `durationMinutes`, `posterUrl`, `status`, `category`.

### GET `/api/movies/:id`

Descripción: devuelve una película activa y sus horarios activos.  
Parámetro: `id`.  
Errores: 404 si no existe o no está activa.

### GET `/api/admin/movies`

Descripción: lista todas las películas para administración.  
Requiere ADMIN.

### POST `/api/admin/movies`

Descripción: crea película.  
Requiere ADMIN y acepta `multipart/form-data` con poster.  
Body/campos: `title`, `synopsis`, `genre`, `durationMinutes`, `classification`, `releaseDate`, `status`, `category`, `trailerUrl`, `poster`.  
Errores: 400 por datos inválidos.

### PUT `/api/admin/movies/:id`

Descripción: actualiza película.  
Requiere ADMIN. Conserva poster si no se sube uno nuevo.

### DELETE `/api/admin/movies/:id`

Descripción: elimina película.  
Requiere ADMIN.  
Errores: 409 si existen datos relacionados.

## 4. Ciudades, cines y salas

### GET `/api/cities`

Lista ciudades.

### POST `/api/admin/cities`

Crea ciudad. Requiere ADMIN. Body: `name`.

### PUT `/api/admin/cities/:id`

Actualiza ciudad. Requiere ADMIN.

### DELETE `/api/admin/cities/:id`

Elimina ciudad. Requiere ADMIN.

### GET `/api/cinemas`

Lista cines. Parámetro opcional: `cityId`.

### POST `/api/admin/cinemas`

Crea cine. Body: `name`, `cityId`, `address`.

### PUT `/api/admin/cinemas/:id`

Actualiza cine.

### DELETE `/api/admin/cinemas/:id`

Elimina cine.

### GET `/api/rooms`

Lista salas. Parámetro opcional: `cinemaId`.

### POST `/api/admin/rooms`

Crea sala y genera asientos automáticamente. Body: `cinemaId`, `name`, `roomType`, `totalRows`, `seatsPerRow`.

### PUT `/api/admin/rooms/:id`

Actualiza nombre y tipo de sala.

### DELETE `/api/admin/rooms/:id`

Elimina sala si no tiene relaciones que lo impidan.

## 5. Horarios

### GET `/api/showtimes`

Descripción: lista horarios activos de películas activas.  
Parámetros opcionales: `movieId`, `cinemaId`, `date`, `cityId`.

### GET `/api/admin/showtimes`

Lista todos los horarios con película, cine, ciudad y sala. Requiere ADMIN.

### POST `/api/admin/showtimes`

Crea horario. Body: `movieId`, `cinemaId`, `roomId`, `showDate`, `showTime`, `price`, `language`, `format`, `status`.

### PUT `/api/admin/showtimes/:id`

Actualiza horario.

### DELETE `/api/admin/showtimes/:id`

Elimina horario.

## 6. Asientos y reservas

### GET `/api/showtimes/:id/seats`

Descripción: devuelve asientos de la sala del horario con `availability`: `AVAILABLE`, `OCCUPIED` o `DISABLED`.  
Parámetro: `id` de horario.  
Errores: 404 si el horario no existe.

### POST `/api/reservations`

Descripción: crea una reserva.  
Requiere USER autenticado.  
Body:

```json
{ "showtimeId": 1, "seatIds": [1, 2] }
```

Respuesta: reserva con código, total, asientos y horario.  
Errores: 400 si no hay asientos, 409 si horario/asientos no están disponibles.

### GET `/api/reservations/my`

Lista reservas del usuario autenticado.

### PUT `/api/reservations/:id/cancel`

Cancela una reserva confirmada del usuario.

### GET `/api/admin/reservations`

Lista reservas para administración.

## 7. Favoritos

### GET `/api/favorites`

Lista favoritos del usuario autenticado.

### POST `/api/favorites/:movieId`

Agrega una película activa a favoritos.

### DELETE `/api/favorites/:movieId`

Elimina favorito.

## 8. Comentarios

### GET `/api/comments`

Lista comentarios.

### GET `/api/movies/:movieId/comments`

Lista comentarios de una película.

### POST `/api/comments`

Crea comentario. Requiere autenticación. Acepta imagen opcional con `multipart/form-data`. Campos: `movieId`, `cinemaId`, `comment`, `image`, `imageUrl`, `locationText`, `latitude`, `longitude`.

### DELETE `/api/comments/:id`

Elimina comentario propio.

### GET `/api/admin/comments`

Lista comentarios para administración.

### DELETE `/api/admin/comments/:id`

Elimina cualquier comentario. Requiere ADMIN.

## 9. Perfil

### PUT `/api/users/profile`

Actualiza perfil. Campos: `name`, `avatarUrl`, `phone`, `city`, `bio`, `favoriteGenres`, `image`.

### PUT `/api/users/avatar`

Actualiza avatar del usuario.

## 10. Promociones y estadísticas

### GET `/api/promotions`

Lista promociones activas.

### POST `/api/admin/promotions`

Crea promoción. Body: `title`, `description`, `imageUrl`, `active`, `startDate`, `endDate`.

### PUT `/api/admin/promotions/:id`

Actualiza promoción.

### DELETE `/api/admin/promotions/:id`

Elimina promoción.

### GET `/api/admin/stats`

Devuelve conteos de películas, horarios, reservas, comentarios y promociones activas.

## 11. Métodos no encontrados

No se encontraron endpoints `PATCH` en el backend.
