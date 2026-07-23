# Guía de capturas - CineU

## 1. Login

Pantalla: `src/app/login.tsx`.

Acción:

1. Abrir login.
2. Ingresar correo y contraseña.
3. Tomar captura antes o después de presionar el botón.

Debe verse:

- Campo correo.
- Campo contraseña.
- Botón iniciar sesión.
- Logo o título CineU.

Texto debajo: “Pantalla de inicio de sesión donde se valida el acceso del usuario mediante la API.”

## 2. Registro

Pantalla: `src/app/register.tsx`.

Debe verse:

- Nombre.
- Correo.
- Contraseña.
- Confirmar contraseña.
- Botón crear cuenta.

Texto debajo: “Formulario de registro con validaciones de campos y creación de usuario.”

## 3. Cartelera

Pantalla: `src/app/(user)/index.tsx`.

Debe verse:

- Carrusel.
- Películas.
- Filtro de ciudad.

Texto debajo: “Cartelera pública obtenida desde la API REST.”

## 4. Detalle de película

Pantalla: `src/app/movie/[id].tsx`.

Debe verse:

- Poster.
- Sinopsis.
- Horarios.
- Botón reservar.
- Comentarios.

Texto debajo: “Detalle de película con información consultada desde el backend.”

## 5. Selección de asientos

Pantalla: `src/app/seats/[showtimeId].tsx`.

Debe verse:

- Asientos libres.
- Asientos seleccionados.
- Asientos ocupados si existen.
- Botón confirmar.

Texto debajo: “Pantalla de selección de asientos y validación de disponibilidad.”

## 6. Confirmación o historial

Pantallas:

- `src/app/confirmation.tsx`
- `src/app/(user)/reservations.tsx`

Debe verse:

- Código de reserva.
- Total.
- Película, sala, cine u horario.
- Asientos.

Texto debajo: “Reserva registrada y consultada desde la base de datos.”

## 7. Perfil

Pantalla: `src/app/(user)/profile.tsx`.

Debe verse:

- Nombre.
- Correo.
- Rol.
- Botón editar perfil.

Texto debajo: “Perfil del usuario con datos almacenados y actualizables.”

## 8. Panel administrador

Pantalla: `src/app/admin/index.tsx`.

Debe verse:

- Estadísticas.
- Accesos a módulos.
- Botón cerrar sesión.

Texto debajo: “Dashboard administrativo para gestionar la información de CineU.”
