using System.Net.Http.Json;
using DolarOpportunityApi.Models;

namespace DolarOpportunityApi.Clients;

public class DolarApiClient(HttpClient httpClient) : IDolarApiClient
{
    public async Task<IReadOnlyList<DolarQuote>> GetDolaresAsync(CancellationToken cancellationToken = default)
    {
        var quotes = await httpClient.GetFromJsonAsync<List<DolarQuote>>("v1/dolares", cancellationToken);
        return quotes ?? [];
    }
}
