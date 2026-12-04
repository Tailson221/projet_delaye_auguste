import { TestBed } from '@angular/core/testing';
import { provideStore, Store } from '@ngxs/store';
import { FavoritesState } from './favorites.state';
import {
  AddFavorite,
  ClearFavorites,
  RemoveFavorite,
  ToggleFavorite,
} from './favorites.actions';
import { Pollution } from '../../../models/pollution.model';

describe('FavoritesState', () => {
  let store: Store;

  const samplePollution1: Pollution = {
    id: 'pol_1',
    titre: 'Déchets plastiques sur la plage',
    type: 'Plastique',
    description: 'Accumulation de bouteilles plastiques.',
    dateObservation: '2026-04-01',
    lieu: 'Biarritz',
    latitude: 43.4832,
    longitude: -1.5586,
    valeur: 60,
  };

  const samplePollution2: Pollution = {
    id: 'pol_2',
    titre: 'Déversement chimique',
    type: 'Chimique',
    description: 'Liquide suspect en bord de rivière.',
    dateObservation: '2026-04-02',
    lieu: 'Nancy',
    latitude: 48.6921,
    longitude: 6.1844,
    valeur: 85,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideStore([FavoritesState])],
    });
    store = TestBed.inject(Store);
    store.dispatch(new ClearFavorites());
  });

  it('should initialize with an empty list of favorites', () => {
    expect(store.selectSnapshot(FavoritesState.favorites)).toEqual([]);
    expect(store.selectSnapshot(FavoritesState.countFavorites)).toBe(0);
    expect(store.selectSnapshot(FavoritesState.favoriteIds)).toEqual([]);
  });

  it('should add a pollution to favorites via AddFavorite and prevent duplicates', () => {
    store.dispatch(new AddFavorite(samplePollution1));
    expect(store.selectSnapshot(FavoritesState.countFavorites)).toBe(1);
    expect(store.selectSnapshot(FavoritesState.isFavorite('pol_1'))).toBe(true);

    // Tentative de doublon avec le même ID
    store.dispatch(new AddFavorite(samplePollution1));
    expect(store.selectSnapshot(FavoritesState.countFavorites)).toBe(1);
  });

  it('should remove a pollution via RemoveFavorite immutably', () => {
    store.dispatch([
      new AddFavorite(samplePollution1),
      new AddFavorite(samplePollution2),
    ]);
    const beforeItems = store.selectSnapshot(FavoritesState.favorites);

    store.dispatch(new RemoveFavorite('pol_1'));

    const afterItems = store.selectSnapshot(FavoritesState.favorites);
    expect(afterItems).not.toBe(beforeItems);
    expect(afterItems.length).toBe(1);
    expect(afterItems[0].id).toBe('pol_2');
    expect(store.selectSnapshot(FavoritesState.isFavorite('pol_1'))).toBe(false);
  });

  it('should toggle a pollution on and off via ToggleFavorite', () => {
    // 1er toggle -> ajoute
    store.dispatch(new ToggleFavorite(samplePollution1));
    expect(store.selectSnapshot(FavoritesState.countFavorites)).toBe(1);
    expect(store.selectSnapshot(FavoritesState.isFavorite('pol_1'))).toBe(true);

    // 2e toggle -> retire
    store.dispatch(new ToggleFavorite(samplePollution1));
    expect(store.selectSnapshot(FavoritesState.countFavorites)).toBe(0);
    expect(store.selectSnapshot(FavoritesState.isFavorite('pol_1'))).toBe(false);
  });

  it('should clear all favorites via ClearFavorites', () => {
    store.dispatch([
      new AddFavorite(samplePollution1),
      new AddFavorite(samplePollution2),
    ]);
    expect(store.selectSnapshot(FavoritesState.countFavorites)).toBe(2);

    store.dispatch(new ClearFavorites());
    expect(store.selectSnapshot(FavoritesState.countFavorites)).toBe(0);
    expect(store.selectSnapshot(FavoritesState.favorites)).toEqual([]);
  });
});
