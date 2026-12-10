import { TestBed } from '@angular/core/testing';
import { provideStore, Store } from '@ngxs/store';
import { AuthState } from './auth.state';
import { Login, Logout } from './auth.actions';

describe('AuthState', () => {
  let store: Store;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideStore([AuthState])],
    });
    store = TestBed.inject(Store);
  });

  it('should have default initial state (unauthenticated)', () => {
    const isAuth = store.selectSnapshot(AuthState.isAuthenticated);
    const user = store.selectSnapshot(AuthState.user);
    const username = store.selectSnapshot(AuthState.username);

    expect(isAuth).toBe(false);
    expect(user).toBeNull();
    expect(username).toBe('');
  });

  it('should handle Login action and update selectors', () => {
    store.dispatch(
      new Login({
        id: 42,
        email: 'auguste.delaye@ecowatch.fr',
        nom: 'Delaye',
        role: 'Analyste Environnemental',
      })
    );

    const isAuth = store.selectSnapshot(AuthState.isAuthenticated);
    const user = store.selectSnapshot(AuthState.user);
    const username = store.selectSnapshot(AuthState.username);

    expect(isAuth).toBe(true);
    expect(user).toBeTruthy();
    expect(user?.id).toBe(42);
    expect(user?.email).toBe('auguste.delaye@ecowatch.fr');
    expect(username).toBe('Delaye');
  });

  it('should handle Logout action and reset state to initial', () => {
    store.dispatch(
      new Login({
        email: 'test@example.com',
        nom: 'Dupont',
      })
    );
    expect(store.selectSnapshot(AuthState.isAuthenticated)).toBe(true);

    store.dispatch(new Logout());

    expect(store.selectSnapshot(AuthState.isAuthenticated)).toBe(false);
    expect(store.selectSnapshot(AuthState.user)).toBeNull();
    expect(store.selectSnapshot(AuthState.username)).toBe('');
  });
});
