import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LoteriaService } from '../../services/loteria.service';
import { Concurso } from '../../models/concurso.model';
import { switchMap, of } from 'rxjs';

@Component({
  selector: 'app-concurso-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './concurso-form.html',
  styleUrls: ['./concurso-form.scss']
})
export class ConcursoFormComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private location = inject(Location);
  private loteriaService = inject(LoteriaService);
  private cdr = inject(ChangeDetectorRef);

  concurso: Partial<Concurso> = {
    status: 'ABERTO',
    dataSorteio: new Date().toISOString().split('T')[0]
  };

  isEditMode = false;

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEditMode = true;
        console.log('Carregando concurso para edição:', id);
        this.loteriaService.getConcurso(+id).subscribe({
          next: (c) => {
            console.log('Concurso carregado:', c);
            console.log('Tipo de c:', typeof c, 'É null?', c === null, 'É undefined?', c === undefined);

            // Assign directly without if check
            this.concurso = {
              id: c.id,
              numero: c.numero,
              descricao: c.descricao,
              premioEstimado: c.premioEstimado,
              status: c.status,
              dataSorteio: c.dataSorteio ? c.dataSorteio.split('T')[0] : '',
              numerosSorteados: c.numerosSorteados
            };

            console.log('Dados atribuídos ao formulário:', this.concurso);

            // Force change detection with setTimeout
            setTimeout(() => this.cdr.detectChanges(), 0);
          },
          error: (err) => console.error('Erro ao carregar concurso:', err)
        });
      }
    });
  }

  save() {
    // Format date back to ISO
    const dataIso = new Date(this.concurso.dataSorteio as string).toISOString();
    const toSave = { ...this.concurso, dataSorteio: dataIso } as Concurso;

    if (this.isEditMode) {
      this.loteriaService.atualizarConcurso(toSave).subscribe(() => {
        alert('Concurso atualizado com sucesso!');
        this.router.navigate(['/concursos']);
      });
    } else {
      this.loteriaService.criarConcurso(toSave).subscribe(() => {
        alert('Concurso criado com sucesso!');
        this.router.navigate(['/concursos']);
      });
    }
  }

  cancel() {
    this.location.back();
  }
}
