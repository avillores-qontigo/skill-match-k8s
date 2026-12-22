import type { ApiProblem, Opportunity } from "./types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5101";

export class ApiError extends Error {
  constructor(message: string, public problem?: ApiProblem) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, init);
  } catch {
    throw new ApiError(`No pude conectar con la API en ${API_URL}. ¿Está corriendo?`);
  }

  if (!response.ok) {
    const problem = (await response.json().catch(() => undefined)) as ApiProblem | undefined;
    throw new ApiError(problem?.title ?? `Error ${response.status}`, problem);
  }
  return (await response.json()) as T;
}

/** GET /opportunities: lo que ya está guardado en la base. */
export const getOpportunities = () => request<Opportunity[]>("/opportunities");

/** GET /opportunities/search: consulta dolarapi.com y aplica la estrategia. No guarda nada. */
export const searchOpportunities = () => request<Opportunity[]>("/opportunities/search");

/** POST /opportunities: guarda una oportunidad en la base. */
export const saveOpportunity = (opportunity: Opportunity) =>
  request<Opportunity>("/opportunities", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(opportunity)
  });
