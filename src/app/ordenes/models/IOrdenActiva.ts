export interface IOrdenActiva {
    id: number;
    tipo: string;
    mesa: number | null;
    creadaEn: string;
    items: number;
    total: number;
}