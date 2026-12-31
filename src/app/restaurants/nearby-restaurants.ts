import { httpResource } from '@angular/common/http';
import { Component, computed, input } from '@angular/core';
import { Restaurant } from '../api/restavracije/model/restaurant';
import { API_BASE } from '../core/api-base';
import { apiErrorMessage } from '../core/api-error';
import { Location } from '../shared/location-picker';
import { RestaurantCard } from './restaurant-card';

/** Restavracije okrog izbrane lokacije, urejene po razdalji (vrstni red določi zaledje). */
@Component({
  selector: 'app-nearby-restaurants',
  imports: [RestaurantCard],
  template: `
    <!-- štiri stanja: podatki, prazno, napaka, nalaganje -->
    @if (restaurants.hasValue()) {
      <ul>
        @for (restaurant of restaurants.value(); track restaurant.id) {
          <li><app-restaurant-card [restaurant]="restaurant" /></li>
        } @empty {
          <li>V izbranem polmeru ni restavracij. Poskusi z večjim polmerom.</li>
        }
      </ul>
    } @else if (restaurants.error()) {
      <p role="alert">{{ errorMessage() }}</p>
    } @else {
      <p role="status">Nalagam …</p>
    }
  `,
})
export class NearbyRestaurants {
  readonly location = input.required<Location>();
  readonly radius = input.required<number>();

  // zahteva se ponovno pošlje, ko se spremeni lokacija ali polmer
  protected readonly restaurants = httpResource<Restaurant[]>(() => ({
    url: `${API_BASE}/restaurants/nearby`,
    params: { lat: this.location().lat, lon: this.location().lon, radius: this.radius() },
  }));

  protected readonly errorMessage = computed(() => apiErrorMessage(this.restaurants.error()));
}
