import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const exigeLogin: CanActivateFn = () =>
    !!inject(AuthService).sessao() || inject(Router).createUrlTree(['/login']);

export const exigeAdmin: CanActivateFn = () =>
    inject(AuthService).isAdmin() || inject(Router).createUrlTree(['/concursos']);
