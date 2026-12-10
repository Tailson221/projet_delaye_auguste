import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Store } from '@ngxs/store';
import { PollutionService } from './services/pollution.service';
import { UserService } from './services/user.service';
import { HttpTrafficService } from './services/http-traffic.service';
import { AuthState } from './store/auth/auth.state';
import { Logout } from './store/auth/auth.actions';
import { FavoritesState } from './core/states/favorites/favorites.state';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  readonly pollutionService = inject(PollutionService);
  readonly userService = inject(UserService);
  readonly trafficService = inject(HttpTrafficService);
  private readonly store = inject(Store);
  private readonly router = inject(Router);

  readonly isMockActive = this.trafficService.isMockActive;

  // Sélecteurs d'authentification et favoris réactifs depuis le Store NGXS
  readonly currentUser = this.store.selectSignal(AuthState.user);
  readonly isAuthenticated = this.store.selectSignal(AuthState.isAuthenticated);
  readonly username = this.store.selectSignal(AuthState.username);
  readonly favoritesCount = this.store.selectSignal(FavoritesState.countFavorites);

  readonly pollutionCount = this.pollutionService.totalCount;
  readonly userCount = this.userService.totalUsersCount;

  toggleApiMode(): void {
    this.trafficService.toggleMockMode();
  }

  logout(): void {
    // Dispatch de l'action NGXS Logout
    this.store.dispatch(new Logout());
    this.userService.logout();
    this.router.navigate(['/users'], { queryParams: { tab: 'login' } });
  }
}
