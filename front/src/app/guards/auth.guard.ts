import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from '@ngxs/store';
import { AuthState } from '../store/auth/auth.state';

/**
 * Guard CanActivate fonctionnel sécurisant la navigation en lisant l'état d'authentification du Store NGXS.
 * Si isAuthenticated est faux dans le store, l'utilisateur est redirigé vers la page de connexion.
 */
export const authGuard: CanActivateFn = (_route, state) => {
  const store = inject(Store);
  const router = inject(Router);

  const isAuthenticated = store.selectSnapshot(AuthState.isAuthenticated);

  if (isAuthenticated) {
    return true;
  }

  // Redirection propre vers la page d'authentification sur l'onglet de connexion
  return router.createUrlTree(['/users'], {
    queryParams: {
      returnUrl: state.url,
      needAuth: 'true',
      tab: 'login',
    },
  });
};
