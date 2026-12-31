import { HttpErrorResponse } from '@angular/common/http';

/**
 * Pretvori napako API v sporočilo za uporabnika.
 * Odločamo se po statusu in ne po `type`, ker ima ta med storitvami različno obliko.
 */
export function apiErrorMessage(error: unknown): string {
  const status = error instanceof HttpErrorResponse ? error.status : undefined;

  switch (status) {
    case 0: // zahteva sploh ni prišla do strežnika
      return 'Ni povezave s strežnikom. Preveri internetno povezavo.';
    case 400:
    case 422:
      return 'Preveri vnesene podatke.';
    case 403:
      return 'Za to dejanje nimaš dovoljenja.';
    case 404:
      return 'Iskanega ni mogoče najti.';
    case 409:
    case 412:
      return 'Podatki so se spremenili. Ponovno naloži stran.';
    case 502:
    case 503:
      return 'Zunanji ponudnik trenutno ni dosegljiv. Poskusi kasneje.';
    default:
      // ostale napake brez tehničnih podrobnosti
      return 'Prišlo je do napake. Poskusi kasneje.';
  }
}
