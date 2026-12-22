export type OpportunityAction = "Mantener" | "Comprar" | "Vender";

export interface Opportunity {
  casa: string;
  nombre: string;
  compra: number;
  venta: number;
  spread: number;
  spreadPercent: number;
  fechaActualizacion: string;
  accion: OpportunityAction;
  gananciaPorDolar: number;
}

export interface ApiProblem {
  title?: string;
  status?: number;
  traceId?: string;
}
