import { Routes } from '@angular/router';
import { ConcursosComponent } from './components/concursos/concursos';
import { ApostasComponent } from './components/apostas/apostas';
import { SorteioComponent } from './components/sorteio/sorteio';
import { ConcursoFormComponent } from './components/concurso-form/concurso-form';

export const routes: Routes = [
    { path: '', redirectTo: 'concursos', pathMatch: 'full' },
    { path: 'concursos', component: ConcursosComponent },
    { path: 'concursos/novo', component: ConcursoFormComponent },
    { path: 'concursos/editar/:id', component: ConcursoFormComponent },
    { path: 'apostas', component: ApostasComponent },
    { path: 'sorteio', component: SorteioComponent }
];
