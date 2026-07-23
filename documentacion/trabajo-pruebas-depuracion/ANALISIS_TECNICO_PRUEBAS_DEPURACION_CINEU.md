# Análisis técnico - Tema 4.3 Pruebas y depuración en CineU

## Archivos revisados

### Frontend

- `package.json`
- `app.json`
- `src/services/api.ts`
- `src/context/auth-context.tsx`
- `src/app/login.tsx`
- `src/app/register.tsx`
- `src/app/(user)/index.tsx`
- `src/app/movie/[id].tsx`
- `src/app/seats/[showtimeId].tsx`
- `src/app/confirmation.tsx`
- `src/app/(user)/favorites.tsx`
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
- `src/types/index.ts`

### Backend

- `backend/package.json`
- `backend/src/server.ts`
- `backend/src/routes/auth-routes.ts`
- `backend/src/routes/api-routes.ts`
- `backend/src/controllers/auth-controller.ts`
- `backend/src/middlewares/auth.ts`
- `backend/prisma/schema.prisma`
- `backend/prisma/seed.ts`
- Migraciones en `backend/prisma/migrations`

## Tecnologías encontradas

### Frontend móvil

- Expo SDK 54.
- React Native 0.81.5.
- TypeScript.
- Expo Router.
- Axios.
- Expo SecureStore.
- Expo Image Picker.
- Expo Location.
- `@expo/vector-icons`.

### Backend

- Node.js.
- Express 5.
- TypeScript.
- Prisma ORM.
- PostgreSQL.
- JWT con `jsonwebtoken`.
- Contraseñas cifradas con `bcryptjs`.
- Carga de imágenes con `multer`.
- CORS y dotenv.

## Navegación entre pantallas

El proyecto usa Expo Router. Se verificaron rutas como:

- `src/app/index.tsx`: splash inicial y redirección según rol.
- `src/app/login.tsx`: inicio de sesión.
- `src/app/register.tsx`: registro.
- `src/app/(user)/index.tsx`: cartelera.
- `src/app/movie/[id].tsx`: detalle de película.
- `src/app/seats/[showtimeId].tsx`: selección de asientos.
- `src/app/confirmation.tsx`: confirmación de reserva.
- `src/app/(user)/reservations.tsx`: historial de reservas.
- `src/app/admin/index.tsx`: panel administrativo.

En `auth-context.tsx`, después de login o registro, el usuario `ADMIN` se redirige a `/admin` y el usuario `USER` a `/(user)`.

## Validación de formularios

Validaciones verificadas:

- Login: exige correo y contraseña.
- Registro: exige nombre, correo, contraseña, confirmación, formato de correo y longitud mínima de contraseña.
- Perfil: exige nombre al actualizar.
- Comentarios: el backend exige comentario no vacío y una película o cine asociado.
- Reserva: exige seleccionar al menos un asiento.
- Administración de películas: exige título, sinopsis, género, clasificación, duración y poster al crear.
- Administración de horarios: exige película, cine, sala, fecha, hora y precio.

## Peticiones HTTP y manejo de errores

El archivo `src/services/api.ts` define la instancia Axios. Verificado:

- `baseURL` se obtiene desde `EXPO_PUBLIC_API_URL` o desde valores por plataforma.
- Se agrega token JWT mediante interceptor de request.
- Los errores del backend se transforman en mensajes para el usuario.
- Si el backend no responde, se muestra un mensaje de conexión con la URL usada.
- `uploadMultipart` se usa para enviar formularios con imagen.

## Token JWT

El token se guarda con SecureStore usando la clave `cineu_token`. Al iniciar la app, `AuthProvider` intenta leer el token y consultar `GET /api/auth/me`. Si la consulta falla, elimina el token. En login o registro exitoso, guarda el token y redirige según el rol.

## Películas y horarios

La cartelera consume:

- `GET /api/movies`
- `GET /api/cities`
- `GET /api/showtimes`

El detalle de película consume:

- `GET /api/movies/:id`
- `GET /api/movies/:movieId/comments`
- `GET /api/favorites`, si hay usuario autenticado.

El backend filtra películas públicas por `status: 'ACTIVE'`.

## Asientos y reservas

La pantalla `src/app/seats/[showtimeId].tsx` consume:

- `GET /api/showtimes/:id/seats`
- `POST /api/reservations`

El backend calcula la disponibilidad de asientos según:

- `AVAILABLE`
- `OCCUPIED`
- `DISABLED`

Para registrar la reserva, el backend usa una transacción Prisma y valida que:

- El horario exista y esté activo.
- La película esté activa.
- Los asientos pertenezcan a la sala.
- Los asientos estén disponibles.
- No exista una reserva confirmada para esos asientos.

## Favoritos, comentarios y perfil

Favoritos:

- `GET /api/favorites`
- `POST /api/favorites/:movieId`
- `DELETE /api/favorites/:movieId`

Comentarios:

- `GET /api/movies/:movieId/comments`
- `POST /api/comments`
- `DELETE /api/comments/:id`
- Admin: `GET /api/admin/comments` y `DELETE /api/admin/comments/:id`

Perfil:

- `PUT /api/users/profile`
- Existe también `PUT /api/users/avatar`, aunque la pantalla de perfil usa principalmente `/users/profile`.

## Endpoints relacionados con la actividad

| Método | Endpoint | Uso relacionado |
| --- | --- | --- |
| POST | `/api/auth/login` | Prueba de login y errores de credenciales |
| POST | `/api/auth/register` | Prueba de formulario de registro |
| GET | `/api/movies` | Consulta de cartelera |
| GET | `/api/movies/:id` | Detalle de película |
| GET | `/api/showtimes` | Consulta de horarios |
| GET | `/api/showtimes/:id/seats` | Carga de asientos |
| POST | `/api/reservations` | Registro de reserva |
| GET | `/api/reservations/my` | Historial del usuario |
| PUT | `/api/reservations/:id/cancel` | Cancelación de reserva |
| PUT | `/api/users/profile` | Actualización del perfil |

## Tipos de pruebas seleccionados

1. Pruebas de navegación entre pantallas.
2. Pruebas de formularios y botones.
3. Pruebas de conexión con API.
4. Pruebas de almacenamiento y persistencia.
5. Pruebas de reserva de asientos.

## Posibles errores encontrados y soluciones propuestas

### Error 1: fallo de conexión con la API

Base en código: `src/services/api.ts` maneja errores cuando `error.request` existe y no hay respuesta.  
Posibles causas: backend apagado, IP incorrecta, red diferente o uso de localhost desde celular.  
Solución: iniciar backend, revisar `EXPO_PUBLIC_API_URL`, usar IP local correcta y mostrar opción de reintentar.

### Error 2: intento de reservar asiento ocupado

Base en código: `POST /api/reservations` verifica ocupación dentro de una transacción Prisma.  
Posibles causas: disponibilidad desactualizada o dos usuarios reservando al mismo tiempo.  
Solución: volver a consultar asientos, mantener validación del backend, mostrar mensaje de error y actualizar la pantalla.

### Error 3: formulario con información incorrecta

Base en código: login, registro, perfil, comentarios, películas y horarios tienen validaciones.  
Posibles causas: campos vacíos, correo inválido, contraseña corta, datos de horario incompletos o comentario vacío.  
Solución: validar en frontend y backend, mostrar mensajes claros y evitar solicitudes duplicadas mientras se procesa.

### Error 4: token inválido o sesión vencida

Base en código: `AuthProvider` elimina el token si `GET /api/auth/me` falla.  
Solución: borrar sesión local, volver al modo invitado y pedir inicio de sesión cuando la acción requiera usuario.

## Pruebas realmente ejecutadas

Se ejecutaron únicamente comandos seguros, sin modificar datos de PostgreSQL y sin migraciones:

| Comando | Resultado |
| --- | --- |
| `npx.cmd tsc --noEmit` | Finalizó con código 0. No se reportaron errores TypeScript en frontend. |
| `npx.cmd tsc --noEmit -p backend\tsconfig.json` | Finalizó con código 0. No se reportaron errores TypeScript en backend. |
| `npx.cmd expo-doctor` | Ejecutó 18 checks: 17 pasaron y 1 falló por diferencia de patch en `expo` (`~54.0.36` esperado, `54.0.35` encontrado). No se corrigió porque la instrucción fue no modificar código/configuración. |
| Búsqueda de rutas con `rg` | Se confirmaron endpoints reales del backend y llamadas Axios del frontend. |
| Búsqueda de capturas | No se encontraron capturas reales del flujo login/asientos/reservas; solo assets, logos, imágenes de Expo y archivos subidos. |
| Verificación del DOCX con `python-docx` | Se confirmó que el archivo Word se generó y contiene 21 párrafos y 5 tablas. No se pudo renderizar a PDF porque no están disponibles `soffice`, `libreoffice` ni `pandoc` en el entorno. |

## Pruebas propuestas, no ejecutadas

- Probar manualmente login con credenciales válidas e inválidas.
- Probar registro con correo inválido y contraseña menor a 6 caracteres.
- Probar consulta de cartelera con backend encendido y apagado.
- Probar reserva seleccionando asientos disponibles.
- Simular dos usuarios intentando reservar el mismo asiento.
- Probar actualización de perfil con y sin imagen.
- Probar creación y eliminación de comentarios.
- Probar favoritos con sesión iniciada y sin sesión.

## Diferencias encontradas entre frontend y backend

- El backend tiene `PUT /api/users/avatar`, pero la pantalla de perfil usa principalmente `PUT /api/users/profile` con multipart.
- El backend tiene `GET /api/comments`, aunque el detalle de película usa `GET /api/movies/:movieId/comments` y administración usa `GET /api/admin/comments`.
- No se encontraron rutas PATCH.
- Las pantallas administrativas de cines y salas usan campos de texto para IDs mediante `AdminResource`; la pantalla de horarios sí usa selectores para película, ciudad, cine y sala.
- `expo-doctor` detectó que `expo` está en versión `54.0.35` y espera `~54.0.36`.

## Funcionalidades verificadas en archivos

- Login y registro.
- Persistencia de token JWT.
- Modo invitado para pantallas públicas.
- Cartelera y detalle de película.
- Horarios y asientos.
- Reserva y confirmación.
- Historial y cancelación de reservas.
- Favoritos.
- Comentarios con imagen y ubicación opcional.
- Perfil editable.
- Panel administrativo de películas, horarios, ciudades, cines, salas, promociones, reservas, comentarios y estadísticas.
