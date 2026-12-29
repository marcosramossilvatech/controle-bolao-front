import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs/operators';
import { LoteriaService } from '../../services/loteria.service';
import { ImportacaoResultado } from '../../models/importacao.model';

@Component({
  selector: 'app-importar-apostas',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './importar-apostas.html',
  styleUrls: ['../concurso-form/concurso-form.scss']
})
export class ImportarApostasComponent {
  private loteriaService = inject(LoteriaService);

  concursosAbertos$ = this.loteriaService.concursos$.pipe(
    map(concursos => concursos.filter(c => c.status === 'ABERTO'))
  );

  // Vem preenchido quando a tela é aberta a partir de um concurso escolhido em Apostas
  concursoId: number | 'novo' | null =
    Number(inject(ActivatedRoute).snapshot.queryParamMap.get('concurso')) || null;

  numero: number | null = null;
  descricao = '';
  dataSorteio = '';
  premioEstimado: number | null = null;

  csv = signal('');
  resultado = signal<ImportacaoResultado | null>(null);
  erro = signal('');
  enviando = signal(false);

  async selecionarArquivo(event: Event) {
    this.limparPrevia();
    this.csv.set('');
    const arquivo = (event.target as HTMLInputElement).files?.[0];
    if (arquivo) {
      this.csv.set(this.decodificar(await arquivo.arrayBuffer()));
    }
  }

  get podeConferir(): boolean {
    if (this.enviando() || !this.csv() || !this.concursoId) return false;
    return this.concursoId !== 'novo' || !!(this.numero && this.descricao && this.dataSorteio);
  }

  // Qualquer mudança nos dados invalida a prévia já conferida
  limparPrevia() {
    this.resultado.set(null);
    this.erro.set('');
  }

  enviar(simular: boolean) {
    this.erro.set('');
    this.enviando.set(true);
    const concurso = this.concursoId === 'novo'
      ? {
          numero: String(this.numero),
          descricao: this.descricao,
          dataSorteio: `${this.dataSorteio}T00:00:00Z`,
          premioEstimado: this.premioEstimado ?? 0
        }
      : { concursoId: this.concursoId! };

    this.loteriaService.importarApostas({
      ...concurso,
      csv: this.csv(),
      simular
    }).subscribe({
      next: resultado => {
        this.resultado.set(resultado);
        this.enviando.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.erro.set(err.error?.message ?? 'Não foi possível importar. Verifique a conexão com a API e tente de novo.');
        this.enviando.set(false);
      }
    });
  }

  // O Excel costuma salvar CSV em Windows-1252 em vez de UTF-8
  private decodificar(conteudo: ArrayBuffer): string {
    try {
      return new TextDecoder('utf-8', { fatal: true }).decode(conteudo);
    } catch {
      return new TextDecoder('windows-1252').decode(conteudo);
    }
  }
}
