namespace DolarOpportunityApi.Models;

/// <summary>Respuesta de GET /v1/dolares de dolarapi.com.</summary>
public record DolarQuote(
    string Moneda,
    string Casa,
    string Nombre,
    decimal Compra,
    decimal Venta,
    DateTimeOffset FechaActualizacion);
