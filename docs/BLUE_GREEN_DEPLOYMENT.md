# Blue-Green Deployment (Guía)

## Objetivo
Desplegar una nueva versión sin downtime: primero valida en **green**, luego cambia tráfico.

## Enfoque del repo
- Contenedores Docker para API y Web.
- Nginx como router.
- Dos destinos lógicos para API: **blue** y **green**.

## Pasos (ejecutables)
1. Identificar el ambiente actual en producción.
   - Por defecto Nginx enruta a **blue**.
   - Para probar green sin cambiar el “swap”, usar el header: `X-Deploy-Target: green`.

2. Desplegar nueva versión en **green**.
   - En este repo el swap es lógico (en Nginx) y los contenedores son `api-green`/`api-blue`.

3. Validar salud del nuevo ambiente.
   - Endpoint: `GET http://<nginx-host>/api/healthz` (enrutará al destino seleccionado).
   - Usar validación por header:
     - blue (default): sin header
     - green: con `X-Deploy-Target: green`

4. Hacer el swap.
   - Opción A (demo en este repo): cambias la política del header (por ejemplo en tu automatización/cliente).
   - Opción B (producción real): cambia la configuración/routing del load balancer para que el tráfico por defecto pase a green.

5. Monitorear y rollback si aplica.
   - Mantener métricas y logs del destino green por un periodo corto antes de retirar blue.

## Evidencias a capturar
- Captura antes del swap (producción apuntando a blue).
  - Ej: `curl http://<nginx-host>/api/tasks -H "Authorization: Bearer <token>"`
- Captura del ambiente staging/green validado.
  - Ej: `curl http://<nginx-host>/api/healthz -H "X-Deploy-Target: green"`
- Captura después del swap (producción apuntando a green).
  - Ej: misma llamada pero ahora sin header (si el swap dejó green como default).
- YAML del pipeline + logs básicos del despliegue.

> Ajustar la parte de CI/CD a tu proveedor (Azure slots, Kubernetes, VM, etc.).



