using System.ComponentModel;

namespace DolarOpportunityApi.Models;

[Description("Cotización del dólar con su spread y la acción sugerida por la estrategia.")]
public record Opportunity(
    [property: Description("Identificador de la casa de cambio (ej: blue, oficial).")] string Casa,
    [property: Description("Nombre legible de la cotización.")] string Nombre,
    [property: Description("Precio de compra.")] decimal Compra,
    [property: Description("Precio de venta.")] decimal Venta,
    [property: Description("Diferencia venta - compra.")] decimal Spread,
    [property: Description("Spread como porcentaje del precio de compra.")] decimal SpreadPercent,
    [property: Description("Fecha de última actualización informada por la fuente.")] DateTimeOffset FechaActualizacion,
    [property: Description("Acción sugerida: comprar donde el dólar se vende más barato, vender donde se compra más caro.")] OpportunityAction Accion,
    [property: Description("Ganancia teórica por dólar al comprar en la casa más barata y vender en la que más paga. 0 si no hay arbitraje.")] decimal GananciaPorDolar);
