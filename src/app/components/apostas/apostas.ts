import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LoteriaService } from '../../services/loteria.service';
import { AuthService } from '../../auth/auth.service';
import { Aposta } from '../../models/aposta.model';
import { map } from 'rxjs/operators';

interface ApostasPorPessoa {
  chave: string;
  nome: string;
  apostas: Aposta[];
}

@Component({
  selector: 'app-apostas',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './apostas.html',
  styleUrls: ['./apostas.scss']
})
export class ApostasComponent {
  private loteriaService = inject(LoteriaService);
  protected isAdmin = inject(AuthService).isAdmin;
  private cdr = inject(ChangeDetectorRef);

  concursosAbertos$ = this.loteriaService.concursos$.pipe(
    map(concursos => concursos.filter(c => c.status === 'ABERTO'))
  );

  concursoSelecionadoId: number | null = null;
  nomeCliente: string = '';
  numerosSelecionados: number[] = [];
  numerosPossiveis: number[] = Array.from({ length: 60 }, (_, i) => i + 1);

  apostasRecentes: Aposta[] = [];
  pessoas: ApostasPorPessoa[] = [];
  pessoasAbertas = new Set<string>();
  editingApostaId: number | null = null;

  onConcursoChange() {
    this.pessoasAbertas.clear();
    this.carregarApostas();
    this.resetForm();
  }

  carregarApostas() {
    if (this.concursoSelecionadoId) {
      this.loteriaService.getApostas(this.concursoSelecionadoId).subscribe(apostas => {
        this.apostasRecentes = apostas;
        this.pessoas = this.agruparPorPessoa(apostas);
        this.cdr.detectChanges();
      });
    } else {
      this.apostasRecentes = [];
      this.pessoas = [];
    }
  }

  alternarPessoa(chave: string) {
    if (!this.pessoasAbertas.delete(chave)) {
      this.pessoasAbertas.add(chave);
    }
  }

  // Ignora maiúsculas e espaços extras para não separar a mesma pessoa em dois grupos
  private agruparPorPessoa(apostas: Aposta[]): ApostasPorPessoa[] {
    const grupos = new Map<string, ApostasPorPessoa>();
    for (const aposta of [...apostas].sort((a, b) => a.id - b.id)) {
      const nome = aposta.nomeCliente.trim().replace(/\s+/g, ' ');
      const chave = nome.toLocaleUpperCase('pt-BR');
      const grupo = grupos.get(chave) ?? { chave, nome, apostas: [] };
      grupo.apostas.push(aposta);
      grupos.set(chave, grupo);
    }
    return [...grupos.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  }

  toggleNumero(n: number) {
    if (this.numerosSelecionados.includes(n)) {
      this.numerosSelecionados = this.numerosSelecionados.filter(num => num !== n);
    } else {
      if (this.numerosSelecionados.length < 15) {
        this.numerosSelecionados.push(n);
        this.numerosSelecionados.sort((a, b) => a - b);

        // Auto-submit quando selecionar 6 números
        if (this.numerosSelecionados.length === 6 && this.concursoSelecionadoId && this.nomeCliente) {
          setTimeout(() => this.registrarAposta(), 100);
        }
      }
    }
  }

  isSelecionado(n: number): boolean {
    return this.numerosSelecionados.includes(n);
  }

  iniciarEdicao(aposta: Aposta) {
    this.editingApostaId = aposta.id;
    this.concursoSelecionadoId = aposta.concursoId;
    this.nomeCliente = aposta.nomeCliente;
    this.numerosSelecionados = [...aposta.numeros];

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelarEdicao() {
    this.resetForm();
  }

  excluirAposta(id: number) {
    if (confirm('Tem certeza que deseja excluir esta aposta?')) {
      this.loteriaService.excluirAposta(id).subscribe(() => {
        this.carregarApostas();
        if (this.editingApostaId === id) {
          this.resetForm();
        }
      });
    }
  }

  registrarAposta() {
    if (!this.concursoSelecionadoId || !this.nomeCliente || this.numerosSelecionados.length < 6) {
      alert('Preencha o concurso, o nome e escolha pelo menos 6 números.');
      return;
    }

    if (this.editingApostaId) {
      // Atualizar
      const apostaAtualizada: Aposta = {
        id: this.editingApostaId,
        concursoId: this.concursoSelecionadoId,
        nomeCliente: this.nomeCliente,
        numeros: this.numerosSelecionados,
        dataRegistro: new Date().toISOString() // Opcional: manter data original ou atualizar
      };

      this.loteriaService.atualizarAposta(apostaAtualizada).subscribe(() => {
        alert('Aposta atualizada com sucesso!');
        this.resetForm();
        this.carregarApostas();
      });

    } else {
      // Criar nova
      console.log('Registrando aposta:', {
        concursoId: this.concursoSelecionadoId,
        nomeCliente: this.nomeCliente,
        numeros: this.numerosSelecionados
      });

      this.loteriaService.registrarAposta({
        concursoId: this.concursoSelecionadoId,
        nomeCliente: this.nomeCliente,
        numeros: this.numerosSelecionados
      }).subscribe({
        next: (result) => {
          console.log('Aposta registrada com sucesso!', result);
          alert('Aposta registrada com sucesso!');
          this.resetForm();
          this.carregarApostas();
        },
        error: (err) => {
          console.error('Erro ao registrar aposta:', err);
          alert('Erro ao registrar aposta: ' + (err.error?.message || err.message));
        }
      });
    }
  }

  private resetForm() {
    // NÃO limpa o nome do cliente para facilitar múltiplas apostas
    // this.nomeCliente = '';
    this.numerosSelecionados = [];
    this.editingApostaId = null;
  }
}
