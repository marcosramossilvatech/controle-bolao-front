import { inject } from '@angular/core';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { tap } from 'rxjs';
import { API_URL } from '../api';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const auth = inject(AuthService);
    const token = auth.sessao()?.token;
    // O token só pode ir para a nossa API
    if (!token || !req.url.startsWith(`${API_URL}/`)) return next(req);

    return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })).pipe(
        tap({
            error: (err: HttpErrorResponse) => {
                if (err.status === 401) auth.sair(); // sessão expirada ou usuário excluído
            }
        })
    );
};
