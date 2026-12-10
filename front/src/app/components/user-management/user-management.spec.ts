import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { provideStore, Store } from '@ngxs/store';
import { UserManagementComponent } from './user-management';
import { UserService } from '../../services/user.service';
import { mockApiInterceptor } from '../../interceptors/mock-api.interceptor';
import { HttpTrafficService } from '../../services/http-traffic.service';
import { AuthState } from '../../store/auth/auth.state';
import { Login, Logout } from '../../store/auth/auth.actions';

describe('UserManagementComponent', () => {
  let component: UserManagementComponent;
  let fixture: ComponentFixture<UserManagementComponent>;
  let userService: UserService;
  let trafficService: HttpTrafficService;
  let store: Store;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserManagementComponent],
      providers: [
        provideRouter([]),
        provideStore([AuthState]),
        UserService,
        HttpTrafficService,
        provideHttpClient(withInterceptors([mockApiInterceptor])),
      ],
    }).compileComponents();

    store = TestBed.inject(Store);
    userService = TestBed.inject(UserService);
    trafficService = TestBed.inject(HttpTrafficService);
    trafficService.setMockMode(true);

    store.dispatch(new Logout());
    userService.logout();

    fixture = TestBed.createComponent(UserManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with login tab active when unauthenticated in Store NGXS', () => {
    expect(component.activeTab()).toBe('login');
  });

  it('should refuse switching to list tab when unauthenticated and set notice', () => {
    component.selectTab('list');
    expect(component.activeTab()).toBe('login');
    expect(component.authNotice()).toContain('Accès protégé');
  });

  it('should allow switching to list tab when authenticated in Store NGXS', () => {
    store.dispatch(
      new Login({
        id: 1,
        nom: 'Delaye',
        email: 'auguste@ecowatch.fr',
        role: 'Éco-Citoyen',
      })
    );

    component.selectTab('list');
    expect(component.activeTab()).toBe('list');
    expect(component.authNotice()).toBeNull();
  });

  it('should have invalid form initially for signup', () => {
    expect(component.signupForm.valid).toBe(false);
  });

  it('should validate password match', () => {
    component.signupForm.patchValue({
      login: 'validuser',
      nom: 'Nom',
      prenom: 'Prenom',
      email: 'test@example.com',
      role: 'Éco-Citoyen',
      password: 'Password123!',
      confirmPassword: 'Password456!',
    });

    expect(component.signupForm.errors?.['passwordMismatch']).toBe(true);

    component.signupForm.patchValue({
      confirmPassword: 'Password123!',
    });

    expect(component.signupForm.errors?.['passwordMismatch']).toBeFalsy();
  });
});
