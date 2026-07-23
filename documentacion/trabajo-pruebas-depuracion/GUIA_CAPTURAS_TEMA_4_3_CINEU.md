# Guía de capturas - Tema 4.3 Pruebas y depuración en CineU

Esta guía indica qué capturas debe tomar el estudiante para completar el documento final. No se encontraron capturas reales del flujo en el repositorio, por lo que deben insertarse manualmente en los espacios marcados como “PEGAR CAPTURA AQUÍ”.

## Antes de tomar capturas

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

3. Si se usa celular físico, revisar que `EXPO_PUBLIC_API_URL` apunte a la IP local correcta de la computadora.

## Captura 1: Login o registro

### Pantalla que debe abrir

Abrir la pantalla de login o registro:

- `src/app/login.tsx`
- `src/app/register.tsx`

### Acción que debe realizar

Opción A: Login

1. Escribir un correo y contraseña.
2. Presionar “Iniciar sesión”.
3. Si se desea evidenciar validación, dejar un campo vacío o usar credenciales incorrectas.

Opción B: Registro

1. Escribir nombre, correo, contraseña y confirmar contraseña.
2. Probar un correo inválido o contraseñas diferentes si se desea evidenciar validación.

### Momento para tomar la captura

Tomar la captura cuando se vea:

- El formulario.
- El botón de envío.
- Un mensaje de validación o la pantalla lista para enviar.

### Texto sugerido debajo de la imagen

**Función que se prueba:** validación del formulario y conexión con la API de autenticación.  
**Acción realizada:** ingreso de datos en login o registro.  
**Resultado esperado:** la app muestra errores claros o redirige según el rol del usuario.

## Captura 2: Selección de asientos

### Pantalla que debe abrir

Abrir el flujo:

Cartelera → Detalle de película → Horario → Selección de asientos.

Archivo relacionado:

- `src/app/seats/[showtimeId].tsx`

### Acción que debe realizar

1. Iniciar sesión como usuario.
2. Abrir una película con horario disponible.
3. Entrar a la pantalla de asientos.
4. Seleccionar uno o más asientos disponibles.

### Momento para tomar la captura

Tomar la captura cuando se vean:

- Pantalla de sala.
- Asientos disponibles.
- Asientos seleccionados.
- Leyenda de estados.
- Botón “Confirmar”.

### Texto sugerido debajo de la imagen

**Función que se prueba:** consulta y selección de asientos.  
**Acción realizada:** selección de asientos disponibles antes de confirmar.  
**Resultado esperado:** la app diferencia asientos libres, ocupados y seleccionados; solo permite confirmar si hay asientos elegidos.

## Captura 3: Confirmación o historial de reservas

### Pantalla que debe abrir

Después de confirmar una reserva, abrir:

- `src/app/confirmation.tsx`

O ir al historial:

- `src/app/(user)/reservations.tsx`

### Acción que debe realizar

1. Seleccionar asientos disponibles.
2. Presionar confirmar reserva.
3. Revisar la pantalla de confirmación o el historial.

### Momento para tomar la captura

Tomar la captura cuando se vea:

- Código de reserva.
- Total.
- Película, cine, sala, horario o asientos, según la pantalla.

### Texto sugerido debajo de la imagen

**Función que se prueba:** registro y persistencia de la reserva.  
**Acción realizada:** confirmación de una reserva de asientos.  
**Resultado esperado:** la API registra la reserva y la app muestra el código o historial correspondiente.

## Captura adicional opcional: fallo de conexión

### Acción

1. Apagar temporalmente el backend.
2. Abrir cartelera o intentar iniciar sesión.

### Resultado esperado

La app debe mostrar el mensaje de conexión definido en `src/services/api.ts`, indicando que no se pudo conectar con CineU.

### Advertencia

Esta captura es opcional. No debe cambiarse la configuración del proyecto ni borrar datos de PostgreSQL.
