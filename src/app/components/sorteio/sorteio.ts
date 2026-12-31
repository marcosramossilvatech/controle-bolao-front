import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LoteriaService } from '../../services/loteria.service';
import { AuthService } from '../../auth/auth.service';
import { Concurso } from '../../models/concurso.model';
import { Aposta } from '../../models/aposta.model';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-sorteio',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './sorteio.html',
  styleUrls: ['./sorteio.scss']
})
export class SorteioComponent {
  private loteriaService = inject(LoteriaService);
  protected isAdmin = inject(AuthService).isAdmin;

  concursosPendentes$ = this.loteriaService.concursos$.pipe(
    map(concursos => concursos.filter(c => c.status !== 'FINALIZADO'))
  );

  concursoSelecionadoId: number | null = null;
  numerosSorteados: number[] = [];
  apostasVencedoras: Aposta[] = [];
  apostasDoConcurso: Aposta[] = []; // Cache das apostas
  resultadoGerado = false; // Mantém para diferenciar estado final

  // Grid para selecionar os números sorteados
  numerosPossiveis = Array.from({ length: 60 }, (_, i) => i + 1);

  async realizarSorteio() {
    if (!this.concursoSelecionadoId || this.numerosSorteados.length !== 6) {
      alert('Selecione um concurso e escolha exatamente 6 números sorteados.');
      return;
    }

    this.loteriaService.realizarSorteio(this.concursoSelecionadoId, this.numerosSorteados)
      .subscribe(() => {
        this.verificarResultados();
        this.resultadoGerado = true;
        alert('Sorteio realizado e resultados salvos!');
      });
  }

  onConcursoChange() {
    this.numerosSorteados = [];
    this.apostasVencedoras = [];
    this.resultadoGerado = false;

    if (this.concursoSelecionadoId) {
      this.loteriaService.getApostas(this.concursoSelecionadoId).subscribe(apostas => {
        this.apostasDoConcurso = apostas;
        this.calculaParciais();
      });
    } else {
      this.apostasDoConcurso = [];
    }
  }

  toggleNumero(n: number) {
    if (this.numerosSorteados.includes(n)) {
      this.numerosSorteados = this.numerosSorteados.filter(num => num !== n);
    } else {
      if (this.numerosSorteados.length < 6) {
        this.numerosSorteados.push(n);
        this.numerosSorteados.sort((a, b) => a - b);
      }
    }
    this.calculaParciais();
  }

  private calculaParciais() {
    if (this.apostasDoConcurso.length > 0) {
      // Clona/calcula acertos dinamicamente para exibição
      this.apostasVencedoras = this.apostasDoConcurso.map(aposta => {
        const acertos = aposta.numeros.filter(n => this.numerosSorteados.includes(n)).length;
        return { ...aposta, acertos };
      }).sort((a, b) => (b.acertos || 0) - (a.acertos || 0));
    }
  }

  isSelecionado(n: number): boolean {
    return this.numerosSorteados.includes(n);
  }

  private verificarResultados() {
    this.calculaParciais(); // Garante o cálculo final
  }
}
