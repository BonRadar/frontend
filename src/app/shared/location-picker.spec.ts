import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Settings } from '../core/settings';
import { Location, LocationPicker } from './location-picker';

describe('LocationPicker', () => {
  let fixture: ComponentFixture<LocationPicker>;
  let page: HTMLElement;
  let selected: Location[];

  beforeEach(async () => {
    // namesto config.json uporabimo eno izmišljeno fakulteto
    TestBed.configureTestingModule({
      providers: [
        {
          provide: Settings,
          useValue: { faculties: signal([{ name: 'FRI', lat: 46.05, lon: 14.47 }]) },
        },
      ],
    });
    fixture = TestBed.createComponent(LocationPicker);
    // zapomnimo si vse, kar komponenta sporoči staršu
    selected = [];
    fixture.componentInstance.locationSelected.subscribe((location) => selected.push(location));
    page = fixture.nativeElement;
    await fixture.whenStable();
  });

  afterEach(() => vi.unstubAllGlobals());

  const click = (text: string) =>
    Array.from(page.querySelectorAll('button'))
      .find((b) => b.textContent?.trim() === text)!
      .click();

  // vpiše vrednost v polje, kot bi to naredil uporabnik
  const type = (id: string, value: string) => {
    const input = page.querySelector<HTMLInputElement>(`#${id}`)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  };

  // Preveri uporabo trenutne lokacije.
  it('should emit the current location', () => {
    vi.stubGlobal('navigator', {
      geolocation: {
        getCurrentPosition: (success: PositionCallback) =>
          success({ coords: { latitude: 46.1, longitude: 14.5 } } as GeolocationPosition),
      },
    });

    click('Uporabi mojo lokacijo');

    expect(selected).toEqual([{ lat: 46.1, lon: 14.5 }]);
  });

  // Preveri, da po zavrnitvi dostopa uporabnik dobi navodilo.
  it('should show a message when location is denied', async () => {
    vi.stubGlobal('navigator', {
      geolocation: {
        getCurrentPosition: (_: PositionCallback, failure: PositionErrorCallback) =>
          failure({} as GeolocationPositionError),
      },
    });

    click('Uporabi mojo lokacijo');
    await fixture.whenStable();

    expect(page.querySelector('[role="alert"]')?.textContent).toContain('ročno');
    expect(selected).toEqual([]);
  });

  // Preveri izbiro fakultete s seznama.
  it('should emit the selected faculty', () => {
    const select = page.querySelector('select')!;
    select.value = 'FRI';
    select.dispatchEvent(new Event('change'));

    expect(selected).toEqual([{ lat: 46.05, lon: 14.47 }]);
  });

  // Preveri ročni vnos veljavnih koordinat.
  it('should emit typed coordinates', async () => {
    type('lat', '46.2');
    type('lon', '14.3');
    await fixture.whenStable();

    click('Uporabi koordinate');

    expect(selected).toEqual([{ lat: 46.2, lon: 14.3 }]);
  });

  // Preveri, da prazna ali neveljavna polja ne sporočijo lokacije.
  it('should reject missing and out of range coordinates', async () => {
    type('lat', '91');
    await fixture.whenStable();

    click('Uporabi koordinate');
    await fixture.whenStable();

    expect(page.textContent).toContain('Širina mora biti med');
    expect(page.textContent).toContain('Vnesi zemljepisno dolžino');
    expect(selected).toEqual([]);
  });
});
