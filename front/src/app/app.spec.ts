import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { provideStore, Store } from '@ngxs/store';
import { App } from './app';
import { routes } from './app.routes';
import { mockApiInterceptor } from './interceptors/mock-api.interceptor';
import { HttpTrafficService } from './services/http-traffic.service';
import { AuthState } from './store/auth/auth.state';
import { FavoritesState } from './core/states/favorites/favorites.state';
import { AddFavorite, ClearFavorites } from './core/states/favorites/favorites.actions';

describe('App', () => {
  let trafficService: HttpTrafficService;
  let store: Store;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes),
        provideStore([AuthState, FavoritesState]),
        HttpTrafficService,
        provideHttpClient(withInterceptors([mockApiInterceptor])),
      ],
    }).compileComponents();

    trafficService = TestBed.inject(HttpTrafficService);
    trafficService.setMockMode(true);
    store = TestBed.inject(Store);
    store.dispatch(new ClearFavorites());
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render EcoWatch navigation and router-outlet', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.brand-title')?.textContent).toContain('EcoWatch');
    expect(compiled.querySelector('router-outlet')).toBeTruthy();
  });

  it('should render route links for pollutions, favoris and users with live favorites badge', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const links = compiled.querySelectorAll('.main-tabs a');
    expect(links.length).toBe(3);
    expect(compiled.querySelector('.fav-count-badge')?.textContent?.trim()).toBe('0');

    store.dispatch(
      new AddFavorite({
        id: 'pol_1',
        titre: 'Test',
        type: 'Plastique',
        description: 'Desc',
        dateObservation: '2026-04-01',
        lieu: 'Biarritz',
        latitude: 43.48,
        longitude: -1.55,
      })
    );
    fixture.detectChanges();
    expect(compiled.querySelector('.fav-count-badge')?.textContent?.trim()).toBe('1');
  });
});
