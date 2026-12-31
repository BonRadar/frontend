import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Settings } from './settings';

describe('Settings', () => {
  let settings: Settings;
  let http: HttpTestingController;

  beforeEach(() => {
    // namesto pravih zahtev uporabimo testnega odjemalca
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    settings = TestBed.inject(Settings);
    http = TestBed.inject(HttpTestingController);
  });

  // Preveri, da se seznam fakultet prebere iz config.json.
  it('should load faculties from config.json', async () => {
    const faculties = [{ name: 'FRI', lat: 46.05, lon: 14.47 }];

    const loading = settings.load();
    http.expectOne('config.json').flush({ faculties });
    await loading;

    expect(settings.faculties()).toEqual(faculties);
  });

  // Preveri, da manjkajoča datoteka ne ustavi zagona aplikacije.
  it('should keep an empty list when config.json is missing', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const loading = settings.load();
    http.expectOne('config.json').flush('', { status: 404, statusText: 'Not Found' });
    await loading;

    expect(settings.faculties()).toEqual([]);
  });
});
