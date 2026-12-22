using DolarOpportunityApi.Clients;
using DolarOpportunityApi.Models;
using DolarOpportunityApi.Repositories;

namespace DolarOpportunityApi.Services;

public class OpportunityService(
    IDolarApiClient dolarApiClient,
    IOpportunityRepository repository) : IOpportunityService
{
    public async Task<IReadOnlyList<Opportunity>> GetOpportunities(CancellationToken cancellationToken = default)
    {
        var stored = await repository.GetAllAsync(cancellationToken);

        // Ignora filas viejas de casas que ya no forman parte de la estrategia.
        return stored
            .Where(o => AllowedCasas.Contains(o.Casa, StringComparer.OrdinalIgnoreCase))
            .ToList();
    }

    // Casas que entran en la estrategia.
    private static readonly string[] AllowedCasas = ["blue", "oficial", "bolsa"];

    public async Task<IReadOnlyList<Opportunity>> FindOpportunity(CancellationToken cancellationToken = default)
    {
        var quotes = await dolarApiClient.GetDolaresAsync(cancellationToken);

        var filtered = quotes
            .Where(q => AllowedCasas.Contains(q.Casa, StringComparer.OrdinalIgnoreCase))
            .ToList();

        return ApplyStrategy(filtered);
    }

    public async Task<Opportunity?> SaveOpportunity(Opportunity opportunity, CancellationToken cancellationToken = default)
    {
        if (!AllowedCasas.Contains(opportunity.Casa, StringComparer.OrdinalIgnoreCase))
        {
            return null;
        }

        var normalized = opportunity with { Casa = opportunity.Casa.ToLowerInvariant() };
        await repository.SaveAllAsync([normalized], cancellationToken);
        return normalized;
    }

    /// <summary>
    /// Estrategia de juguete (arbitraje simple): comprar en la casa con menor precio de venta
    /// y vender en la casa que más paga (mayor precio de compra). Solo si la diferencia es positiva.
    /// </summary>
    private static List<Opportunity> ApplyStrategy(IReadOnlyList<DolarQuote> quotes)
    {
        if (quotes.Count == 0)
        {
            return [];
        }

        var cheapest = quotes.MinBy(q => q.Venta)!;
        var bestBuyer = quotes.MaxBy(q => q.Compra)!;
        var profit = bestBuyer.Compra - cheapest.Venta;
        var hasArbitrage = quotes.Count > 1 && cheapest.Casa != bestBuyer.Casa && profit > 0;

        return quotes.Select(q =>
        {
            var action = OpportunityAction.Mantener;
            if (hasArbitrage && q.Casa == cheapest.Casa)
            {
                action = OpportunityAction.Comprar;
            }
            else if (hasArbitrage && q.Casa == bestBuyer.Casa)
            {
                action = OpportunityAction.Vender;
            }

            return ToOpportunity(q, action, action == OpportunityAction.Mantener ? 0 : profit);
        }).ToList();
    }

    private static Opportunity ToOpportunity(DolarQuote quote, OpportunityAction action, decimal profit)
    {
        var spread = quote.Venta - quote.Compra;
        var spreadPercent = quote.Compra == 0 ? 0 : Math.Round(spread / quote.Compra * 100, 2);

        return new Opportunity(
            quote.Casa,
            quote.Nombre,
            quote.Compra,
            quote.Venta,
            spread,
            spreadPercent,
            quote.FechaActualizacion,
            action,
            profit);
    }
}
