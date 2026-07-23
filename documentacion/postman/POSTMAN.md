# Guía para pruebas en Postman - CineU

No se encontró una colección Postman existente en el repositorio. Esta guía propone cómo crearla usando únicamente endpoints reales.

## Variable base

Crear una variable:

```text
base_url = http://localhost:3000/api
```

## Autenticación

### Login admin

Método: POST  
URL: `{{base_url}}/auth/login`

Body:

```json
{
  "email": "admin@cineu.com",
  "password": "password123"
}
```

Guardar el token como variable `token`.

## Headers protegidos

```text
Authorization: Bearer {{token}}
Content-Type: application/json
```

## Requests sugeridos

| Nombre | Método | Ruta |
| --- | --- | --- |
| Login | POST | `/auth/login` |
| Registro | POST | `/auth/register` |
| Perfil actual | GET | `/auth/me` |
| Películas | GET | `/movies` |
| Detalle película | GET | `/movies/1` |
| Horarios | GET | `/showtimes` |
| Asientos | GET | `/showtimes/1/seats` |
| Reservar | POST | `/reservations` |
| Mis reservas | GET | `/reservations/my` |
| Favoritos | GET | `/favorites` |
| Comentarios | GET | `/comments` |
| Admin stats | GET | `/admin/stats` |

## Nota

Para evitar modificar datos durante una revisión académica, usar GET primero. Los POST/PUT/DELETE deben ejecutarse solo si se permite alterar la base de datos de desarrollo.
