import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../auth/auth.service';
import { mensagemErro } from '../../auth/mensagem-erro';

@Component({
  selector: 'app-senha',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './senha.html',
  styleUrls: ['../concurso-form/concurso-form.scss']
})
export class SenhaComponent {
  private auth = inject(AuthService);

  senhaAtual = '';
  novaSenha = '';
  confirmacao = '';
  erro = signal('');
  sucesso = signal(false);

  salvar() {
    this.sucesso.set(false);
    if (this.novaSenha !== this.confirmacao) {
      this.erro.set('A confirmação não é igual à nova senha.');
      return;
    }
    this.erro.set('');
    this.auth.alterarSenha(this.senhaAtual, this.novaSenha).subscribe({
      next: () => {
        this.senhaAtual = this.novaSenha = this.confirmacao = '';
        this.sucesso.set(true);
      },
      error: err => this.erro.set(mensagemErro(err))
    });
  }
}
