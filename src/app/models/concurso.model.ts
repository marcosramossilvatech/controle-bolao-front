export interface Concurso {
  id: number;
  numero: number;
  descricao: string;
  dataSorteio: string; // ISO Date
  premioEstimado: number;
  status: 'ABERTO' | 'AGUARDANDO_SORTEIO' | 'FINALIZADO';
  numerosSorteados?: number[];
}
