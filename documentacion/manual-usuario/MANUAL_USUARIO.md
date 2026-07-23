# Manual de usuario - CineU

## 1. Introducción

CineU es una aplicación móvil para consultar películas, ver horarios, reservar asientos, guardar favoritos, revisar promociones, comentar experiencias y administrar la cartelera.

## 2. Instalación y ejecución

Para usar la app en desarrollo:

| Elemento | Comando o acción |
| --- | --- |
| Backend | `npm run dev` dentro de `backend` |
| Expo | `npx expo start -c` en la raíz |
| Celular físico | Usar IP local en `EXPO_PUBLIC_API_URL` |
| Emulador Android | Usar `http://10.0.2.2:3000/api` |

1. Iniciar el backend:

```bash
cd C:\Proyecto-Final\CineU\cineu-mobile\backend
npm run dev
```

2. Iniciar Expo:

```bash
cd C:\Proyecto-Final\CineU\cineu-mobile
npx expo start -c
```

3. Si se usa celular físico, configurar `EXPO_PUBLIC_API_URL` con la IP local del computador.

## 3. Inicio de sesión

1. Abrir la pantalla **Login**.
2. Ingresar correo y contraseña.
3. Presionar **Iniciar sesión**.
4. Si el usuario es ADMIN, la app abre el panel administrativo.
5. Si el usuario es USER, la app abre la cartelera.

Credenciales seed verificadas:

- ADMIN: `admin@cineu.com` / `password123`
- USER: `user@cineu.com` / `password123`

**PEGAR CAPTURA AQUÍ**  
Descripción: pantalla de inicio de sesión con correo, contraseña y botón de envío.

## 4. Registro

1. Desde login, presionar **Regístrate**.
2. Ingresar nombre, correo, contraseña y confirmación.
3. La app valida campos vacíos, correo y coincidencia de contraseña.
4. Al registrarse, el backend crea el usuario con rol USER.

## 5. Cartelera

La pantalla principal muestra películas activas, ciudades y horarios. Permite abrir el detalle de una película y revisar datos como título, sinopsis, género, duración y clasificación.

**PEGAR CAPTURA AQUÍ**  
Descripción: cartelera principal con carrusel y tarjetas de películas.

## 6. Detalle de película

En el detalle se puede:

- Ver sinopsis.
- Ver duración, clasificación y género.
- Abrir trailer si existe link.
- Ver horarios disponibles.
- Agregar o quitar favoritos si hay sesión iniciada.
- Ver comentarios.
- Publicar comentarios con foto y ubicación si hay sesión iniciada.

## 7. Reservar asientos

1. Abrir una película.
2. Elegir un horario disponible.
3. Seleccionar asientos.
4. Presionar **Confirmar**.
5. La app muestra una pantalla de confirmación con código y total.

**PEGAR CAPTURA AQUÍ**  
Descripción: selección de asientos con estados libre, elegido y ocupado.

## 8. Historial de reservas

La pantalla **Reservas** muestra las reservas del usuario autenticado. Si una reserva está confirmada, se puede cancelar mediante el botón correspondiente.

**PEGAR CAPTURA AQUÍ**  
Descripción: historial con código de reserva, película, cine, horario y asientos.

## 9. Favoritos

El usuario autenticado puede guardar películas como favoritas desde el detalle. La pantalla Favoritos muestra las películas guardadas.

## 10. Promociones

La pantalla Promociones muestra promociones activas obtenidas desde el backend.

## 11. Perfil

La pantalla Perfil permite:

- Ver nombre, correo, rol, ciudad, teléfono, bio y géneros favoritos.
- Editar perfil.
- Tomar foto o elegir una imagen de galería.
- Guardar cambios.
- Cerrar sesión.

## 12. Panel administrador

El administrador puede acceder a:

- Películas.
- Cartelera/Horarios.
- Ciudades.
- Cines.
- Salas.
- Reservas.
- Promociones.
- Comentarios.
- Estadísticas.

## 13. Cerrar sesión

En Perfil o Dashboard admin, presionar **Cerrar sesión**. La app elimina el token local y vuelve al modo usuario/invitado.
