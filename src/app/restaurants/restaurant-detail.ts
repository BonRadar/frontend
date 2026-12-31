import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RestaurantDetails } from '../api/restavracije/model/restaurantDetails';
import { API_BASE } from '../core/api-base';
import { apiErrorMessage } from '../core/api-error';
import { NotFound } from '../shared/not-found';
import { RestaurantInfo } from '../shared/restaurant-info';

/** Stran s podrobnostmi ene restavracije. */
@Component({
  selector: 'app-restaurant-detail',
  imports: [NotFound, RestaurantInfo, RouterLink],
  template: `
    <!-- stanja: podatki, ne obstaja, druga napaka, nalaganje -->
    @if (restaurant.hasValue()) {
      <app-restaurant-info [restaurant]="restaurant.value()" />
    } @else if (isNotFound()) {
      <app-not-found />
    } @else if (restaurant.error()) {
      <p role="alert">{{ errorMessage() }}</p>
    } @else {
      <p role="status">Nalagam …</p>
    }

    <p><a routerLink="/restaurants">Na seznam restavracij</a></p>
  `,
})
export class RestaurantDetail {
  // del poti /restaurants/:id
  readonly id = input.required<string>();

  // ob spremembi id-ja se zahteva pošlje ponovno
  protected readonly restaurant = httpResource<RestaurantDetails>(
    () => `${API_BASE}/restaurants/${encodeURIComponent(this.id())}`,
  );

  protected readonly isNotFound = computed(() => {
    const error = this.restaurant.error();
    return error instanceof HttpErrorResponse && error.status === 404;
  });

  protected readonly errorMessage = computed(() => apiErrorMessage(this.restaurant.error()));
}
