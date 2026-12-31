import { HttpErrorResponse } from '@angular/common/http';

export function mensagemErro(err: HttpErrorResponse): string {
    if (err.status === 429) return 'Muitas tentativas. Aguarde um minuto e tente de novo.';
    return err.error?.message ?? 'Não foi possível falar com o servidor. Tente de novo.';
}
