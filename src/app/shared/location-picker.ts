import { Component, inject, output, signal } from '@angular/core';
import { form, FormField, max, min, required } from '@angular/forms/signals';
import { Settings } from '../core/settings';

/** Zemljepisna lokacija, ki jo izbere uporabnik. */
export interface Location {
  lat: number;
  lon: number;
}

/** Izbira lokacije: trenutna lokacija, fakulteta s seznama ali ročni vnos koordinat. */
@Component({
  selector: 'app-location-picker',
  imports: [FormField],
  templateUrl: './location-picker.html',
})
export class LocationPicker {
  // starša obvesti o izbrani lokaciji
  readonly locationSelected = output<Location>();

  protected readonly faculties = inject(Settings).faculties;

  // stanje iskanja trenutne lokacije
  protected readonly locating = signal(false);
  protected readonly locationError = signal('');

  // ročni vnos; meje so enake kot v pogodbi
  private readonly coordinates = signal<{ lat: number | null; lon: number | null }>({
    lat: null,
    lon: null,
  });
  protected readonly coordinatesForm = form(this.coordinates, (path) => {
    required(path.lat, { message: 'Vnesi zemljepisno širino.' });
    min(path.lat, -90, { message: 'Širina mora biti med -90 in 90.' });
    max(path.lat, 90, { message: 'Širina mora biti med -90 in 90.' });
    required(path.lon, { message: 'Vnesi zemljepisno dolžino.' });
    min(path.lon, -180, { message: 'Dolžina mora biti med -180 in 180.' });
    max(path.lon, 180, { message: 'Dolžina mora biti med -180 in 180.' });
  });

  protected useCurrentLocation(): void {
    // brskalnik lokacije ne ponuja povsod (samo HTTPS in localhost)
    if (!navigator.geolocation) {
      this.locationError.set('Brskalnik ne omogoča določanja lokacije. Vnesi jo ročno.');
      return;
    }
    this.locating.set(true);
    this.locationError.set('');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        this.locating.set(false);
        this.locationSelected.emit({ lat: coords.latitude, lon: coords.longitude });
      },
      () => {
        // uporabnik je zavrnil dostop ali lokacije ni mogoče določiti
        this.locating.set(false);
        this.locationError.set('Lokacije ni mogoče določiti. Izberi fakulteto ali jo vnesi ročno.');
      },
      { timeout: 10_000 },
    );
  }

  protected selectFaculty(name: string): void {
    const faculty = this.faculties().find((f) => f.name === name);
    if (faculty) {
      this.locationSelected.emit({ lat: faculty.lat, lon: faculty.lon });
    }
  }

  protected submitCoordinates(event: Event): void {
    event.preventDefault();
    // pokaže napake tudi ob poljih, ki se jih uporabnik ni dotaknil
    this.coordinatesForm().markAsTouched();
    const { lat, lon } = this.coordinates();
    if (this.coordinatesForm().valid() && lat !== null && lon !== null) {
      this.locationSelected.emit({ lat, lon });
    }
  }
}
