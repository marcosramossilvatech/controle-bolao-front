import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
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

  // Qualquer mudança nos dados invalida a prévia já conferida
  limparPrevia() {
    this.resultado.set(null);
    this.erro.set('');
  }

  enviar(simular: boolean) {
    this.erro.set('');
    this.enviando.set(true);
    this.loteriaService.importarApostas({
      numero: String(this.numero),
      descricao: this.descricao,
      dataSorteio: `${this.dataSorteio}T00:00:00Z`,
      premioEstimado: this.premioEstimado ?? 0,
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
