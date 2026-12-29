export interface ImportacaoRequest {
    numero: string;
    descricao: string;
    dataSorteio: string; // ISO Date
    premioEstimado: number;
    csv: string;
    simular: boolean; // true = só prévia, não grava
}

export interface ImportacaoResultado {
    concurso: string;
    concursoNovo: boolean;
    gravado: boolean;
    validas: { linha: number; nome: string; numeros: number[]; observacao?: string }[];
    rejeitadas: { linha: number; nome: string; numeros: string; motivo: string }[];
}
