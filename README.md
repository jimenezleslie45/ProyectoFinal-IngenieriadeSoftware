# Proyecto Final - Ingeniería de Software

Este repositorio implementa una aplicación web funcional con un flujo moderno:
- Auth (Login con JWT)
- API funcional con persistencia (PostgreSQL)
- Frontend React interactivo
- CI/CD con GitHub Actions
- Deployment Blue-Green (Docker + Nginx con slots lógicos)

## Stack propuesto
- Backend: Node.js + Express + Prisma + PostgreSQL
- Frontend: React
- Autenticación: JWT (hash de password con bcrypt)
- CI/CD: GitHub Actions (build + test + deploy)
- Blue-Green: 2 stacks (blue/green) y switch por configuración Nginx

> Nota: El despliegue real depende del entorno objetivo. El repo incluye configuración/automatización lista para ajustar.

