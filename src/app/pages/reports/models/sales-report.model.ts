export interface SalesByDay {
  fecha: string;
  totalFacturas: number;
  productosVendidos: number;
  totalVendido: number;
  gananciaEstimada: number;
}

export interface TopSellingProduct {
  producto_Id: number;
  producto: string;
  cantidadVendida: number;
  totalVendido: number;
  gananciaEstimada: number;
}

export interface SalesReport {
  fechaDesde: string;
  fechaHasta: string;
  totalFacturas: number;
  productosVendidos: number;
  ventasBrutas: number;
  descuentos: number;
  ventasNetas: number;
  costoTotal: number;
  gananciaEstimada: number;
  ticketPromedio: number;
  ventasPorDia: SalesByDay[];
  productosMasVendidos: TopSellingProduct[];
}

export type SalesReportPeriod = 'today' | 'week' | 'month' | 'custom';
