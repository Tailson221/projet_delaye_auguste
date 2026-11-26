import { Injectable } from '@angular/core';
import { Action, Selector, State, StateContext } from '@ngxs/store';
import { AuthStateModel, UserProfile } from './auth.models';
import { Login, Logout } from './auth.actions';

/**
 * État d'authentification NGXS
 * Gère le statut de connexion et le profil de l'utilisateur actif.
 */
@State<AuthStateModel>({
  name: 'auth',
  defaults: {
    user: null,
    isAuthenticated: false,
  },
})
@Injectable()
export class AuthState {
  // ========================================================
  // SÉLECTEURS MÉMORISÉS (@Selector)
  // ========================================================

  @Selector()
  static user(state: AuthStateModel): UserProfile | null {
    return state.user;
  }

  @Selector()
  static isAuthenticated(state: AuthStateModel): boolean {
    return state.isAuthenticated;
  }

  @Selector()
  static username(state: AuthStateModel): string {
    return state.user ? state.user.nom : '';
  }

  // ========================================================
  // ACTIONS / REDUCERS (@Action)
  // ========================================================

  @Action(Login)
  login(ctx: StateContext<AuthStateModel>, action: Login): void {
    const user: UserProfile = {
      id: action.payload.id ?? 1,
      email: action.payload.email,
      nom: action.payload.nom,
      role: action.payload.role ?? 'Éco-Citoyen',
    };

    ctx.patchState({
      user,
      isAuthenticated: true,
    });
  }

  @Action(Logout)
  logout(ctx: StateContext<AuthStateModel>): void {
    ctx.setState({
      user: null,
      isAuthenticated: false,
    });
  }
}
