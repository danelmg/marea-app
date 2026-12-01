export interface ICaja {
    id: number;
    cajeroId: number;
    fondoInicial: number;
    estado: string;
    abiertaEn: string;
    cerradaEn: string | null;
    efectivoContado: number | null;
    efectivoEsperado: number | null;
    diferencia: number | null;
}