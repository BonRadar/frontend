import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

/** Izhodišče, ki ga lahko uporabnik izbere s seznama. */
export interface Faculty {
  name: string;
  lat: number;
  lon: number;
}

/** Nastavitve iz config.json, ki jih aplikacija prebere ob zagonu (brez ponovne gradnje). */
@Service()
export class Settings {
  private readonly http = inject(HttpClient);
  private readonly loadedFaculties = signal<Faculty[]>([]);

  // navzven samo za branje
  readonly faculties = this.loadedFaculties.asReadonly();

  async load(): Promise<void> {
    try {
      const config = await firstValueFrom(this.http.get<{ faculties: Faculty[] }>('config.json'));
      this.loadedFaculties.set(config.faculties);
    } catch (error) {
      // brez nastavitev aplikacija še vedno deluje, le seznam fakultet je prazen
      console.error('Nastavitev config.json ni mogoče naložiti.', error);
    }
  }
}
