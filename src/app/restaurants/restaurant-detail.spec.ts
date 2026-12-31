import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';

describe('RestaurantDetail', () => {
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

  // samo obvezna polja iz pogodbe
  const restaurant = { id: '7', name: 'Menza', address: 'Večna pot 113', lat: 46.05, lon: 14.47 };

  // odpre stran in vrne še nedokončano zahtevo
  async function open() {
    const harness = await RouterTestingHarness.create('/restaurants/7');
    TestBed.tick();
    const request = http.expectOne('/v1/restaurants/7');
    const page = () => harness.routeNativeElement as HTMLElement;
    return { harness, request, page };
  }

  // Preveri, da se prikažejo vsi podatki.
  it('should show the restaurant', async () => {
    const { harness, request, page } = await open();

    expect(page().textContent).toContain('Nalagam');
    request.flush({ ...restaurant, city: 'Ljubljana', phone: '01 234', menu: ['Juha'] });
    await harness.fixture.whenStable();

    expect(page().querySelector('h2')?.textContent).toContain('Menza');
    expect(page().textContent).toContain('Ljubljana');
    expect(page().querySelector('a[href="tel:01 234"]')).not.toBeNull();
    expect(page().querySelector('li')?.textContent).toContain('Juha');
  });

  // Preveri, da manjkajoča neobvezna polja ne pustijo praznih napisov.
  it('should skip missing fields', async () => {
    const { harness, request, page } = await open();

    request.flush(restaurant);
    await harness.fixture.whenStable();

    for (const label of ['Cena', 'Odpiralni čas', 'Telefon', 'Meni', 'Ponudba']) {
      expect(page().textContent).not.toContain(label);
    }
  });

  // Preveri, da neobstoječa restavracija pokaže stran »ni najdena«.
  it('should show the not found page for 404', async () => {
    const { harness, request, page } = await open();

    request.flush('', { status: 404, statusText: 'Not Found' });
    await harness.fixture.whenStable();

    expect(page().textContent).toContain('Stran ni najdena');
  });

  // Preveri, da druge napake pokažejo sporočilo.
  it('should show a message for other errors', async () => {
    const { harness, request, page } = await open();

    request.flush('', { status: 502, statusText: 'Bad Gateway' });
    await harness.fixture.whenStable();

    expect(page().querySelector('[role="alert"]')?.textContent).toContain('ponudnik');
  });
});
