import { TestBed } from '@angular/core/testing';
import { Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { provideStore, Store } from '@ngxs/store';
import { authGuard } from './auth.guard';
import { AuthState } from '../store/auth/auth.state';
import { Login, Logout } from '../store/auth/auth.actions';

describe('authGuard', () => {
  let store: Store;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideStore([AuthState]),
        {
          provide: Router,
          useValue: {
            createUrlTree: (commands: any[], extras?: any) => ({ commands, extras } as any),
          },
        },
      ],
    });

    store = TestBed.inject(Store);
    router = TestBed.inject(Router);
  });

  it('devrait autoriser la navigation si l\'utilisateur est authentifié dans le Store NGXS', () => {
    store.dispatch(
      new Login({
        id: 1,
        nom: 'Delaye',
        email: 'auguste.delaye@ecowatch.fr',
        role: 'Analyste Environnemental',
      })
    );

    const route = {} as ActivatedRouteSnapshot;
    const state = { url: '/pollutions' } as RouterStateSnapshot;

    const result = TestBed.runInInjectionContext(() => authGuard(route, state));
    expect(result).toBe(true);
  });

  it('devrait rediriger vers /users avec queryParams si non authentifié dans le Store NGXS', () => {
    store.dispatch(new Logout());

    const route = {} as ActivatedRouteSnapshot;
    const state = { url: '/pollutions' } as RouterStateSnapshot;

    const result = TestBed.runInInjectionContext(() => authGuard(route, state)) as any;
    expect(result.commands).toEqual(['/users']);
    expect(result.extras.queryParams).toEqual({ returnUrl: '/pollutions', needAuth: 'true', tab: 'login' });
  });
});
