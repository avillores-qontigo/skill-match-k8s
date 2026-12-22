-- Tabla de oportunidades (PostgreSQL).
-- Una fila por casa de cambio; se actualiza con upsert desde POST /opportunities/search.
CREATE TABLE IF NOT EXISTS opportunities (
    casa                TEXT PRIMARY KEY,
    nombre              TEXT          NOT NULL,
    compra              NUMERIC(18,4) NOT NULL,
    venta               NUMERIC(18,4) NOT NULL,
    spread              NUMERIC(18,4) NOT NULL,
    spread_percent      NUMERIC(18,4) NOT NULL,
    fecha_actualizacion TIMESTAMPTZ   NOT NULL,
    accion              TEXT          NOT NULL,  -- Mantener | Comprar | Vender
    ganancia_por_dolar  NUMERIC(18,4) NOT NULL
);
