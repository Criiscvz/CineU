# Base de datos - CineU

## 1. Motor y ORM

La base de datos configurada es PostgreSQL y el ORM utilizado es Prisma. La definición principal está en `backend/prisma/schema.prisma`.

## 2. Entidades

| Entidad | Propósito | Relaciones principales |
| --- | --- | --- |
| User | Usuarios del sistema | Reservation, Favorite, Comment |
| Movie | Películas de cartelera | Showtime, Favorite, Comment |
| City | Ciudades disponibles | Cinema |
| Cinema | Sucursales o cines | City, Room, Showtime |
| Room | Salas de cine | Cinema, Seat, Showtime |
| Showtime | Funciones/horarios | Movie, Cinema, Room, Reservation |
| Seat | Asientos por sala | Room, ReservationSeat |
| Reservation | Reservas de usuarios | User, Showtime, ReservationSeat |
| Favorite | Películas favoritas | User, Movie |
| Promotion | Promociones activas | Sin relación declarada |
| Comment | Comentarios con imagen/ubicación | User, Movie, Cinema |

### User

Campos principales: `id`, `name`, `email`, `passwordHash`, `role`, `avatarUrl`, `phone`, `city`, `bio`, `favoriteCinemaId`, `favoriteGenres`, `createdAt`, `updatedAt`.

Relaciones: reservas, favoritos, comentarios y cine favorito.

### Movie

Campos: `id`, `title`, `synopsis`, `genre`, `durationMinutes`, `classification`, `posterUrl`, `bannerUrl`, `trailerUrl`, `releaseDate`, `status`, `category`, `createdAt`, `updatedAt`.

Relaciones: horarios, favoritos y comentarios.

### City

Campos: `id`, `name`.  
Relación: una ciudad tiene muchos cines.

### Cinema

Campos: `id`, `name`, `cityId`, `address`.  
Relaciones: ciudad, salas, horarios, comentarios y usuarios que lo tienen como favorito.

### Room

Campos: `id`, `cinemaId`, `name`, `roomType`, `totalRows`, `seatsPerRow`.  
Relaciones: cine, asientos y horarios.  
Restricción: `@@unique([cinemaId, name])`.

### Showtime

Campos: `id`, `movieId`, `cinemaId`, `roomId`, `showDate`, `showTime`, `price`, `language`, `format`, `status`.  
Relaciones: película, cine, sala y reservas.

### Seat

Campos: `id`, `roomId`, `row`, `number`, `status`.  
Relación: sala y asientos reservados.  
Restricción: `@@unique([roomId, row, number])`.

### Reservation

Campos: `id`, `userId`, `showtimeId`, `total`, `reservationCode`, `status`, `createdAt`.  
Relaciones: usuario, horario y asientos reservados.  
Restricción: `reservationCode` único.

### ReservationSeat

Tabla intermedia entre Reservation y Seat.  
Restricción: `@@unique([reservationId, seatId])`.

### Favorite

Campos: `id`, `userId`, `movieId`.  
Relaciones: usuario y película.  
Restricción: `@@unique([userId, movieId])`.

### Promotion

Campos: `id`, `title`, `description`, `imageUrl`, `active`, `startDate`, `endDate`.

### Comment

Campos: `id`, `userId`, `movieId`, `cinemaId`, `comment`, `imageUrl`, `locationText`, `latitude`, `longitude`, `createdAt`, `updatedAt`.

## 3. Enums

- `Role`: ADMIN, USER.
- `MovieStatus`: ACTIVE, INACTIVE.
- `MovieCategory`: NORMAL, PRESALE, PREMIERE.
- `RoomType`: TWO_D, THREE_D, VIP, XD.
- `ShowtimeStatus`: ACTIVE, INACTIVE.
- `SeatStatus`: AVAILABLE, DISABLED.
- `ReservationStatus`: CONFIRMED, CANCELLED.

## 4. Relaciones principales

```text
City 1 ─── * Cinema
Cinema 1 ─── * Room
Room 1 ─── * Seat
Movie 1 ─── * Showtime
Cinema 1 ─── * Showtime
Room 1 ─── * Showtime
User 1 ─── * Reservation
Showtime 1 ─── * Reservation
Reservation 1 ─── * ReservationSeat * ─── 1 Seat
User 1 ─── * Favorite * ─── 1 Movie
User 1 ─── * Comment
Movie 1 ─── * Comment
Cinema 1 ─── * Comment
```

## 5. Seeders

`backend/prisma/seed.ts` crea o actualiza:

- Usuario ADMIN: `admin@cineu.com`.
- Usuario USER: `user@cineu.com`.
- Ciudad Manta.
- CineU Mall del Pacífico.
- Sala 1 con asientos.
- Películas de ejemplo.
- Horarios.
- Comentarios.
- Promoción inicial.
