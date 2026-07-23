# Revisión contra rúbrica - CineU

| Criterio | Estado | Cumple | Parcial | No cumple | Observaciones |
| --- | --- | --- | --- | --- | --- |
| Login | Cumple | Sí |  |  | Existe login en `src/app/login.tsx` y `POST /api/auth/login`. |
| Registro | Cumple | Sí |  |  | Existe registro en `src/app/register.tsx` y `POST /api/auth/register`. |
| Dashboard | Cumple | Sí |  |  | Existe dashboard admin en `src/app/admin/index.tsx`. |
| Mínimo tres módulos funcionales | Cumple | Sí |  |  | Películas, horarios, reservas, favoritos, comentarios, promociones y perfil. |
| CRUD | Parcialmente cumple |  | Sí |  | Hay CRUD admin para películas, ciudades, cines, salas, horarios y promociones; no se encontró CRUD completo de usuarios. |
| API REST | Cumple | Sí |  |  | Rutas REST en Express bajo `/api`. |
| Laravel | No cumple |  |  | Sí | No existe Laravel. Backend real: Node.js + Express + Prisma. |
| PostgreSQL | Cumple | Sí |  |  | Prisma usa proveedor PostgreSQL. |
| React Native | Cumple | Sí |  |  | App Expo React Native. |
| Validaciones | Cumple | Sí |  |  | Login, registro, perfil, comentarios, reservas, películas y horarios validan datos. |
| Manejo de errores | Cumple | Sí |  |  | Axios centraliza errores; backend responde 400, 401, 403, 404, 409 y 500 según casos. |
| Consumo API | Cumple | Sí |  |  | Axios consume rutas reales en pantallas. |
| Navegación | Cumple | Sí |  |  | Expo Router con rutas públicas, usuario y admin. |
| Persistencia | Cumple | Sí |  |  | Token en SecureStore; datos en PostgreSQL mediante Prisma. |
| Pruebas | Parcialmente cumple |  | Sí |  | Se ejecutaron verificaciones TypeScript, Prisma y Expo Doctor; faltan pruebas manuales documentadas con capturas. |
| Despliegue | Parcialmente cumple |  | Sí |  | Hay scripts de ejecución local; no se encontró configuración de despliegue productivo o EAS. |
| Documentación | Cumple | Sí |  |  | Se creó documentación técnica, usuario, API, base de datos, arquitectura, pruebas y sustentación. |

## Aspectos faltantes para 100 %

- Backend en Laravel, si la rúbrica lo exige estrictamente.
- CRUD administrativo completo para usuarios, si se solicita como módulo.
- Pruebas manuales con capturas reales.
- Evidencia formal de despliegue.
- Corregir diferencia de patch detectada por `expo-doctor`: Expo 54.0.35 frente a `~54.0.36`.
