import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map, tap, switchMap } from 'rxjs';
import { Concurso } from '../models/concurso.model';
import { Aposta } from '../models/aposta.model';
import { ImportacaoRequest, ImportacaoResultado } from '../models/importacao.model';

@Injectable({
    providedIn: 'root'
})
export class LoteriaService {
    private http = inject(HttpClient);
    private apiUrl = 'https://bolao-api-app.7hzpld.easypanel.host/api';

    private concursosSubject = new BehaviorSubject<Concurso[]>([]);
    public concursos$ = this.concursosSubject.asObservable();

    constructor() {
        this.carregarConcursos();
    }

    private carregarConcursos() {
        this.http.get<any[]>(`${this.apiUrl}/concursos`).pipe(
            map(data => data.map(c => this.mapConcursoFromApi(c)))
        ).subscribe(concursos => {
            this.concursosSubject.next(concursos);
        });
    }

    getConcursos(): Observable<Concurso[]> {
        return this.concursos$;
    }

    getConcurso(id: number): Observable<Concurso> {
        return this.http.get<any>(`${this.apiUrl}/concursos/${id}`).pipe(
            map(c => this.mapConcursoFromApi(c))
        );
    }

    criarConcurso(novo: Partial<Concurso>): Observable<Concurso> {
        const payload = {
            ...novo,
            numero: String(novo.numero), // Backend expects string
            numerosSorteados: '[]',
            status: 'ABERTO'
        };
        return this.http.post<any>(`${this.apiUrl}/concursos`, payload).pipe(
            map(c => this.mapConcursoFromApi(c)),
            tap(() => this.carregarConcursos())
        );
    }

    atualizarStatusConcurso(id: number, status: 'ABERTO' | 'AGUARDANDO_SORTEIO' | 'FINALIZADO'): Observable<void> {
        // Primeiro busca o concurso para manter os outros dados
        return this.getConcurso(id).pipe(
            switchMap(concurso => {
                const updated = {
                    ...concurso,
                    numero: String(concurso.numero),
                    status: status,
                    numerosSorteados: JSON.stringify(concurso.numerosSorteados || [])
                };
                return this.http.put<void>(`${this.apiUrl}/concursos/${id}`, updated);
            }),
            tap(() => this.carregarConcursos())
        );
    }

    atualizarConcurso(concurso: Concurso): Observable<Concurso> {
        const payload = {
            ...concurso,
            numero: String(concurso.numero),
            numerosSorteados: JSON.stringify(concurso.numerosSorteados || [])
        };
        return this.http.put<void>(`${this.apiUrl}/concursos/${concurso.id}`, payload).pipe(
            map(() => concurso), // API return NoContent usually
            tap(() => this.carregarConcursos())
        );
    }

    excluirConcurso(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/concursos/${id}`).pipe(
            tap(() => this.carregarConcursos())
        );
    }

    // --- Apostas ---

    importarApostas(dados: ImportacaoRequest): Observable<ImportacaoResultado> {
        return this.http.post<ImportacaoResultado>(`${this.apiUrl}/concursos/importar`, dados).pipe(
            tap(resultado => {
                if (resultado.gravado) this.carregarConcursos();
            })
        );
    }

    getApostas(concursoId: number): Observable<Aposta[]> {
        return this.http.get<any[]>(`${this.apiUrl}/concursos/${concursoId}/apostas`).pipe(
            map(data => data.map(a => this.mapApostaFromApi(a)))
        );
    }

    registrarAposta(aposta: Omit<Aposta, 'id' | 'dataRegistro'>): Observable<Aposta> {
        const payload = {
            concursoId: aposta.concursoId,
            nomeCliente: aposta.nomeCliente,
            numeros: JSON.stringify(aposta.numeros)
        };
        return this.http.post<any>(`${this.apiUrl}/apostas`, payload).pipe(
            map(a => this.mapApostaFromApi(a))
        );
    }

    atualizarAposta(aposta: Aposta): Observable<Aposta> {
        const payload = {
            id: aposta.id,
            concursoId: aposta.concursoId,
            nomeCliente: aposta.nomeCliente,
            numeros: JSON.stringify(aposta.numeros),
            dataRegistro: aposta.dataRegistro // Keep original date or updated?
        };
        return this.http.put<void>(`${this.apiUrl}/apostas/${aposta.id}`, payload).pipe(
            map(() => aposta)
        );
    }

    excluirAposta(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/apostas/${id}`);
    }

    realizarSorteio(concursoId: number, numerosSorteados: number[]): Observable<Concurso> {
        // 1. Get current round
        return this.getConcurso(concursoId).pipe(
            switchMap(concurso => {
                // 2. Update status and numbers
                concurso.numerosSorteados = numerosSorteados;
                concurso.status = 'FINALIZADO';
                return this.atualizarConcurso(concurso);
            }),
            tap(() => {
                // 3. Client-side calc for bets? 
                // Currently backend doesn't calculate 'acertos'. 
                // We rely on frontend 'conferirApostas' or backend logic.
                // For now, let's keep frontend calculation logic in the COMPONENTS or here if needed,
                // but since we save "acertos" nowhere in the backend (Aposta entity has no 'acertos' field), 
                // it is calculated on the fly in the frontend UI (SorteioComponent).
                // So updating the Concurso is enough.
            })
        );
    }

    // Helpers to map JSON strings to Arrays
    private mapConcursoFromApi(data: any): Concurso {
        let sorteados: number[] = [];
        try {
            if (data.numerosSorteados && data.numerosSorteados !== 'string') {
                sorteados = JSON.parse(data.numerosSorteados);
            }
        } catch (e) {
            console.error('Erro ao fazer parse dos numerosSorteados:', data.numerosSorteados, e);
        }

        return {
            ...data,
            numero: Number(data.numero), // Ensure it is a number
            numerosSorteados: sorteados
        };
    }

    private mapApostaFromApi(data: any): Aposta {
        let nums: number[] = [];
        try {
            if (data.numeros && data.numeros !== 'string') {
                nums = JSON.parse(data.numeros);
            }
        } catch (e) {
            console.error('Erro ao fazer parse dos numeros da aposta:', data.numeros, e);
        }

        return {
            ...data,
            numeros: nums
        };
    }
}
