import { CurrencyPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Restaurant } from '../api/restavracije/model/restaurant';

/** Povzetek ene restavracije v seznamu. */
@Component({
  selector: 'app-restaurant-card',
  imports: [CurrencyPipe, RouterLink],
  template: `
    <!-- ime vodi na podrobnosti -->
    <h3>
      <a [routerLink]="['/restaurants', restaurant().id]">{{ restaurant().name }}</a>
    </h3>
    <p>{{ restaurant().address }}</p>
    <!-- cena in odpiralni čas sta v pogodbi neobvezna -->
    @if (restaurant().price !== undefined) {
      <p>Cena: {{ restaurant().price | currency: 'EUR' }}</p>
    }
    @if (restaurant().openingHours) {
      <p>Odpiralni čas: {{ restaurant().openingHours }}</p>
    }
  `,
})
export class RestaurantCard {
  readonly restaurant = input.required<Restaurant>();
}
