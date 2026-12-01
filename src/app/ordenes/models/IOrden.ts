import { IDetalleOrden } from './IDetalleOrden';

export interface IOrden {
    id: number;
    tipo: string;
    mesa: number | null;
    estado: string;
    creadaEn: string;
    detalles: IDetalleOrden[];
    total: number;
}