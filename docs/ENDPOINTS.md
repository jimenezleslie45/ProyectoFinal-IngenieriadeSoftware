# API Endpoints

## Health
- `GET /healthz`

## Auth
- `POST /api/auth/signup`
  - body: `{ email, password, name? }`
- `POST /api/auth/login`
  - body: `{ email, password }`
- `GET /api/auth/me`
  - header: `Authorization: Bearer <token>`

## Tasks (requiere Auth)
- `GET /api/tasks`
- `POST /api/tasks`
  - body: `{ title, description? }`
- `PUT /api/tasks/:id`
  - body: `{ title?, description?, done? }`
- `DELETE /api/tasks/:id`

