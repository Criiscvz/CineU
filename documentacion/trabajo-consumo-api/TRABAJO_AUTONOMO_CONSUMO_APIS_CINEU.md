# UNIVERSIDAD LAICA ELOY ALFARO DE MANABÍ

Carrera: Ingeniería en Tecnologías de la Información  
Asignatura: Aplicaciones Móviles Híbridas  
Unidad: Unidad 4 – Persistencia de datos y pruebas en entornos multiplataforma  
Tema: 4.2 Consumo de APIs  
Proyecto final: Aplicación móvil CineU  
Integrantes:
- Cristhian Chávez
- ______________________________
- ______________________________
- ______________________________

Docente: ______________________________  
Curso: ______________________________  
Fecha: ______________________________

## 1. INTRODUCCIÓN BREVE

Una API es un medio que permite que una aplicación se comunique con otro sistema para solicitar o enviar información. En una aplicación móvil como CineU, la API es importante porque conecta la interfaz del usuario con el backend, donde se procesan datos como películas, horarios, comentarios, favoritos, perfiles y reservas. De esta manera, la app no trabaja con información fija, sino con datos reales que vienen del servidor.

## 2. CONCEPTOS BÁSICOS

- **API:** conjunto de rutas que permiten que la aplicación móvil se comunique con el backend.
- **Endpoint:** dirección específica de la API que realiza una acción, por ejemplo `/api/movies`.
- **JSON:** formato de texto usado para enviar y recibir datos entre la app y el servidor.
- **Backend:** parte del sistema que procesa la lógica, valida datos y se conecta con la base de datos.
- **Frontend móvil:** aplicación Expo React Native que ve y utiliza el usuario.
- **GET:** método para consultar información.
- **POST:** método para crear o enviar información nueva.
- **PUT:** método para actualizar información existente.
- **PATCH:** método para actualizar parcialmente información; en el backend revisado no se encontraron rutas PATCH.
- **DELETE:** método para eliminar información.

Ejemplo JSON relacionado con una película del sistema:

```json
{
  "title": "Horizonte Rojo",
  "genre": "Ciencia ficción",
  "durationMinutes": 128,
  "classification": "12+",
  "status": "ACTIVE",
  "category": "PREMIERE"
}
```

## 3. IMPORTANCIA DEL CONSUMO DE APIS EN UNA APLICACIÓN MÓVIL

El consumo de APIs permite que CineU muestre información actualizada desde el backend. En el proyecto revisado, la app consulta películas, ciudades, horarios, asientos disponibles, promociones, comentarios y reservas. También envía información al servidor cuando un usuario inicia sesión, se registra, agrega favoritos, publica comentarios, actualiza su perfil o confirma una reserva de asientos. Sin la API, la aplicación móvil solo podría mostrar información estática y no podría guardar acciones reales de los usuarios.

## 4. RELACIÓN CON EL PROYECTO FINAL

La aplicación móvil CineU consume información como la cartelera de películas, detalle de películas, horarios, cines, salas, asientos, comentarios, promociones y reservas del usuario. También envía datos al backend, por ejemplo credenciales de login, datos de registro, actualización de perfil, comentarios con imagen o ubicación, películas favoritas y reservas con los asientos seleccionados.

Las pantallas conectadas con la API incluyen login, registro, inicio/cartelera, detalle de película, selección de asientos, confirmación de reserva, historial de reservas, favoritos, promociones, perfil y panel administrativo. En el panel administrativo se consumen rutas para películas, horarios, ciudades, cines, salas, promociones, reservas, comentarios y estadísticas.

La información se almacena en PostgreSQL mediante modelos como User, Movie, City, Cinema, Room, Showtime, Seat, Reservation, ReservationSeat, Favorite, Promotion y Comment. El frontend móvil no se conecta directamente a PostgreSQL; la comunicación se realiza así: la app envía solicitudes HTTP al backend Express, el backend usa Prisma para consultar o modificar PostgreSQL y luego responde en formato JSON a la aplicación móvil.

## 5. PROPUESTA DE ENDPOINTS PARA EL PROYECTO

| Funcionalidad | Método | Endpoint | Descripción |
| --- | --- | --- | --- |
| Inicio de sesión | POST | `/api/auth/login` | Valida correo y contraseña; devuelve usuario y token JWT. |
| Registro de usuario | POST | `/api/auth/register` | Crea un usuario con rol USER y devuelve sesión. |
| Listado de películas | GET | `/api/movies` | Consulta películas activas para la cartelera pública. |
| Detalle de película | GET | `/api/movies/{id}` | Consulta una película activa con sus horarios. |
| Consulta de horarios | GET | `/api/showtimes` | Lista funciones activas; permite filtros por película, cine, ciudad o fecha. |
| Consulta de asientos | GET | `/api/showtimes/{id}/seats` | Devuelve asientos disponibles, ocupados o deshabilitados de una función. |
| Registrar reserva | POST | `/api/reservations` | Guarda una reserva con el horario y los asientos seleccionados. |
| Actualizar perfil | PUT | `/api/users/profile` | Actualiza datos del usuario y puede recibir imagen de perfil. |

## 6. ESQUEMA DEL FUNCIONAMIENTO

```text
Aplicación móvil CineU
        ↓
Servicio HTTP del frontend: src/services/api.ts
        ↓
Endpoint de la API
        ↓
Rutas y controladores del backend Express
        ↓
Base de datos PostgreSQL mediante Prisma
        ↓
Respuesta JSON
        ↓
Aplicación móvil CineU
```

Ejemplo real: para consultar la cartelera, la pantalla principal llama a `api.get('/movies')`. Esa solicitud llega al endpoint `GET /api/movies`, el backend consulta el modelo `Movie` en PostgreSQL y responde con una lista de películas activas en JSON.

Otro ejemplo real: para reservar, la pantalla de asientos consulta primero `GET /api/showtimes/{id}/seats`. Luego, cuando el usuario selecciona asientos, envía `POST /api/reservations` con `showtimeId` y `seatIds`. El backend valida que los asientos pertenezcan a la sala, revisa que no estén ocupados y crea la reserva.

## 7. CONCLUSIÓN GRUPAL

Las APIs son fundamentales para que CineU funcione como una aplicación móvil conectada a datos reales. Gracias al consumo de APIs, el usuario puede consultar películas y horarios, seleccionar asientos, guardar favoritos, comentar experiencias y revisar sus reservas. Además, el administrador puede gestionar la información de la cartelera desde el backend. Esto demuestra que la comunicación entre frontend móvil, backend y base de datos es una parte esencial del desarrollo de aplicaciones móviles híbridas.
