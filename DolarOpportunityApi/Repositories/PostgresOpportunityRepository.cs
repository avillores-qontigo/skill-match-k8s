using Dapper;
using DolarOpportunityApi.Models;
using Npgsql;

namespace DolarOpportunityApi.Repositories;

public class PostgresOpportunityRepository(NpgsqlDataSource dataSource) : IOpportunityRepository
{
    private const string SelectColumns = """
        casa, nombre, compra, venta, spread,
        spread_percent AS SpreadPercent,
        fecha_actualizacion AS FechaActualizacion,
        accion,
        ganancia_por_dolar AS GananciaPorDolar
        """;

    public async Task<IReadOnlyList<Opportunity>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        await using var connection = await dataSource.OpenConnectionAsync(cancellationToken);
        var rows = await connection.QueryAsync<OpportunityRow>(new CommandDefinition(
            $"SELECT {SelectColumns} FROM opportunities ORDER BY casa",
            cancellationToken: cancellationToken));

        return rows.Select(r => r.ToOpportunity()).ToList();
    }

    public async Task<Opportunity?> GetByCasaAsync(string casa, CancellationToken cancellationToken = default)
    {
        await using var connection = await dataSource.OpenConnectionAsync(cancellationToken);
        var row = await connection.QuerySingleOrDefaultAsync<OpportunityRow>(new CommandDefinition(
            $"SELECT {SelectColumns} FROM opportunities WHERE lower(casa) = lower(@casa)",
            new { casa },
            cancellationToken: cancellationToken));

        return row?.ToOpportunity();
    }

    public async Task SaveAllAsync(IEnumerable<Opportunity> opportunities, CancellationToken cancellationToken = default)
    {
        const string upsert = """
            INSERT INTO opportunities
                (casa, nombre, compra, venta, spread, spread_percent, fecha_actualizacion, accion, ganancia_por_dolar)
            VALUES
                (@Casa, @Nombre, @Compra, @Venta, @Spread, @SpreadPercent, @FechaActualizacion, @Accion, @GananciaPorDolar)
            ON CONFLICT (casa) DO UPDATE SET
                nombre = EXCLUDED.nombre,
                compra = EXCLUDED.compra,
                venta = EXCLUDED.venta,
                spread = EXCLUDED.spread,
                spread_percent = EXCLUDED.spread_percent,
                fecha_actualizacion = EXCLUDED.fecha_actualizacion,
                accion = EXCLUDED.accion,
                ganancia_por_dolar = EXCLUDED.ganancia_por_dolar
            """;

        var parameters = opportunities.Select(o => new
        {
            o.Casa,
            o.Nombre,
            o.Compra,
            o.Venta,
            o.Spread,
            o.SpreadPercent,
            FechaActualizacion = o.FechaActualizacion.UtcDateTime,
            Accion = o.Accion.ToString(),
            o.GananciaPorDolar
        }).ToList();

        if (parameters.Count == 0)
        {
            return;
        }

        await using var connection = await dataSource.OpenConnectionAsync(cancellationToken);
        await using var transaction = await connection.BeginTransactionAsync(cancellationToken);

        await connection.ExecuteAsync(new CommandDefinition(
            upsert, parameters, transaction, cancellationToken: cancellationToken));

        await transaction.CommitAsync(cancellationToken);
    }

    private sealed class OpportunityRow
    {
        public string Casa { get; set; } = "";
        public string Nombre { get; set; } = "";
        public decimal Compra { get; set; }
        public decimal Venta { get; set; }
        public decimal Spread { get; set; }
        public decimal SpreadPercent { get; set; }
        public DateTime FechaActualizacion { get; set; }
        public string Accion { get; set; } = nameof(OpportunityAction.Mantener);
        public decimal GananciaPorDolar { get; set; }

        public Opportunity ToOpportunity() => new(
            Casa,
            Nombre,
            Compra,
            Venta,
            Spread,
            SpreadPercent,
            new DateTimeOffset(DateTime.SpecifyKind(FechaActualizacion, DateTimeKind.Utc)),
            Enum.Parse<OpportunityAction>(Accion),
            GananciaPorDolar);
    }
}
