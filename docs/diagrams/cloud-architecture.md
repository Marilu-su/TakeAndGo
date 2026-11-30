# Arquitectura cloud de Take&Go

## Infraestructura de demo observada

La vista reúne los componentes documentados durante la integración del 28/11/2026 y los workflows versionados. La configuración observada corresponde a esa auditoría. La verificación del candidato de defensa requiere confirmar el SHA servido por cada plataforma. [Evidencia de MVP-18](../qa/MVP-13-casos-prueba.md#evidencia-de-integración-de-mvp-18--28112026) · [Despliegue y observabilidad](../architecture/T08-INFRAESTRUCTURA-CI-CD.md#despliegue-y-observabilidad-de-la-demo)

```mermaid
flowchart LR
    USERS["Navegadores de clientes, staff y administradores"]
    GIT["GitHub: rama develop"]
    CI["GitHub Actions: CI de PR y API"]
    PGCI[("PostgreSQL 16 efímero de CI")]
    WEBDEPLOY["GitHub Actions: despliegue web"]
    MP["Mercado Pago sandbox"]
    GEM["Gemini opcional para MenIA"]
    MON["Monitor informado con criterio por confirmar"]
    subgraph VERCEL["Vercel"]
        WEB["Frontend Next.js"]
    end
    subgraph RENDER["Render Free"]
        API["API Express"]
        CHECK["Health check GET /health"]
        LOG["Logs de build y runtime"]
    end
    subgraph NEON["Neon"]
        AUTH["Neon Auth"]
        PG[("PostgreSQL 18: neondb")]
    end
    USERS -->|"HTTPS"| WEB
    WEB -->|"Solicitud de sesión"| AUTH
    WEB -->|"JSON y Bearer JWT"| API
    API -->|"Verificación JWT con JWKS"| AUTH
    API -->|"Prisma y transacciones"| PG
    API -->|"Inicio y verificación del pago"| MP
    MP -->|"Webhook de pagos"| API
    API -. Consultas de texto si está configurado .-> GEM
    GIT -->|"PR o push según workflow"| CI
    CI --> PGCI
    GIT -->|"Push web aplicable"| WEBDEPLOY
    WEBDEPLOY -->|"Build y deploy a producción de Vercel"| WEB
    GIT -->|"Auto-deploy por commit"| API
    CHECK --> API
    MON -.-> CHECK
    API --> LOG
```

El check de Render y el monitor informado son señales operativas distintas. `/health` devuelve HTTP `200` mientras responde la API. El campo `database` indica si PostgreSQL respondió. El workflow de Vercel y el auto-deploy de Render se disparan independientemente de la ejecución de CI. [Contrato HTTP](../../apps/api/README.md#health-check) · [Workflows de GitHub Actions](../../.github/workflows/)

## Arquitectura objetivo

El Master y los ADR describen la evolución del producto, incluida la separación de entornos y una promoción controlada de releases. Cloudflare, CocIA predictiva, voz o STT y notificaciones push pertenecen al alcance objetivo o a opciones del diseño, sin evidencia de despliegue como parte de esta demo. Gemini aparece en la vista de demo como integración opcional del código, cuya habilitación efectiva se confirma por entorno. [Master V2.0](../reference/v2/TAKEANDGO_MASTER_V2_0.md) · [ADR de stack](../architecture/ADR-0001-cloud-stack.md) · [ADR de autenticación](../architecture/ADR-0002-autenticacion.md) · [Arquitectura implementada](../architecture/ARQUITECTURA-IMPLEMENTADA.md)
