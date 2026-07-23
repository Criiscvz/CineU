# Informe técnico del proyecto CineU

## Portada

**Universidad Laica Eloy Alfaro de Manabí**  
**Carrera:** Ingeniería en Tecnologías de la Información  
**Asignatura:** Aplicaciones Móviles Híbridas  
**Proyecto final:** CineU  
**Integrantes:** Cristhian Chávez, ____________________, ____________________  
**Docente:** ____________________  
**Curso:** ____________________  
**Fecha:** ____________________

## Índice

1. Introducción  
2. Objetivos  
3. Alcance  
4. Tecnologías  
5. Arquitectura  
6. Frontend móvil  
7. Backend  
8. Base de datos  
9. API REST  
10. Módulos y pantallas  
11. Navegación  
12. Pruebas  
13. Conclusiones

## 1. Introducción

CineU es una aplicación móvil híbrida desarrollada para consultar cartelera de cine, revisar películas, seleccionar horarios, reservar asientos y administrar información del sistema. El proyecto está dividido en una aplicación móvil Expo React Native y un backend API que se comunica con una base de datos PostgreSQL mediante Prisma.

## 2. Objetivos

- Desarrollar una aplicación móvil para consultar películas, horarios, promociones, favoritos, comentarios y reservas.
- Implementar autenticación con roles de usuario y administrador.
- Consumir una API REST desde el frontend móvil usando Axios.
- Persistir la información del sistema en PostgreSQL.
- Documentar la arquitectura, endpoints, base de datos, pruebas y uso del sistema.

## 3. Alcance

El proyecto permite usar la app como invitado para ver cartelera, películas, horarios, promociones y comentarios. Con sesión de usuario permite reservar asientos, agregar favoritos, comentar, subir imágenes en comentarios, actualizar perfil y revisar reservas. Con rol administrador permite gestionar películas, horarios, ciudades, cines, salas, promociones, reservas, comentarios y estadísticas.

No se encontró compra de comida ni un módulo completo de administración de usuarios.

## 4. Tecnologías

| Capa | Tecnología verificada |
| --- | --- |
| Frontend móvil | Expo SDK 54, React Native 0.81.5, TypeScript, Expo Router |
| Consumo API | Axios, interceptores, manejo de errores |
| Almacenamiento local | Expo SecureStore para token JWT |
| Funciones nativas | Expo Image Picker y Expo Location |
| Backend real | Node.js, Express 5, TypeScript |
| ORM | Prisma |
| Base de datos | PostgreSQL |
| Seguridad | JWT, bcryptjs, middleware de autenticación y rol admin |
| Carga de archivos | multer y carpeta `uploads` |

> Nota: la rúbrica menciona Laravel, pero en el código real no existe Laravel. El backend implementado es Express con Prisma.

## 5. Arquitectura

```text
App móvil CineU
       ↓
Axios - src/services/api.ts
       ↓
API REST Express
       ↓
Rutas, controladores y middlewares
       ↓
Prisma ORM
       ↓
PostgreSQL
```

## 6. Frontend móvil

El frontend está en `src/` y usa Expo Router. Las pantallas principales verificadas son:

- Splash: `src/app/index.tsx`
- Login: `src/app/login.tsx`
- Registro: `src/app/register.tsx`
- Cartelera/Home: `src/app/(user)/index.tsx`
- Detalle de película: `src/app/movie/[id].tsx`
- Selección de asientos: `src/app/seats/[showtimeId].tsx`
- Confirmación: `src/app/confirmation.tsx`
- Favoritos: `src/app/(user)/favorites.tsx`
- Promociones: `src/app/(user)/promotions.tsx`
- Reservas: `src/app/(user)/reservations.tsx`
- Perfil: `src/app/(user)/profile.tsx`
- Panel admin y módulos: `src/app/admin/`

## 7. Backend

El backend está en `backend/` y se ejecuta con `tsx watch src/server.ts`. El archivo `backend/src/server.ts` configura Express, CORS, JSON, archivos estáticos de `uploads`, health check y las rutas `/api/auth` y `/api`.

La autenticación se encuentra en `backend/src/controllers/auth-controller.ts`, `backend/src/routes/auth-routes.ts` y `backend/src/middlewares/auth.ts`.

## 8. Base de datos

La base de datos se define en `backend/prisma/schema.prisma`. Las entidades principales son:

User, Movie, City, Cinema, Room, Showtime, Seat, Reservation, ReservationSeat, Favorite, Promotion y Comment.

## 9. API REST

La API incluye rutas públicas, rutas protegidas por JWT y rutas administrativas protegidas por rol ADMIN. Algunos endpoints reales son:

- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/movies`
- `GET /api/movies/:id`
- `GET /api/showtimes`
- `GET /api/showtimes/:id/seats`
- `POST /api/reservations`
- `PUT /api/users/profile`
- `GET /api/admin/stats`

## 10. Módulos y pantallas

Módulos verificados:

- Autenticación.
- Cartelera y películas.
- Horarios y asientos.
- Reservas.
- Favoritos.
- Comentarios.
- Promociones.
- Perfil.
- Administración de películas, horarios, ciudades, cines, salas, reservas, promociones, comentarios y estadísticas.

## 11. Navegación

La navegación usa Expo Router. El usuario ADMIN se redirige al panel `/admin` y el USER o invitado al grupo `/(user)`. El detalle de película usa ruta dinámica `/movie/[id]` y la selección de asientos usa `/seats/[showtimeId]`.

## 12. Pruebas

Pruebas ejecutadas de forma segura:

- `npx.cmd tsc --noEmit`: sin errores TypeScript en frontend.
- `npx.cmd tsc --noEmit -p backend\tsconfig.json`: sin errores TypeScript en backend.
- `npx.cmd prisma validate`: schema Prisma válido.
- `npx.cmd expo-doctor`: 17/18 checks pasaron; detectó diferencia de patch en Expo (`54.0.35` instalado, `~54.0.36` esperado).

## 13. Conclusiones

CineU cumple con una arquitectura móvil híbrida conectada a una API REST y una base de datos PostgreSQL. La app implementa autenticación, navegación, consumo de API, persistencia de sesión, reservas y módulos administrativos. La principal diferencia frente a una rúbrica que exija Laravel es que el backend real no usa Laravel, sino Node.js con Express y Prisma.
