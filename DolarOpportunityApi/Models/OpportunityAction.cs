using System.ComponentModel;
using System.Text.Json.Serialization;

namespace DolarOpportunityApi.Models;

[Description("Acción sugerida por la estrategia de juguete.")]
[JsonConverter(typeof(JsonStringEnumConverter))]
public enum OpportunityAction
{
    Mantener,
    Comprar,
    Vender
}
