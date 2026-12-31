import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LoteriaService } from '../../services/loteria.service';
import { AuthService } from '../../auth/auth.service';
import { Concurso } from '../../models/concurso.model';

@Component({
  selector: 'app-concursos',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './concursos.html',
  styleUrls: ['./concursos.scss']
})
export class ConcursosComponent {
  private loteriaService = inject(LoteriaService);
  protected isAdmin = inject(AuthService).isAdmin;
  concursos$ = this.loteriaService.concursos$;

  // criarConcurso removido pois agora usamos roteamento

  getStatusClass(status: string): string {
    switch (status) {
      case 'ABERTO': return 'status-aberto';
      case 'FINALIZADO': return 'status-finalizado';
      default: return 'status-aguardando';
    }
  }

  excluirConcurso(id: number) {
    if (confirm('Tem certeza que deseja excluir este concurso?')) {
      this.loteriaService.excluirConcurso(id).subscribe({
        error: (err) => console.error('Erro ao excluir:', err)
      });
    }
  }
}
