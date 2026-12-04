import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideStore, Store } from '@ngxs/store';
import { PollutionCrudComponent } from './pollution-crud';
import { mockApiInterceptor } from '../../interceptors/mock-api.interceptor';
import { PollutionService } from '../../services/pollution.service';
import { FavoritesState } from '../../core/states/favorites/favorites.state';
import { ClearFavorites } from '../../core/states/favorites/favorites.actions';
import { Pollution } from '../../models/pollution.model';

describe('PollutionCrudComponent', () => {
  let store: Store;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PollutionCrudComponent],
      providers: [
        PollutionService,
        provideStore([FavoritesState]),
        provideHttpClient(withInterceptors([mockApiInterceptor])),
      ],
    }).compileComponents();

    store = TestBed.inject(Store);
    store.dispatch(new ClearFavorites());
  });

  it('should create the component', () => {
    const fixture = TestBed.createComponent(PollutionCrudComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should start in list view mode', () => {
    const fixture = TestBed.createComponent(PollutionCrudComponent);
    const component = fixture.componentInstance;
    expect(component.viewMode()).toBe('list');
  });

  it('should switch to create form view mode on openCreateForm()', () => {
    const fixture = TestBed.createComponent(PollutionCrudComponent);
    const component = fixture.componentInstance;
    component.openCreateForm();
    expect(component.viewMode()).toBe('create');
    expect(component.editingPollution()).toBeNull();
  });

  it('should switch back to list on onFormCancel()', () => {
    const fixture = TestBed.createComponent(PollutionCrudComponent);
    const component = fixture.componentInstance;
    component.openCreateForm();
    component.onFormCancel();
    expect(component.viewMode()).toBe('list');
  });

  it('should toggle a pollution in FavoritesState via toggleFavorite()', () => {
    const fixture = TestBed.createComponent(PollutionCrudComponent);
    const component = fixture.componentInstance;
    const sample: Pollution = {
      id: 'pol_test',
      titre: 'Test Favori',
      type: 'Air',
      description: 'Description',
      dateObservation: '2026-04-01',
      lieu: 'Paris',
      latitude: 48.85,
      longitude: 2.35,
    };

    expect(component.isFavorite('pol_test')).toBe(false);
    component.toggleFavorite(sample);
    expect(component.isFavorite('pol_test')).toBe(true);
    expect(store.selectSnapshot(FavoritesState.countFavorites)).toBe(1);

    component.toggleFavorite(sample);
    expect(component.isFavorite('pol_test')).toBe(false);
    expect(store.selectSnapshot(FavoritesState.countFavorites)).toBe(0);
  });
});
