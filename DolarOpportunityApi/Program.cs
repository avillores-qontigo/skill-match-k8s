using DolarOpportunityApi.Clients;
using DolarOpportunityApi.Handlers;
using DolarOpportunityApi.Models;
using Microsoft.OpenApi;
using Npgsql;
using DolarOpportunityApi.Repositories;
using DolarOpportunityApi.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi(options =>
{
    options.AddDocumentTransformer((document, _, _) =>
    {
        document.Info = new OpenApiInfo
        {
            Title = "Dolar Opportunity API",
            Version = "v1",
            Description = "Consulta cotizaciones del dólar en Argentina (fuente: dolarapi.com) y las expone como oportunidades con su spread."
        };
        return Task.CompletedTask;
    });
});

const string CorsPolicy = "DefaultCors";
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
builder.Services.AddCors(options =>
{
    options.AddPolicy(CorsPolicy, policy =>
    {
        if (allowedOrigins.Length > 0)
        {
            policy.WithOrigins(allowedOrigins);
        }
        else
        {
            policy.AllowAnyOrigin();
        }

        policy.AllowAnyHeader().AllowAnyMethod();
    });
});

builder.Services.AddProblemDetails(options =>
{
    options.CustomizeProblemDetails = context =>
    {
        context.ProblemDetails.Extensions["traceId"] = context.HttpContext.TraceIdentifier;
    };
});
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();

builder.Services.AddHttpClient<IDolarApiClient, DolarApiClient>(client =>
{
    var baseUrl = builder.Configuration["DolarApi:BaseUrl"] ?? "https://dolarapi.com/";
    client.BaseAddress = new Uri(baseUrl);
});
var postgresConnectionString = builder.Configuration.GetConnectionString("Postgres");
if (string.IsNullOrWhiteSpace(postgresConnectionString))
{
    throw new InvalidOperationException("Falta la connection string 'ConnectionStrings:Postgres'.");
}

builder.Services.AddSingleton(NpgsqlDataSource.Create(postgresConnectionString));
builder.Services.AddHostedService<DatabaseInitializer>();
builder.Services.AddSingleton<IOpportunityRepository, PostgresOpportunityRepository>();
builder.Services.AddScoped<IOpportunityService, OpportunityService>();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/openapi/v1.json", "Dolar Opportunity API v1");
        options.RoutePrefix = "swagger";
    });
    app.MapGet("/", () => Results.Redirect("/swagger")).ExcludeFromDescription();
}

app.UseExceptionHandler();

app.UseHttpsRedirection();

app.UseCors(CorsPolicy);

app.MapGet("/opportunities", async (IOpportunityService service, CancellationToken ct) =>
        Results.Ok(await service.GetOpportunities(ct)))
    .WithName("GetOpportunities")
    .WithTags("Opportunities")
    .WithSummary("Lista las oportunidades guardadas")
    .WithDescription("Devuelve las oportunidades almacenadas en el repositorio. No consulta dolarapi.com; la lista se completa al ejecutar la búsqueda (POST /opportunities/search).")
    .Produces<IReadOnlyList<Opportunity>>(StatusCodes.Status200OK)
    .ProducesProblem(StatusCodes.Status500InternalServerError);

app.MapGet("/opportunities/search", async (IOpportunityService service, CancellationToken ct) =>
        Results.Ok(await service.FindOpportunity(ct)))
    .WithName("FindOpportunity")
    .WithTags("Opportunities")
    .WithSummary("Busca oportunidades")
    .WithDescription("Consulta dolarapi.com, se queda solo con blue, oficial y bolsa y aplica una estrategia de arbitraje de juguete (comprar donde el dólar se vende más barato, vender donde más pagan). No guarda nada: para guardar una oportunidad usá POST /opportunities.")
    .Produces<IReadOnlyList<Opportunity>>(StatusCodes.Status200OK)
    .ProducesProblem(StatusCodes.Status502BadGateway)
    .ProducesProblem(StatusCodes.Status500InternalServerError);

app.MapPost("/opportunities", async (Opportunity opportunity, IOpportunityService service, CancellationToken ct) =>
    {
        var saved = await service.SaveOpportunity(opportunity, ct);
        return saved is null
            ? Results.ValidationProblem(new Dictionary<string, string[]>
            {
                [nameof(opportunity.Casa)] = ["La casa debe ser blue, oficial o bolsa."]
            })
            : Results.Created($"/opportunities/{saved.Casa}", saved);
    })
    .WithName("SaveOpportunity")
    .WithTags("Opportunities")
    .WithSummary("Guarda una oportunidad")
    .WithDescription("Guarda (o actualiza, si la casa ya existe) una oportunidad en la base. Solo se aceptan las casas blue, oficial y bolsa.")
    .Accepts<Opportunity>("application/json")
    .Produces<Opportunity>(StatusCodes.Status201Created)
    .ProducesValidationProblem()
    .ProducesProblem(StatusCodes.Status500InternalServerError);

app.Run();
