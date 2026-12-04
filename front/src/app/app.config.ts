import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideStore } from '@ngxs/store';
import { withNgxsStoragePlugin } from '@ngxs/storage-plugin';
import { routes } from './app.routes';
import { mockApiInterceptor } from './interceptors/mock-api.interceptor';
import { AuthState } from './store/auth/auth.state';
import { FavoritesState } from './core/states/favorites/favorites.state';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([mockApiInterceptor])),
    // Configuration du Store NGXS avec persistance automatique dans le localStorage
    provideStore(
      [AuthState, FavoritesState],
      withNgxsStoragePlugin({
        keys: ['auth', 'favorites'],
      })
    ),
  ],
};
