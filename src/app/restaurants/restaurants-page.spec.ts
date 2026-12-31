import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';

describe('RestaurantsPage', () => {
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

  // odpre stran in vrne še nedokončano zahtevo na pričakovani naslov
  async function open(url: string, requestUrl: string) {
    const harness = await RouterTestingHarness.create(url);
    TestBed.tick();
    const request = http.expectOne((r) => r.url === requestUrl);
    const page = () => harness.routeNativeElement as HTMLElement;
    return { harness, request, page };
  }

  // Preveri, da lokacija v URL pokliče iskanje v bližini in pokaže razdaljo.
  it('should show nearby restaurants for a location in the url', async () => {
    const { harness, request, page } = await open(
      '/restaurants?lat=46.05&lon=14.47&radius=500',
      '/v1/restaurants/nearby',
    );

    expect(request.request.params.get('lat')).toBe('46.05');
    expect(request.request.params.get('radius')).toBe('500');

    request.flush([
      { id: '1', name: 'Menza', address: 'Večna pot 113', lat: 46, lon: 14, distanceMeters: 120.4 },
    ]);
    await harness.fixture.whenStable();

    expect(page().textContent).toContain('Razdalja: 120 m');
  });

  // Preveri prazno stanje.
  it('should suggest a larger radius when nothing is nearby', async () => {
    const { harness, request, page } = await open(
      '/restaurants?lat=46.05&lon=14.47',
      '/v1/restaurants/nearby',
    );

    request.flush([]);
    await harness.fixture.whenStable();

    expect(page().textContent).toContain('večjim polmerom');
  });

  // Preveri stanje napake.
  it('should show a message when the request fails', async () => {
    const { harness, request, page } = await open(
      '/restaurants?lat=46.05&lon=14.47',
      '/v1/restaurants/nearby',
    );

    request.flush('', { status: 500, statusText: 'Server Error' });
    await harness.fixture.whenStable();

    expect(page().querySelector('[role="alert"]')?.textContent).toContain('Prišlo je do napake');
  });

  // Preveri, da sprememba polmera ohrani lokacijo.
  it('should keep the location when the radius changes', async () => {
    const { harness, request, page } = await open(
      '/restaurants?lat=46.05&lon=14.47',
      '/v1/restaurants/nearby',
    );
    request.flush([]);
    await harness.fixture.whenStable();

    const select = page().querySelector<HTMLSelectElement>('#radius')!;
    select.value = '2000';
    select.dispatchEvent(new Event('change'));
    await new Promise((resolve) => setTimeout(resolve)); // počaka na navigacijo
    TestBed.tick();

    expect(TestBed.inject(Router).url).toBe('/restaurants?lat=46.05&lon=14.47&radius=2000');
    http.expectOne((r) => r.params.get('radius') === '2000').flush([]);
  });

  // Preveri, da neveljavna lokacija pokaže seznam vseh restavracij.
  it('should show all restaurants for an invalid location', async () => {
    const { request } = await open('/restaurants?lat=abc&lon=14.47', '/v1/restaurants');

    request.flush([]);
  });
});
