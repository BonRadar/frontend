import { Routes } from '@angular/router';

// Strani se naložijo šele, ko jih uporabnik odpre (lazy loading).
const comingSoon = () => import('./shared/coming-soon').then((m) => m.ComingSoon);

export const routes: Routes = [
  { path: '', redirectTo: 'search', pathMatch: 'full' },
  { path: 'search', title: 'Iskanje kosila – BonRadar', loadComponent: comingSoon },
  {
    path: 'restaurants',
    title: 'Restavracije – BonRadar',
    loadComponent: () => import('./restaurants/restaurants-page').then((m) => m.RestaurantsPage),
  },
  {
    path: 'restaurants/:id',
    title: 'Restavracija – BonRadar',
    loadComponent: () => import('./restaurants/restaurant-detail').then((m) => m.RestaurantDetail),
  },
  // ujame vse ostale naslove, zato mora biti zadnja
  {
    path: '**',
    title: 'Stran ni najdena – BonRadar',
    loadComponent: () => import('./shared/not-found').then((m) => m.NotFound),
  },
];
