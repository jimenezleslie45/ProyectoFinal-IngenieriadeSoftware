# Fase 1 - Requerimientos y diseño

## 1) Descripción del sistema
Sistema web tipo “Gestión de tareas” con autenticación. El usuario puede registrarse, iniciar sesión y gestionar tareas propias (crear, listar, actualizar y eliminar). La información persiste en PostgreSQL y se expone mediante una API REST.

## 2) Requerimientos funcionales (mínimo 5)
1. Registro de usuario (email, password y nombre opcional).
2. Login de usuario y emisión de token JWT.
3. Endpoint para consultar información del usuario autenticado.
4. CRUD de tareas del usuario autenticado (crear, listar, actualizar, eliminar).
5. Validación de payloads (título requerido, password mínimo, etc.).

## 3) Requerimientos no funcionales (mínimo 2)
1. Persistencia de datos mediante base de datos PostgreSQL.
2. Seguridad: contraseñas con hash (bcrypt) y acceso a tareas protegido con JWT.

## 4) Historias de usuario (mínimo 2)
- **HU1**: Como usuario, quiero registrarme y autenticarme para poder acceder a mis tareas.
- **HU2**: Como usuario autenticado, quiero crear y administrar mis tareas para mantener mi lista organizada.

## 5) Diseño técnico (resumen)
- Frontend: React (login/registro + UI de tareas).
- Backend: Express + Prisma.
- Persistencia: PostgreSQL.
- API: REST bajo `/api/*`.
- Auth: JWT (header `Authorization: Bearer <token>`).

