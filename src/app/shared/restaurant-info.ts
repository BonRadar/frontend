import { CurrencyPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { RestaurantDetails } from '../api/restavracije/model/restaurantDetails';

/** Vsi podatki ene restavracije; uporabil jih bo tudi prikaz možnosti za kosilo. */
@Component({
  selector: 'app-restaurant-info',
  imports: [CurrencyPipe],
  template: `
    <h2>{{ restaurant().name }}</h2>
    <p>{{ restaurant().address }}{{ restaurant().city ? ', ' + restaurant().city : '' }}</p>

    <!-- vsa spodnja polja so neobvezna, zato jih pokažemo le, če obstajajo -->
    @if (restaurant().price !== undefined) {
      <p>Cena: {{ restaurant().price | currency: 'EUR' }}</p>
    }
    @if (restaurant().openingHours) {
      <p>Odpiralni čas: {{ restaurant().openingHours }}</p>
    }
    @if (restaurant().phone) {
      <p>
        Telefon: <a [href]="'tel:' + restaurant().phone">{{ restaurant().phone }}</a>
      </p>
    }
    @if (restaurant().menu?.length) {
      <h3>Meni</h3>
      <ul>
        @for (dish of restaurant().menu; track $index) {
          <li>{{ dish }}</li>
        }
      </ul>
    }
    @if (restaurant().features?.length) {
      <h3>Ponudba</h3>
      <ul>
        @for (feature of restaurant().features; track $index) {
          <li>{{ feature }}</li>
        }
      </ul>
    }
  `,
})
export class RestaurantInfo {
  readonly restaurant = input.required<RestaurantDetails>();
}
