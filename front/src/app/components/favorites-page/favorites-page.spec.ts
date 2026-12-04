import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideStore, Store } from '@ngxs/store';
import { FavoritesPageComponent } from './favorites-page';
import { FavoritesState } from '../../core/states/favorites/favorites.state';
import { AddFavorite, ClearFavorites } from '../../core/states/favorites/favorites.actions';
import { Pollution } from '../../models/pollution.model';

describe('FavoritesPageComponent', () => {
  let component: FavoritesPageComponent;
  let fixture: ComponentFixture<FavoritesPageComponent>;
  let store: Store;

  const mockPollution: Pollution = {
    id: 'pol_fav_1',
    titre: 'Déchets plastiques Biarritz',
    type: 'Plastique',
    description: 'Bouteilles sur le sable.',
    dateObservation: '2026-04-01',
    lieu: 'Biarritz',
    latitude: 43.4832,
    longitude: -1.5586,
    valeur: 45,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FavoritesPageComponent],
      providers: [provideRouter([]), provideStore([FavoritesState])],
    }).compileComponents();

    store = TestBed.inject(Store);
    store.dispatch(new ClearFavorites());

    fixture = TestBed.createComponent(FavoritesPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component and display empty state when no favorites exist', () => {
    expect(component).toBeTruthy();
    expect(component.countFavorites()).toBe(0);
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Aucun favori enregistré');
  });

  it('should display favorites cards when store contains items', () => {
    store.dispatch(new AddFavorite(mockPollution));
    fixture.detectChanges();

    expect(component.countFavorites()).toBe(1);
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Déchets plastiques Biarritz');
  });

  it('should remove a single favorite when removeFavorite is called', () => {
    store.dispatch(new AddFavorite(mockPollution));
    fixture.detectChanges();

    component.removeFavorite(mockPollution);
    fixture.detectChanges();

    expect(component.countFavorites()).toBe(0);
  });

  it('should clear all favorites on confirmClearAll()', () => {
    store.dispatch(new AddFavorite(mockPollution));
    fixture.detectChanges();
    expect(component.countFavorites()).toBe(1);

    component.askClearAll();
    expect(component.confirmClearOpen()).toBe(true);

    component.confirmClearAll();
    fixture.detectChanges();

    expect(component.countFavorites()).toBe(0);
    expect(component.confirmClearOpen()).toBe(false);
  });
});
