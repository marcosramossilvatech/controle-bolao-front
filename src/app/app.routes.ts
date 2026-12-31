import { Routes } from '@angular/router';
import { ConcursosComponent } from './components/concursos/concursos';
import { ApostasComponent } from './components/apostas/apostas';
import { SorteioComponent } from './components/sorteio/sorteio';
import { ImportarApostasComponent } from './components/importar-apostas/importar-apostas';
import { ConcursoFormComponent } from './components/concurso-form/concurso-form';
import { LoginComponent } from './components/login/login';
import { SenhaComponent } from './components/senha/senha';
import { UsuariosComponent } from './components/usuarios/usuarios';
import { exigeAdmin, exigeLogin } from './auth/auth.guards';

export const routes: Routes = [
    { path: '', redirectTo: 'concursos', pathMatch: 'full' },
    { path: 'login', component: LoginComponent },
    { path: 'concursos', component: ConcursosComponent, canActivate: [exigeLogin] },
    { path: 'concursos/novo', component: ConcursoFormComponent, canActivate: [exigeLogin, exigeAdmin] },
    { path: 'concursos/importar', component: ImportarApostasComponent, canActivate: [exigeLogin, exigeAdmin] },
    { path: 'concursos/editar/:id', component: ConcursoFormComponent, canActivate: [exigeLogin, exigeAdmin] },
    { path: 'apostas', component: ApostasComponent, canActivate: [exigeLogin] },
    { path: 'sorteio', component: SorteioComponent, canActivate: [exigeLogin] },
    { path: 'usuarios', component: UsuariosComponent, canActivate: [exigeLogin, exigeAdmin] },
    { path: 'senha', component: SenhaComponent, canActivate: [exigeLogin] }
];
