import { Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { Location, LocationPicker } from '../shared/location-picker';
import { NearbyRestaurants } from './nearby-restaurants';
import { RestaurantList } from './restaurant-list';

/** Ponujeni polmeri v metrih; pogodba dovoli največ 3000. */
const RADIUS_OPTIONS = [500, 1000, 2000, 3000];
const DEFAULT_RADIUS = 1000;

/** Stran /restaurants: brez lokacije pokaže vse restavracije, z njo pa tiste v bližini. */
@Component({
  selector: 'app-restaurants-page',
  imports: [LocationPicker, NearbyRestaurants, RestaurantList],
  templateUrl: './restaurants-page.html',
})
export class RestaurantsPage {
  private readonly router = inject(Router);

  // query parametri iz URL
  readonly city = input<string>();
  readonly page = input<string>();
  readonly lat = input<string>();
  readonly lon = input<string>();
  readonly radius = input<string>();

  protected readonly radiusOptions = RADIUS_OPTIONS;

  // lokacija obstaja le, če sta v URL obe veljavni koordinati
  protected readonly location = computed<Location | undefined>(() => {
    const lat = Number(this.lat() || NaN);
    const lon = Number(this.lon() || NaN);
    return Math.abs(lat) <= 90 && Math.abs(lon) <= 180 ? { lat, lon } : undefined;
  });

  // neznan polmer iz URL nadomesti privzeti
  protected readonly selectedRadius = computed(() => {
    const radius = Number(this.radius());
    return RADIUS_OPTIONS.includes(radius) ? radius : DEFAULT_RADIUS;
  });

  // nova lokacija odstrani filter mesta in stran, polmer pa ostane
  protected showNearby({ lat, lon }: Location): void {
    this.router.navigate(['/restaurants'], {
      queryParams: { lat, lon, radius: this.radius() },
    });
  }

  protected changeRadius(radius: string): void {
    this.router.navigate(['/restaurants'], {
      queryParams: { radius },
      queryParamsHandling: 'merge', // lokacija ostane
    });
  }

  protected showAll(): void {
    this.router.navigate(['/restaurants']);
  }
}
