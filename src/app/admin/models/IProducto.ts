export interface IProducto {
    id: number;
    nombre: string;
    categoria: string;
    precio: number;
    imagenUrl: string | null;
    disponible: boolean;
    activo: boolean;
}