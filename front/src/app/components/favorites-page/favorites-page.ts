import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Store } from '@ngxs/store';
import { Pollution, PollutionType } from '../../models/pollution.model';
import { FavoritesState } from '../../core/states/favorites/favorites.state';
import { ClearFavorites, RemoveFavorite } from '../../core/states/favorites/favorites.actions';
import { PollutionLevelPipe } from '../../pipes/pollution-level.pipe';
import { HighlightPollutionDirective } from '../../directives/highlight-pollution.directive';

@Component({
  selector: 'app-favorites-page',
  imports: [
    DatePipe,
    FormsModule,
    RouterLink,
    PollutionLevelPipe,
    HighlightPollutionDirective,
  ],
  templateUrl: './favorites-page.html',
  styleUrl: './favorites-page.css',
})
export class FavoritesPageComponent {
  private readonly store = inject(Store);

  // Sélecteurs réactifs NGXS via Signals
  readonly favorites = this.store.selectSignal(FavoritesState.favorites);
  readonly countFavorites = this.store.selectSignal(FavoritesState.countFavorites);

  // Filtrage local sur la page des favoris
  readonly searchTerm = signal<string>('');
  readonly selectedType = signal<string>('all');

  // Confirmation de purge globale & notification toast
  readonly confirmClearOpen = signal<boolean>(false);
  readonly toastMessage = signal<{ type: 'success' | 'info'; text: string } | null>(null);

  readonly pollutionTypes: ('all' | PollutionType)[] = [
    'all',
    'Plastique',
    'Chimique',
    'Dépôt sauvage',
    'Eau',
    'Air',
    'Autre',
  ];

  readonly filteredFavorites = computed(() => {
    const list = this.favorites();
    const term = this.searchTerm().trim().toLowerCase();
    const type = this.selectedType();

    return list.filter((p) => {
      const matchType = type === 'all' || p.type === type;
      const matchSearch =
        !term ||
        p.titre.toLowerCase().includes(term) ||
        p.lieu.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term);
      return matchType && matchSearch;
    });
  });

  removeFavorite(pollution: Pollution): void {
    if (pollution.id === undefined || pollution.id === null) {
      return;
    }
    this.store.dispatch(new RemoveFavorite(pollution.id));
    this.showToast('info', `« ${pollution.titre} » retirée de vos favoris.`);
  }

  askClearAll(): void {
    this.confirmClearOpen.set(true);
  }

  cancelClearAll(): void {
    this.confirmClearOpen.set(false);
  }

  confirmClearAll(): void {
    this.store.dispatch(new ClearFavorites());
    this.confirmClearOpen.set(false);
    this.searchTerm.set('');
    this.selectedType.set('all');
    this.showToast('success', 'Tous vos favoris ont été vidés avec succès.');
  }

  resetLocalFilters(): void {
    this.searchTerm.set('');
    this.selectedType.set('all');
  }

  getBadgeClass(type: string): string {
    switch (type) {
      case 'Plastique':
        return 'badge-plastique';
      case 'Chimique':
        return 'badge-chimique';
      case 'Dépôt sauvage':
        return 'badge-depot';
      case 'Eau':
        return 'badge-eau';
      case 'Air':
        return 'badge-air';
      default:
        return 'badge-autre';
    }
  }

  getGoogleMapsUrl(lat: number, lng: number): string {
    return `https://www.google.com/maps?q=${lat},${lng}`;
  }

  private showToast(type: 'success' | 'info', text: string): void {
    this.toastMessage.set({ type, text });
    setTimeout(() => {
      this.toastMessage.set(null);
    }, 3500);
  }
}
