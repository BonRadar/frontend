import { httpResource } from '@angular/common/http';
import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { Restaurant } from '../api/restavracije/model/restaurant';
import { API_BASE } from '../core/api-base';
import { apiErrorMessage } from '../core/api-error';
import { RestaurantCard } from './restaurant-card';

/** Število restavracij na strani (privzeta vrednost iz pogodbe). */
export const PAGE_SIZE = 15;

/** Seznam vseh restavracij s filtrom po mestu in listanjem po straneh. */
@Component({
  selector: 'app-restaurant-list',
  imports: [FormField, RestaurantCard],
  templateUrl: './restaurant-list.html',
})
export class RestaurantList {
  private readonly router = inject(Router);

  // query parametra iz URL, npr. /restaurants?city=Ljubljana&page=2
  readonly city = input<string>();
  readonly page = input<string>();

  // neveljavna ali manjkajoča stran pomeni prvo stran
  protected readonly pageNumber = computed(() => {
    const page = Number(this.page());
    return Number.isInteger(page) && page >= 1 ? page : 1;
  });

  // vsebina filtra sledi URL-ju (tudi ob gumbu »nazaj«), uporabnik pa jo lahko ureja
  private readonly filter = linkedSignal(() => ({ city: this.city() ?? '' }));
  protected readonly filterForm = form(this.filter);

  // zahteva se ponovno pošlje, ko se spremeni mesto ali stran
  protected readonly restaurants = httpResource<Restaurant[]>(() => {
    // zaledje hrani mesta z velikimi črkami in primerja natančno, npr. LJUBLJANA
    const city = this.city()?.toLocaleUpperCase('sl');
    return {
      url: `${API_BASE}/restaurants`,
      params: { page: this.pageNumber(), limit: PAGE_SIZE, ...(city ? { city } : {}) },
    };
  });

  // pogodba ne vrne skupnega števila, zato polna stran pomeni, da je morda še kakšna
  protected readonly hasNext = computed(
    () => this.restaurants.hasValue() && this.restaurants.value().length === PAGE_SIZE,
  );

  protected readonly errorMessage = computed(() => apiErrorMessage(this.restaurants.error()));

  // nov filter vedno začne na prvi strani; prazno mesto odstrani parameter
  protected search(event: Event): void {
    event.preventDefault();
    const city = this.filter().city.trim();
    this.router.navigate(['/restaurants'], { queryParams: { city: city || null } });
  }

  protected goToPage(page: number): void {
    this.router.navigate(['/restaurants'], {
      queryParams: { page },
      queryParamsHandling: 'merge', // mesto ostane
    });
  }
}
