# Análisis del proyecto CineU

## Archivos analizados

Se revisaron archivos de frontend, backend, Prisma, rutas, pantallas, servicios, contexto, documentación existente y configuración general.

## Tecnologías detectadas

- Frontend: Expo, React Native, TypeScript, Expo Router.
- Backend: Node.js, Express, TypeScript.
- Base de datos: PostgreSQL.
- ORM: Prisma.
- Autenticación: JWT y bcryptjs.
- Consumo API: Axios.
- Almacenamiento local: Expo SecureStore.
- Funciones nativas: Image Picker y Location.

## Arquitectura

```text
Expo React Native
→ Axios
→ Express API
→ Prisma
→ PostgreSQL
```

## Pantallas encontradas

- Splash.
- Login.
- Registro.
- Home/cartelera.
- Detalle de película.
- Selección de asientos.
- Confirmación.
- Favoritos.
- Promociones.
- Reservas.
- Perfil.
- Dashboard admin.
- Admin películas.
- Admin horarios.
- Admin ciudades.
- Admin cines.
- Admin salas.
- Admin promociones.
- Admin reservas.
- Admin comentarios.

## Módulos

- Autenticación.
- Cartelera.
- Películas.
- Horarios.
- Asientos.
- Reservas.
- Favoritos.
- Comentarios.
- Promociones.
- Perfil.
- Administración.

## Validaciones

Validaciones verificadas en frontend y backend:

- Login requiere correo y contraseña.
- Registro requiere nombre, correo válido, contraseña mínima y confirmación.
- Perfil requiere nombre.
- Comentarios requieren texto y relación con película o cine.
- Reservas requieren asientos.
- Backend valida horario activo, película activa, asientos de la sala y ocupación.
- Admin películas valida datos principales y poster al crear.
- Admin horarios valida película, cine, sala, fecha, hora y precio.

## Manejo de errores

Axios convierte errores del backend en mensajes. Si no hay respuesta, muestra error de conexión con CineU. El backend usa estados 400, 401, 403, 404, 409 y 500.

## Diferencias detectadas

- La consigna menciona Laravel, pero el proyecto real usa Express.
- No se encontraron endpoints PATCH.
- No se encontró módulo admin completo de usuarios.
- `expo-doctor` detectó diferencia de patch en Expo.

## Pruebas ejecutadas

- TypeScript frontend: OK.
- TypeScript backend: OK.
- Prisma validate: OK.
- Expo Doctor: 17/18, observación por versión de Expo.
