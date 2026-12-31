import { provideHttpClient } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { Settings } from './core/settings';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    // parametre iz URL poda komponentam kot vhode
    provideRouter(routes, withComponentInputBinding()),
    // aplikacija se zažene, ko so nastavitve prebrane
    provideAppInitializer(() => inject(Settings).load()),
  ],
};
