import { Pollution } from '../../../models/pollution.model';

/**
 * Actions NGXS pour la gestion des favoris de pollutions.
 * Chaque action possède un type explicite préfixé par [Favorites].
 */

export class AddFavorite {
  static readonly type = '[Favorites] Add';
  constructor(public pollution: Pollution) {}
}

export class RemoveFavorite {
  static readonly type = '[Favorites] Remove';
  constructor(public pollutionId: number | string) {}
}

export class ClearFavorites {
  static readonly type = '[Favorites] Clear';
}

export class ToggleFavorite {
  static readonly type = '[Favorites] Toggle';
  constructor(public pollution: Pollution) {}
}
