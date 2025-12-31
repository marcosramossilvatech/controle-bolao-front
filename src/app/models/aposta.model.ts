export interface Aposta {
    id: number;
    concursoId: number;
    nomeCliente: string;
    numeros: number[];
    dataRegistro: string;
    acertos?: number; // Calculado após o sorteio
}
