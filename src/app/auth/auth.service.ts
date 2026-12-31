import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { API_URL } from '../api';

export interface Sessao {
    token: string;
    expiraEm: string;
    login: string;
    perfil: 'ADMIN' | 'COMUM';
}

export interface Usuario {
    id: number;
    login: string;
    perfil: 'ADMIN' | 'COMUM';
}

const CHAVE_SESSAO = 'bolao.sessao';

// As permissões reais são conferidas na API; aqui elas só definem o que aparece na tela
@Injectable({ providedIn: 'root' })
export class AuthService {
    private http = inject(HttpClient);

    readonly sessao = signal<Sessao | null>(this.lerSessao());
    readonly isAdmin = computed(() => this.sessao()?.perfil === 'ADMIN');

    entrar(login: string, senha: string): Observable<Sessao> {
        return this.http.post<Sessao>(`${API_URL}/auth/entrar`, { login, senha }).pipe(
            tap(sessao => {
                localStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
                this.sessao.set(sessao);
            })
        );
    }

    sair() {
        localStorage.removeItem(CHAVE_SESSAO);
        // Recarrega a página para descartar os dados em memória do usuário anterior
        location.assign('/login');
    }

    alterarSenha(senhaAtual: string, novaSenha: string): Observable<void> {
        return this.http.put<void>(`${API_URL}/auth/senha`, { senhaAtual, novaSenha });
    }

    listarUsuarios(): Observable<Usuario[]> {
        return this.http.get<Usuario[]>(`${API_URL}/usuarios`);
    }

    criarUsuario(login: string, senha: string, admin: boolean): Observable<Usuario> {
        return this.http.post<Usuario>(`${API_URL}/usuarios`, { login, senha, admin });
    }

    excluirUsuario(id: number): Observable<void> {
        return this.http.delete<void>(`${API_URL}/usuarios/${id}`);
    }

    private lerSessao(): Sessao | null {
        try {
            const sessao: Sessao | null = JSON.parse(localStorage.getItem(CHAVE_SESSAO) ?? 'null');
            return sessao && new Date(sessao.expiraEm) > new Date() ? sessao : null;
        } catch {
            return null;
        }
    }
}
