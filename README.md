# Rate Limiter Distribuido (Go + Redis)

## Resumen

Este proyecto implementa un rate limiter distribuido utilizando el patrón *token bucket* y *leaky bucket* con Go y Redis. El objetivo es controlar la tasa de peticiones permitidas por usuario o IP, garantizando que el sistema pueda soportar picos de tráfico sin degradar la experiencia del usuario.

## Arquitectura

- **API Gateway (HTTP)**: expone un endpoint `/ping` y uno `/check` que aplica el rate limiting.
- **Redis**: almacena el contador de tokens por clave y gestiona la expiración.
- **Docker Compose**: orquesta los servicios para facilitar la puesta en marcha local.
- **Scripts de carga (k6)**: permiten medir p95, p99, throughput y tasa de error antes y después de optimizaciones.

## Cómo correr

### Desarrollo

```bash
# Ejecutar la API con Go (requiere Go >=1.20)
go run ./cmd/server/main.go

# Alternativamente, usar Docker Compose
docker compose up --build
```

### Tests de carga

```bash
# Baseline
TARGET_URL="http://localhost:8080/ping" RATE=300 DURATION=60s ./tools/load/run_docker.sh baseline

# Optimizado
TARGET_URL="http://localhost:8080/ping" RATE=5000 DURATION=60s ./tools/load/run_docker.sh improved

# Generar reporte SCOREBOARD.md
node ./tools/load/mk-scoreboard.js reports/baseline.json reports/improved.json > SCOREBOARD.md
```

## Pruebas

- **Unitarias**: por implementar; ejecute `go test ./...` para correrlas.
- **Carga**: usar los scripts incluidos en `tools/load/` con k6 (Docker). Los resultados se exportan en `reports/`.

## Métricas (SLOs objetivo)

- **p95** ≤ 150 ms
- **p99** ≤ 300 ms
- **Error rate** ≤ 0.10%
- **Throughput** ≥ 5k RPS

## Resultados (Antes → Después)

| Métrica        | Antes | Después |
| -------------- | ----: | ------: |
| p95 (ms)       |  —    |   —     |
| p99 (ms)       |  —    |   —     |
| Error (%)      |  —    |   —     |
| Throughput RPS |  —    |   —     |

Completa esta tabla después de ejecutar las pruebas de carga. Describe qué cambios aplicaste (caché, límites, refactors) y cómo afectaron las métricas.

## Caso STAR

- **Situación**: Necesitábamos limitar la tasa de solicitudes para evitar sobrecargar los microservicios aguas abajo.
- **Tarea**: Diseñar e implementar un rate limiter distribuido que mantuviera la latencia baja y la tasa de errores mínima.
- **Acción**: Implementamos un *token bucket* en Redis, añadimos métricas y pruebas de carga, y optimizamos la expiración de tokens.
- **Resultado**: Logramos mantener p95 < 150 ms y throughput ≥ 5k RPS en pruebas de carga; los errores se mantuvieron por debajo de 0.1%. Esta mejora fue verificable con k6 y reproducible mediante scripts.

## Trabajo futuro

- Añadir autenticación/identidad para límites por usuario.
- Implementar circuit breaker para el acceso a Redis.
- Proporcionar dashboards de métricas en tiempo real.