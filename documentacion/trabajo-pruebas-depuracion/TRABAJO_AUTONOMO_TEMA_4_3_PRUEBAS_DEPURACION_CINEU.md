# UNIVERSIDAD LAICA ELOY ALFARO DE MANABÍ

**ACTIVIDAD AUTÓNOMA GRUPAL – TEMA 4.3**  
**PRUEBAS Y DEPURACIÓN**

Carrera: Ingeniería en Tecnologías de la Información  
Asignatura: Aplicaciones Móviles Híbridas  
Proyecto final: Aplicación móvil CineU

Integrantes:
- Cristhian Chávez
- __________________________
- __________________________

Docente: __________________________  
Curso: __________________________  
Fecha: __________________________

## 1. INTRODUCCIÓN

Las pruebas y la depuración son procesos necesarios para comprobar que una aplicación móvil funcione correctamente antes de ser entregada. En CineU, estas actividades permiten revisar que el usuario pueda iniciar sesión, consultar la cartelera, ver horarios, seleccionar asientos, registrar reservas, usar favoritos, comentar y actualizar su perfil. La depuración ayuda a identificar la causa de errores como fallos de conexión, datos inválidos o conflictos al reservar un asiento.

## 2. TIPOS DE PRUEBAS APLICABLES A CINEU

| Tipo de prueba | Funcionalidad analizada | Acción que debe realizarse | Resultado esperado |
| --- | --- | --- | --- |
| Navegación entre pantallas | Login, cartelera, detalle, asientos, confirmación e historial | Recorrer el flujo: iniciar sesión o entrar como usuario, abrir cartelera, seleccionar una película, elegir horario, seleccionar asientos y revisar la confirmación | Las rutas deben abrir correctamente, los parámetros de película y horario deben conservarse, y ADMIN/USER deben ir a sus interfaces correspondientes. |
| Formularios y botones | Login, registro, perfil, comentarios, favoritos, reserva y cancelación | Enviar formularios con datos válidos e inválidos; presionar botones de guardar, reservar, comentar o cancelar | Deben mostrarse mensajes claros, validar campos obligatorios, evitar acciones sin sesión y bloquear acciones cuando no existan datos suficientes. |
| Conexión con API y persistencia | Películas, horarios, asientos, reservas, favoritos, comentarios y perfil | Probar solicitudes como `GET /api/movies`, `GET /api/showtimes/{id}/seats`, `POST /api/reservations` y `PUT /api/users/profile` | La app debe recibir respuestas JSON, mostrar errores si el backend no responde y guardar datos mediante PostgreSQL usando Prisma. |
| Reserva de asientos | Selección visual de asientos | Cargar asientos, seleccionar disponibles y confirmar reserva | Los asientos deben diferenciarse como disponibles, ocupados o deshabilitados; el backend debe impedir reservar asientos ocupados. |

## 3. POSIBLES ERRORES Y SOLUCIONES

| N.º | Posible error | Cómo se detecta | Propuesta de solución |
| --- | --- | --- | --- |
| 1 | Fallo de conexión con la API | La app muestra el mensaje generado en `src/services/api.ts`: “No se pudo conectar con CineU...” | Verificar que Express esté iniciado, revisar `EXPO_PUBLIC_API_URL`, usar la IP local correcta en celular físico y confirmar que el teléfono y la PC estén en la misma red. |
| 2 | Intento de reservar un asiento ocupado | En `POST /api/reservations`, el backend responde error cuando uno o más asientos ya están ocupados | Volver a consultar `GET /api/showtimes/{id}/seats`, mantener la transacción Prisma usada en el backend y actualizar la pantalla con la nueva disponibilidad. |
| 3 | Formulario con información incorrecta | Login, registro, película, perfil o comentario muestran mensajes de validación cuando faltan datos o el correo es inválido | Validar en frontend y backend, mostrar mensajes claros, mantener los datos correctos escritos por el usuario y evitar envíos repetidos mientras se procesa la solicitud. |
| 4 | Token inválido o sesión vencida | `GET /api/auth/me` falla y el contexto elimina el token guardado | Eliminar el token con SecureStore, regresar al modo invitado o pedir inicio de sesión nuevamente. |

## 4. PROCEDIMIENTO DE DEPURACIÓN

Para depurar CineU se puede seguir este procedimiento básico:

1. Reproducir el error desde la pantalla correspondiente.
2. Revisar la consola de Expo para identificar mensajes del frontend.
3. Revisar la solicitud y respuesta HTTP enviada por Axios.
4. Revisar los registros del backend Express.
5. Comprobar los datos almacenados en PostgreSQL mediante Prisma.
6. Corregir la causa del problema sin cambiar funciones que ya trabajan correctamente.
7. Repetir la prueba para confirmar el comportamiento esperado.

## 5. EVIDENCIAS

### Captura 1: Login o registro

**PEGAR CAPTURA AQUÍ**

Función que se prueba: validación de inicio de sesión o registro.  
Acción realizada: ingresar datos válidos o inválidos y presionar el botón de envío.  
Resultado esperado: la app muestra mensajes claros, se conecta con `/api/auth/login` o `/api/auth/register` y redirige según el rol.

### Captura 2: Selección de asientos

**PEGAR CAPTURA AQUÍ**

Función que se prueba: consulta y selección de asientos.  
Acción realizada: abrir una función, seleccionar asientos disponibles y observar los estados visuales.  
Resultado esperado: se muestran asientos disponibles, ocupados o deshabilitados, y solo se puede confirmar si hay asientos seleccionados.

### Captura 3: Confirmación o historial de reservas

**PEGAR CAPTURA AQUÍ**

Función que se prueba: registro y consulta de reserva.  
Acción realizada: confirmar una reserva o abrir el historial de reservas.  
Resultado esperado: se muestra el código de reserva, el total, película, cine, sala, horario o asientos según la pantalla.

## 6. CONCLUSIÓN GRUPAL

Las pruebas y la depuración permiten asegurar que CineU funcione de forma correcta en un entorno móvil híbrido. Probar la navegación, los formularios, la conexión con la API y la reserva de asientos ayuda a detectar errores antes de la entrega final. En una aplicación que depende de backend y base de datos, estas pruebas son importantes para proteger la experiencia del usuario y mantener la información actualizada.
