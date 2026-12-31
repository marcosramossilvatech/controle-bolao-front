import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { mensagemErro } from '../../auth/mensagem-erro';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrls: ['../concurso-form/concurso-form.scss']
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  login = '';
  senha = '';
  erro = signal('');
  enviando = signal(false);

  entrar() {
    this.erro.set('');
    this.enviando.set(true);
    this.auth.entrar(this.login, this.senha).subscribe({
      next: () => this.router.navigate(['/concursos']),
      error: err => {
        this.erro.set(mensagemErro(err));
        this.enviando.set(false);
      }
    });
  }
}
