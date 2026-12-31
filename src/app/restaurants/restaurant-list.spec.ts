import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Restaurant } from '../api/restavracije/model/restaurant';
import { routes } from '../app.routes';
import { PAGE_SIZE } from './restaurant-list';

describe('RestaurantList', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  // ustvari toliko restavracij, kot jih test potrebuje
  const restaurants = (count: number): Restaurant[] =>
    Array.from({ length: count }, (_, i) => ({
      id: `${i}`,
      name: `Restavracija ${i}`,
      address: 'Večna pot 113',
      lat: 46.05,
      lon: 14.47,
    }));

  // odpre stran in vrne še nedokončano zahtevo
  async function open(url: string) {
    const harness = await RouterTestingHarness.create(url);
    TestBed.tick();
    const request = http.expectOne((r) => r.url === '/v1/restaurants');
    const page = () => harness.routeNativeElement as HTMLElement;
    const button = (text: string) =>
      Array.from(page().querySelectorAll('button')).find((b) => b.textContent?.trim() === text)!;
    return { harness, request, page, button };
  }

  // Preveri stanji nalaganja in podatkov ter parametre zahteve iz URL.
  it('should show loading and then the restaurants', async () => {
    const { harness, request, page } = await open('/restaurants?city=Ljubljana&page=2');

    expect(page().textContent).toContain('Nalagam');
    // mesto se pošlje z velikimi črkami, kot ga hrani zaledje
    expect(request.request.params.get('city')).toBe('LJUBLJANA');
    expect(request.request.params.get('page')).toBe('2');

    request.flush(restaurants(2));
    await harness.fixture.whenStable();

    expect(page().querySelectorAll('app-restaurant-card').length).toBe(2);
  });

  // Preveri prazno stanje.
  it('should show a message when there are no restaurants', async () => {
    const { harness, request, page } = await open('/restaurants');

    request.flush([]);
    await harness.fixture.whenStable();

    expect(page().textContent).toContain('Ni restavracij');
  });

  // Preveri stanje napake.
  it('should show a message when the request fails', async () => {
    const { harness, request, page } = await open('/restaurants');

    request.flush('', { status: 500, statusText: 'Server Error' });
    await harness.fixture.whenStable();

    expect(page().querySelector('[role="alert"]')?.textContent).toContain('Prišlo je do napake');
  });

  // Preveri, da »Naprej« deluje le pri polni strani in da odpre naslednjo stran.
  it('should enable the next button only for a full page', async () => {
    const { harness, request, button } = await open('/restaurants?city=Ljubljana');

    request.flush(restaurants(PAGE_SIZE));
    await harness.fixture.whenStable();
    expect(button('Nazaj').disabled).toBe(true);
    expect(button('Naprej').disabled).toBe(false);

    button('Naprej').click();
    await new Promise((resolve) => setTimeout(resolve)); // počaka na navigacijo
    TestBed.tick();

    expect(TestBed.inject(Router).url).toBe('/restaurants?city=Ljubljana&page=2');
    http.expectOne((r) => r.params.get('page') === '2').flush(restaurants(1));
    await harness.fixture.whenStable();
    expect(button('Naprej').disabled).toBe(true);
  });
});
