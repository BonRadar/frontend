import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  // Preveri, da glava prikaže ime aplikacije in povezavi na strani.
  it('should render the application name and navigation', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const links = Array.from(compiled.querySelectorAll('nav a'), (a) => a.getAttribute('href'));

    expect(compiled.querySelector('h1')?.textContent).toContain('BonRadar');
    expect(links).toEqual(['/search', '/restaurants']);
  });

  // Preveri, da neznan naslov pokaže stran »ni najdena«.
  it('should show the not found page for an unknown url', async () => {
    const harness = await RouterTestingHarness.create('/ne-obstaja');

    expect(harness.routeNativeElement?.textContent).toContain('Stran ni najdena');
  });
});
