using DolarOpportunityApi.Models;

namespace DolarOpportunityApi.Clients;

public interface IDolarApiClient
{
    Task<IReadOnlyList<DolarQuote>> GetDolaresAsync(CancellationToken cancellationToken = default);
}
