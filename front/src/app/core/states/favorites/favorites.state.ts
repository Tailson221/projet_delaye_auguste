import { Injectable } from '@angular/core';
import { Action, createSelector, Selector, State, StateContext } from '@ngxs/store';
import { Pollution } from '../../../models/pollution.model';
import {
  AddFavorite,
  ClearFavorites,
  RemoveFavorite,
  ToggleFavorite,
} from './favorites.actions';

/**
 * Modèle d'état du Store NGXS pour les favoris
 */
export interface FavoritesStateModel {
  items: Pollution[];
}

/**
 * State NGXS gérant les pollutions épinglées en favoris.
 * Toutes les opérations respectent strictement l'immutabilité (spread, filter).
 * Persisté automatiquement dans le localStorage via @ngxs/storage-plugin.
 */
@State<FavoritesStateModel>({
  name: 'favorites',
  defaults: {
    items: [],
  },
})
@Injectable()
export class FavoritesState {
  // ========================================================
  // SÉLECTEURS MÉMORISÉS (@Selector)
  // ========================================================

  /**
   * Retourne la liste complète des pollutions enregistrées en favoris
   */
  @Selector()
  static favorites(state: FavoritesStateModel): Pollution[] {
    return state.items;
  }

  /**
   * Retourne le nombre total de favoris (alimente le badge du Header)
   */
  @Selector()
  static countFavorites(state: FavoritesStateModel): number {
    return state.items.length;
  }

  /**
   * Retourne la liste des identifiants en favoris pour vérifications rapides
   */
  @Selector()
  static favoriteIds(state: FavoritesStateModel): string[] {
    return state.items
      .map((item) => (item.id !== undefined && item.id !== null ? String(item.id) : ''))
      .filter((id) => id.length > 0);
  }

  /**
   * Sélecteur dynamique paramétré vérifiant si un ID précis est en favori
   */
  static isFavorite(pollutionId: number | string) {
    return createSelector([FavoritesState], (state: FavoritesStateModel): boolean =>
      state.items.some((item) => String(item.id) === String(pollutionId))
    );
  }

  // ========================================================
  // REDUCERS / GESTIONNAIRES D'ACTIONS (@Action)
  // ========================================================

  /**
   * Ajoute une pollution aux favoris en évitant les doublons d'ID
   */
  @Action(AddFavorite)
  addFavorite(ctx: StateContext<FavoritesStateModel>, action: AddFavorite): void {
    const state = ctx.getState();
    const targetId = action.pollution.id;

    if (targetId === undefined || targetId === null) {
      return;
    }

    const alreadyExists = state.items.some((item) => String(item.id) === String(targetId));
    if (alreadyExists) {
      return;
    }

    ctx.patchState({
      items: [...state.items, { ...action.pollution }],
    });
  }

  /**
   * Retire la pollution correspondant à l'ID fourni
   */
  @Action(RemoveFavorite)
  removeFavorite(ctx: StateContext<FavoritesStateModel>, action: RemoveFavorite): void {
    const state = ctx.getState();
    const filtered = state.items.filter(
      (item) => String(item.id) !== String(action.pollutionId)
    );

    ctx.patchState({
      items: filtered,
    });
  }

  /**
   * Vide intégralement la liste des favoris (Purge globale)
   */
  @Action(ClearFavorites)
  clearFavorites(ctx: StateContext<FavoritesStateModel>): void {
    ctx.setState({
      items: [],
    });
  }

  /**
   * Bascule l'état d'une pollution : la retire si déjà présente, sinon l'ajoute
   */
  @Action(ToggleFavorite)
  toggleFavorite(ctx: StateContext<FavoritesStateModel>, action: ToggleFavorite): void {
    const state = ctx.getState();
    const targetId = action.pollution.id;

    if (targetId === undefined || targetId === null) {
      return;
    }

    const exists = state.items.some((item) => String(item.id) === String(targetId));

    if (exists) {
      ctx.patchState({
        items: state.items.filter((item) => String(item.id) !== String(targetId)),
      });
    } else {
      ctx.patchState({
        items: [...state.items, { ...action.pollution }],
      });
    }
  }
}
