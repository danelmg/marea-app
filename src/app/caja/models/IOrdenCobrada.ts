// orden que ya se cobro en la caja abierta
export interface IOrdenCobrada {
    id: number;
    tipo: string;
    mesa: number | null;
    metodo: string;
    total: number;
    cobradoEn: string;
}