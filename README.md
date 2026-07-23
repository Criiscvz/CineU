# CineU

Aplicación móvil de cine con Expo SDK 54, React Native, Express, Prisma y PostgreSQL. La app consume la API; nunca se conecta directamente a PostgreSQL.

## Instalación

```bash
npm install
cd backend
npm install
```

## Base de datos

Configura `backend/.env` y crea la base `cine_u_db`. Con Docker:

```bash
docker compose up -d postgres
cd backend
npx prisma migrate dev
npx prisma db seed
```

## Ejecutar

Backend:

```bash
cd backend
npm run dev
```

Expo, desde otra terminal en la raíz:

```bash
npx expo start -c
```

## URL de la API

- Celular físico: `EXPO_PUBLIC_API_URL=http://IP_DE_TU_PC:3000/api`
- Android Emulator: `EXPO_PUBLIC_API_URL=http://10.0.2.2:3000/api`
- Web: `EXPO_PUBLIC_API_URL=http://localhost:3000/api`

Después de cambiar `.env`, reinicia Expo con `npx expo start -c`.

## Usuarios iniciales

| Rol | Correo | Contraseña |
| --- | --- | --- |
| ADMIN | admin@cineu.com | password123 |
| USER | user@cineu.com | password123 |

## Verificación

```bash
npx expo-doctor
npx tsc --noEmit
cd backend
npx prisma validate
npm run build
```
