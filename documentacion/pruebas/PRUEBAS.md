# Pruebas - CineU

## 1. Alcance

Este documento registra pruebas ejecutadas y pruebas propuestas para CineU. No se afirma que una prueba manual fue superada si no se ejecutó realmente.

## 2. Pruebas ejecutadas

| Prueba | Comando | Resultado |
| --- | --- | --- |
| TypeScript frontend | `npx.cmd tsc --noEmit` | Ejecutada. Finalizó con código 0. |
| TypeScript backend | `npx.cmd tsc --noEmit -p backend\tsconfig.json` | Ejecutada. Finalizó con código 0. |
| Validación Prisma | `npx.cmd prisma validate` | Ejecutada. Schema válido. |
| Expo Doctor | `npx.cmd expo-doctor` | Ejecutada. 17/18 checks; observación real: `expo` instalado 54.0.35 y esperado `~54.0.36`. |
| Análisis de rutas | `rg` sobre `src` y `backend` | Ejecutada. Se confirmaron endpoints y llamadas Axios reales. |

## 3. Pruebas funcionales propuestas

| Caso | Tipo | Pasos | Resultado esperado |
| --- | --- | --- | --- |
| Login usuario | Propuesta | Ingresar `user@cineu.com` y `password123` | Redirección a cartelera. |
| Login admin | Propuesta | Ingresar `admin@cineu.com` y `password123` | Redirección a `/admin`. |
| Registro inválido | Propuesta | Enviar correo inválido o contraseñas distintas | Mensaje de validación. |
| Cartelera | Propuesta | Abrir home con backend activo | Carga películas, ciudades y horarios. |
| Detalle | Propuesta | Abrir una película | Muestra sinopsis, horarios, comentarios y acciones. |
| Reserva | Propuesta | Seleccionar horario y asientos | Crea reserva y muestra código. |
| Favoritos | Propuesta | Agregar y quitar película favorita | Cambia estado del favorito. |
| Perfil | Propuesta | Editar nombre, ciudad, teléfono o foto | Guarda cambios en backend. |

## 4. Pruebas API propuestas

- `POST /api/auth/login` con credenciales válidas e inválidas.
- `POST /api/auth/register` con correo nuevo y correo repetido.
- `GET /api/movies` con backend activo.
- `GET /api/movies/:id` con ID válido e inválido.
- `GET /api/showtimes/:id/seats` con horario existente.
- `POST /api/reservations` con asientos disponibles y ocupados.
- `PUT /api/users/profile` con token válido.

## 5. Pruebas de navegación propuestas

Flujo recomendado:

```text
Splash/Login
→ Cartelera
→ Detalle de película
→ Horarios
→ Selección de asientos
→ Confirmación
→ Historial de reservas
```

También probar:

- Regresar desde detalle.
- Entrar como invitado.
- Intentar reservar sin sesión.
- Redirección ADMIN a panel administrativo.

## 6. Pruebas de formularios propuestas

- Login con campos vacíos.
- Registro con correo inválido.
- Registro con contraseña menor a 6 caracteres.
- Comentario vacío.
- Perfil sin nombre.
- Película admin sin poster al crear.
- Horario admin sin película, cine o sala.

## 7. Pruebas de reserva propuestas

- Carga de asientos.
- Selección y deselección.
- Confirmar sin asientos: botón deshabilitado en frontend.
- Reservar asiento ya ocupado: backend debe responder error.
- Confirmar que `GET /showtimes/:id/seats` actualice ocupación.

## 8. Errores encontrados o posibles

| Error | Evidencia | Solución propuesta |
| --- | --- | --- |
| Diferencia de versión Expo | `expo-doctor`: instalado 54.0.35, esperado `~54.0.36` | Ejecutar `npx expo install --fix` cuando se permita actualizar dependencias. |
| Backend Laravel no presente | Código real usa Express y Prisma | Ajustar la rúbrica o migrar backend a Laravel si fuera requisito obligatorio. |
| Fallo de conexión API | `src/services/api.ts` maneja error si backend no responde | Revisar IP, backend activo, red y `EXPO_PUBLIC_API_URL`. |
| Asiento ocupado | Backend valida en transacción | Recargar asientos y mostrar mensaje al usuario. |
| Token inválido | AuthProvider borra token si `/auth/me` falla | Volver a solicitar inicio de sesión. |

## 9. Capturas recomendadas

- Login o registro.
- Cartelera y detalle.
- Selección de asientos.
- Confirmación de reserva.
- Historial de reservas.
- Panel administrativo.
