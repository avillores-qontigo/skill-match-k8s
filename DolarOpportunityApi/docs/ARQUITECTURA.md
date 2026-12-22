# Arquitectura – Dolar Opportunity API

Minimal API en .NET 10 que consulta las cotizaciones de [dolarapi.com](https://dolarapi.com/docs/argentina/operations/get-dolares.html),
las convierte en *oportunidades* con una estrategia de arbitraje de juguete y permite guardarlas en PostgreSQL.

## 1. Vista general

```mermaid
flowchart LR
    FE["Frontend React<br/>localhost:5173"]
    subgraph API["DolarOpportunityApi"]
        MW["Middleware<br/>ExceptionHandler · HTTPS · CORS"]
        EP["Endpoints<br/>Minimal API"]
        SVC["OpportunityService"]
        CLI["DolarApiClient<br/>typed HttpClient"]
        REPO["PostgresOpportunityRepository<br/>Dapper"]
        INIT["DatabaseInitializer<br/>IHostedService"]
    end
    EXT["dolarapi.com<br/>GET /v1/dolares"]
    DB[("PostgreSQL<br/>tabla opportunities")]

    FE -->|HTTP JSON| MW --> EP --> SVC
    SVC --> CLI -->|HTTPS| EXT
    SVC --> REPO --> DB
    INIT -.->|crea la tabla al arrancar| DB
```

## 2. Capas y responsabilidades

```mermaid
flowchart TB
    subgraph Presentacion["Presentación"]
        P["Program.cs<br/>endpoints · OpenAPI · CORS · ProblemDetails"]
        H["GlobalExceptionHandler"]
    end
    subgraph Negocio["Negocio"]
        S["IOpportunityService / OpportunityService<br/>filtro de casas + estrategia"]
    end
    subgraph Acceso["Acceso a datos y externos"]
        C["IDolarApiClient / DolarApiClient"]
        R["IOpportunityRepository / PostgresOpportunityRepository"]
    end
    subgraph Modelos["Models"]
        M["Opportunity · DolarQuote · OpportunityAction"]
    end

    P --> S
    H -.-> P
    S --> C
    S --> R
    S --- M
    C --- M
    R --- M
```

| Carpeta | Contenido |
|---|---|
| `Services/` | `IOpportunityService` y `OpportunityService` (reglas de negocio) |
| `Clients/` | Typed client `DolarApiClient` hacia dolarapi.com |
| `Repositories/` | Repositorio con Dapper/Npgsql y `DatabaseInitializer` |
| `Handlers/` | `GlobalExceptionHandler` (`IExceptionHandler`) |
| `Models/` | `Opportunity`, `DolarQuote`, `OpportunityAction` |
| `scripts/sql/` | Scripts SQL de la tabla |

## 3. Endpoints

| Método | Ruta | Qué hace | Respuestas |
|---|---|---|---|
| `GET` | `/opportunities` | Lista lo **guardado** en la base (solo blue, oficial y bolsa) | 200, 500 |
| `GET` | `/opportunities/search` | Consulta dolarapi.com y aplica la estrategia. **No guarda** | 200, 502, 500 |
| `POST` | `/opportunities` | Guarda (upsert por `casa`) la oportunidad enviada en el body | 201, 400, 500 |

En `Development` además: `/openapi/v1.json`, `/swagger` y `/` (redirige a `/swagger`).

## 4. Flujo: buscar oportunidades

```mermaid
sequenceDiagram
    actor U as Usuario
    participant FE as Frontend
    participant API as Minimal API
    participant S as OpportunityService
    participant C as DolarApiClient
    participant X as dolarapi.com

    U->>FE: Buscar oportunidades
    FE->>API: GET /opportunities/search
    API->>S: FindOpportunity
    S->>C: GetDolaresAsync
    C->>X: GET /v1/dolares
    X-->>C: cotizaciones
    C-->>S: lista de DolarQuote
    Note over S: filtra blue, oficial y bolsa<br/>aplica la estrategia
    S-->>API: lista de Opportunity
    API-->>FE: 200 JSON
```

## 5. Flujo: guardar y ver guardadas

```mermaid
sequenceDiagram
    actor U as Usuario
    participant FE as Frontend
    participant API as Minimal API
    participant S as OpportunityService
    participant R as Repositorio
    participant DB as PostgreSQL

    U->>FE: Guardar una card
    FE->>API: POST /opportunities (Opportunity)
    API->>S: SaveOpportunity
    alt casa permitida
        S->>R: SaveAllAsync
        R->>DB: INSERT ... ON CONFLICT DO UPDATE
        DB-->>R: ok
        S-->>API: Opportunity
        API-->>FE: 201 Created
    else casa no permitida
        S-->>API: null
        API-->>FE: 400 ValidationProblem
    end

    U->>FE: Ver guardadas
    FE->>API: GET /opportunities
    API->>S: GetOpportunities
    S->>R: GetAllAsync
    R->>DB: SELECT
    DB-->>R: filas
    S-->>API: filtradas por casa permitida
    API-->>FE: 200 JSON
```

## 6. Estrategia de juguete

```mermaid
flowchart TD
    A["Cotizaciones de blue, oficial y bolsa"] --> B["Casa más barata<br/>menor precio de venta"]
    A --> C["Casa que más paga<br/>mayor precio de compra"]
    B --> D{"compra de la que más paga<br/>mayor que<br/>venta de la más barata"}
    C --> D
    D -->|Sí| E["Más barata: Comprar<br/>La que más paga: Vender<br/>Otra: Mantener"]
    D -->|No| F["Todas: Mantener"]
    E --> G["GananciaPorDolar = compra - venta"]
```

> Es un juego de prototipo: ignora comisiones, límites e impuestos. No es consejo financiero.

## 7. Manejo de errores

```mermaid
flowchart LR
    EX["Excepción no controlada"] --> GH["GlobalExceptionHandler"]
    GH -->|"HttpRequestException / timeout"| E502["502 Bad Gateway"]
    GH -->|"cliente canceló"| E499["499"]
    GH -->|"cualquier otra"| E500["500"]
    E502 --> PD["IProblemDetailsService<br/>RFC 7807 + traceId"]
    E499 --> PD
    E500 --> PD
```

## 8. Modelo de datos

```mermaid
erDiagram
    OPPORTUNITIES {
        text casa PK
        text nombre
        numeric compra
        numeric venta
        numeric spread
        numeric spread_percent
        timestamptz fecha_actualizacion
        text accion "Mantener, Comprar o Vender"
        numeric ganancia_por_dolar
    }
```

Esquema en [`scripts/sql/001_create_opportunities.sql`](../scripts/sql/001_create_opportunities.sql).
`DatabaseInitializer` también lo crea al arrancar si no existe.

## 9. Configuración

| Clave | Uso |
|---|---|
| `ConnectionStrings:Postgres` | Obligatoria. Sin ella la app no arranca |
| `DolarApi:BaseUrl` | URL base de dolarapi.com (por defecto `https://dolarapi.com/`) |
| `Cors:AllowedOrigins` | Orígenes permitidos. Vacío = cualquier origen |

## 10. Registro en DI

| Servicio | Ciclo de vida |
|---|---|
| `IDolarApiClient` → `DolarApiClient` | typed client (`AddHttpClient`) |
| `NpgsqlDataSource` | singleton |
| `IOpportunityRepository` → `PostgresOpportunityRepository` | singleton |
| `IOpportunityService` → `OpportunityService` | scoped |
| `DatabaseInitializer` | hosted service |
| `GlobalExceptionHandler` | exception handler |
