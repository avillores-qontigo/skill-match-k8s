using Dapper;
using Npgsql;

namespace DolarOpportunityApi.Repositories;

/// <summary>Crea la tabla de oportunidades al iniciar la app si todavía no existe.</summary>
public class DatabaseInitializer(NpgsqlDataSource dataSource, ILogger<DatabaseInitializer> logger) : IHostedService
{
    private const string CreateTable = """
        CREATE TABLE IF NOT EXISTS opportunities (
            casa                TEXT PRIMARY KEY,
            nombre              TEXT          NOT NULL,
            compra              NUMERIC(18,4) NOT NULL,
            venta               NUMERIC(18,4) NOT NULL,
            spread              NUMERIC(18,4) NOT NULL,
            spread_percent      NUMERIC(18,4) NOT NULL,
            fecha_actualizacion TIMESTAMPTZ   NOT NULL,
            accion              TEXT          NOT NULL,
            ganancia_por_dolar  NUMERIC(18,4) NOT NULL
        )
        """;

    public async Task StartAsync(CancellationToken cancellationToken)
    {
        await using var connection = await dataSource.OpenConnectionAsync(cancellationToken);
        await connection.ExecuteAsync(new CommandDefinition(CreateTable, cancellationToken: cancellationToken));
        logger.LogInformation("Tabla 'opportunities' verificada en PostgreSQL.");
    }

    public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;
}
