export interface IReporte {
    periodo: string;
    desde: string;
    numeroOrdenes: number;
    totalVendido: number;
    ventasEfectivo: number;
    ventasTarjeta: number;
    recargosTarjeta: number;
    totalCobradoTarjeta: number;
    totalRetiros: number;
    gananciaAproximada: number;
}