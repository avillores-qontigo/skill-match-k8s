using DolarOpportunityApi.Models;

namespace DolarOpportunityApi.Services;

public interface IOpportunityService
{
    Task<IReadOnlyList<Opportunity>> GetOpportunities(CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Opportunity>> FindOpportunity(CancellationToken cancellationToken = default);

    /// <summary>Guarda una oportunidad. Devuelve null si la casa no es válida para la estrategia.</summary>
    Task<Opportunity?> SaveOpportunity(Opportunity opportunity, CancellationToken cancellationToken = default);
}
