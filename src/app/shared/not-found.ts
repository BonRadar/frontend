import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Stran za naslove, ki ne obstajajo. */
@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <h2>Stran ni najdena</h2>
    <p><a routerLink="/">Nazaj na začetno stran</a></p>
  `,
})
export class NotFound {}
