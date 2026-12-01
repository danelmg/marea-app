import { IProducto } from '../../admin/models/IProducto';

export interface IDetalleOrden {
    id: number;
    ordenId: number;
    productoId: number;
    producto: IProducto;
    cantidad: number;
    notas: string | null;
    precioUnitario: number;
}