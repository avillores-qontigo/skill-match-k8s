using DolarOpportunityApi.Models;

namespace DolarOpportunityApi.Repositories;

public interface IOpportunityRepository
{
    Task<IReadOnlyList<Opportunity>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<Opportunity?> GetByCasaAsync(string casa, CancellationToken cancellationToken = default);
    Task SaveAllAsync(IEnumerable<Opportunity> opportunities, CancellationToken cancellationToken = default);
}
