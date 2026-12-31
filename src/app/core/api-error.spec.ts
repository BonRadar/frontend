import { HttpErrorResponse } from '@angular/common/http';
import { apiErrorMessage } from './api-error';

describe('apiErrorMessage', () => {
  // vsaka vrstica: status odgovora in del pričakovanega sporočila
  it.each([
    [0, 'Ni povezave'],
    [400, 'vnesene podatke'],
    [422, 'vnesene podatke'],
    [403, 'dovoljenja'],
    [404, 'ni mogoče najti'],
    [409, 'spremenili'],
    [412, 'spremenili'],
    [502, 'ponudnik'],
    [503, 'ponudnik'],
    [500, 'Prišlo je do napake'],
  ])('should describe status %i', (status, text) => {
    expect(apiErrorMessage(new HttpErrorResponse({ status }))).toContain(text);
  });

  // Preveri, da tudi napaka, ki ni iz HTTP, dobi splošno sporočilo.
  it('should describe an unknown error', () => {
    expect(apiErrorMessage(new Error('boom'))).toContain('Prišlo je do napake');
  });
});
