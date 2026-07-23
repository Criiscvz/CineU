# Guía de sustentación - CineU

## 1. Objetivo de la exposición

Presentar CineU como proyecto final de Aplicaciones Móviles Híbridas, explicando su arquitectura, pantallas, consumo de API, base de datos, pruebas y funcionamiento general.

## 2. Orden sugerido

| Orden | Tema | Responsable | Tiempo sugerido |
| --- | --- | --- | --- |
| 1 | Presentación del problema y objetivo de CineU | Integrante 1 | 2 min |
| 2 | Tecnologías y arquitectura | Integrante 2 | 3 min |
| 3 | Recorrido de la aplicación móvil | Integrante 3 | 4 min |
| 4 | Backend, API y base de datos | Integrante 4 | 4 min |
| 5 | Pruebas, errores y conclusiones | Integrante 1 | 3 min |

## 3. Qué explicar por integrante

### Integrante 1

- Qué es CineU.
- Qué problema resuelve.
- Roles: usuario, invitado y administrador.
- Conclusiones del proyecto.

### Integrante 2

- Expo React Native.
- Navegación con Expo Router.
- Consumo de API con Axios.
- SecureStore para token.
- Funciones nativas: cámara, galería y ubicación.

### Integrante 3

- Flujo de usuario:
  - Login o modo invitado.
  - Cartelera.
  - Detalle.
  - Selección de asientos.
  - Confirmación.
  - Historial.
  - Perfil.

### Integrante 4

- Backend real: Node.js + Express.
- Prisma + PostgreSQL.
- Endpoints principales.
- Validación de reservas.
- Módulos administrativos.

## 4. Demostración sugerida

1. Abrir CineU.
2. Mostrar cartelera como invitado.
3. Iniciar sesión como USER.
4. Abrir detalle de película.
5. Seleccionar horario y asientos.
6. Confirmar reserva.
7. Mostrar historial.
8. Cerrar sesión.
9. Iniciar como ADMIN.
10. Mostrar dashboard y gestión de películas u horarios.

## 5. Preguntas frecuentes

### ¿La app se conecta directamente a PostgreSQL?

No. La app consume una API REST. El backend se comunica con PostgreSQL usando Prisma.

### ¿El backend usa Laravel?

No en el código actual. El backend real usa Node.js, Express y Prisma.

### ¿Cómo se evita reservar un asiento ocupado?

El backend verifica los asientos dentro de una transacción Prisma y revisa reservas confirmadas antes de crear una nueva reserva.

### ¿Qué pasa si no hay sesión?

El usuario puede ver cartelera, películas, horarios, promociones y comentarios; para reservar, comentar, usar favoritos o editar perfil debe iniciar sesión.

### ¿Dónde se guarda el token?

En Expo SecureStore con la clave `cineu_token`.

## 6. Cierre

CineU demuestra el desarrollo de una app móvil híbrida con navegación, consumo de API, autenticación, persistencia de datos y funciones nativas.
