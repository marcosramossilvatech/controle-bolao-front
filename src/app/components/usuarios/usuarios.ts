import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService, Usuario } from '../../auth/auth.service';
import { mensagemErro } from '../../auth/mensagem-erro';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './usuarios.html',
  styleUrls: ['../concurso-form/concurso-form.scss']
})
export class UsuariosComponent {
  protected auth = inject(AuthService);

  usuarios = signal<Usuario[]>([]);
  erro = signal('');

  login = '';
  senha = '';
  admin = false;

  constructor() {
    this.carregar();
  }

  criar() {
    this.erro.set('');
    this.auth.criarUsuario(this.login, this.senha, this.admin).subscribe({
      next: () => {
        this.login = this.senha = '';
        this.admin = false;
        this.carregar();
      },
      error: err => this.erro.set(mensagemErro(err))
    });
  }

  excluir(usuario: Usuario) {
    if (!confirm(`Excluir o usuário "${usuario.login}"? Ele perde o acesso na hora.`)) return;
    this.erro.set('');
    this.auth.excluirUsuario(usuario.id).subscribe({
      next: () => this.carregar(),
      error: err => this.erro.set(mensagemErro(err))
    });
  }

  private carregar() {
    this.auth.listarUsuarios().subscribe({
      next: usuarios => this.usuarios.set(usuarios),
      error: err => this.erro.set(mensagemErro(err))
    });
  }
}
