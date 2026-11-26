import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngxs/store';
import { UserService } from '../../services/user.service';
import { UserRole } from '../../models/user.model';
import { HttpTrafficService } from '../../services/http-traffic.service';
import { AuthState } from '../../store/auth/auth.state';
import { Login, Logout } from '../../store/auth/auth.actions';

function passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirmPassword = group.get('confirmPassword')?.value;
  if (!password || !confirmPassword) {
    return null;
  }
  return password === confirmPassword ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-user-management',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './user-management.html',
  styleUrl: './user-management.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserManagementComponent implements OnInit {
  readonly userService = inject(UserService);
  readonly trafficService = inject(HttpTrafficService);
  private readonly store = inject(Store);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly availableRoles: UserRole[] = [
    'Éco-Citoyen',
    'Sentinelle de Terrain',
    'Analyste Environnemental',
  ];

  // L'onglet actif par défaut est 'login' pour les visiteurs non connectés
  readonly activeTab = signal<'list' | 'create' | 'login'>('login');
  readonly showPassword = signal<boolean>(false);
  readonly formSubmitted = signal<boolean>(false);
  readonly loginSubmitted = signal<boolean>(false);
  readonly authNotice = signal<string | null>(null);

  // Sélecteurs NGXS réactifs (Signal-based via store.selectSignal)
  readonly currentUser = this.store.selectSignal(AuthState.user);
  readonly isAuthenticated = this.store.selectSignal(AuthState.isAuthenticated);
  readonly username = this.store.selectSignal(AuthState.username);

  // Données du service
  readonly users = this.userService.users;
  readonly isLoading = this.userService.isLoading;
  readonly errorMessage = this.userService.error;
  readonly lastMessage = this.userService.lastActionMessage;
  readonly totalUsers = this.userService.totalUsersCount;

  signupForm!: FormGroup;
  loginForm!: FormGroup;

  ngOnInit(): void {
    this.initForms();

    // Analyse des paramètres de requête (redirection par le Guard)
    const params = this.route.snapshot.queryParams;
    if (params['needAuth'] === 'true') {
      this.authNotice.set('🔒 Accès restreint : vous devez être connecté pour accéder au registre des pollutions.');
      this.activeTab.set('login');
    } else if (params['tab'] === 'login' || !this.isAuthenticated()) {
      this.activeTab.set('login');
    } else {
      this.activeTab.set('list');
      this.loadUsers();
    }
  }

  private initForms(): void {
    this.signupForm = this.fb.group(
      {
        login: ['', [Validators.required, Validators.minLength(3)]],
        nom: ['', [Validators.required, Validators.minLength(2)]],
        prenom: ['', [Validators.required, Validators.minLength(2)]],
        email: ['', [Validators.required, Validators.email]],
        role: ['Éco-Citoyen', [Validators.required]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', [Validators.required]],
      },
      { validators: passwordMatchValidator }
    );

    this.loginForm = this.fb.group({
      login: ['', [Validators.required]],
      password: ['', [Validators.required]],
    });
  }

  selectTab(tab: 'list' | 'create' | 'login'): void {
    if (tab === 'list' && !this.isAuthenticated()) {
      this.authNotice.set('🔒 Accès protégé : vous devez vous connecter pour consulter l\'annuaire des utilisateurs.');
      this.activeTab.set('login');
      return;
    }
    this.authNotice.set(null);
    this.activeTab.set(tab);
    if (tab === 'list') {
      this.loadUsers();
    }
  }

  loadUsers(): void {
    if (!this.isAuthenticated()) {
      return;
    }
    this.userService.getUsers().subscribe({
      error: () => {
        // L'erreur est gérée dans le signal error du service
      },
    });
  }

  submitSignup(): void {
    this.formSubmitted.set(true);
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      return;
    }

    const { login, nom, prenom, email, role, password } = this.signupForm.value;

    this.userService
      .createUser({
        login,
        nom,
        prenom,
        email,
        role,
        password,
      })
      .subscribe({
        next: (newUser) => {
          // Dispatch de l'action NGXS Login
          this.store.dispatch(
            new Login({
              id: Number(newUser.id) || 1,
              email: newUser.email,
              nom: newUser.nom,
              role: String(newUser.role),
            })
          );

          this.signupForm.reset({ role: 'Éco-Citoyen' });
          this.formSubmitted.set(false);
          this.authNotice.set(null);

          const returnUrl = this.route.snapshot.queryParams['returnUrl'];
          if (returnUrl) {
            this.router.navigateByUrl(returnUrl);
          } else {
            this.activeTab.set('list');
            this.loadUsers();
          }
        },
      });
  }

  submitLogin(): void {
    this.loginSubmitted.set(true);
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { login, password } = this.loginForm.value;
    this.userService
      .login({
        login,
        password,
      })
      .subscribe({
        next: (res) => {
          // Dispatch de l'action NGXS Login
          this.store.dispatch(
            new Login({
              id: Number(res.id) || 1,
              email: res.email || `${login}@ecowatch.fr`,
              nom: res.nom || login,
              role: String(res.role || 'Éco-Citoyen'),
            })
          );

          this.loginForm.reset();
          this.loginSubmitted.set(false);
          this.authNotice.set(null);

          const returnUrl = this.route.snapshot.queryParams['returnUrl'];
          if (returnUrl) {
            this.router.navigateByUrl(returnUrl);
          } else {
            this.activeTab.set('list');
            this.loadUsers();
          }
        },
      });
  }

  /**
   * Connexion avec profil simulé (Dispatche directement l'action NGXS Login)
   */
  simulatedLogin(profile: { id: number; nom: string; email: string; role: string }): void {
    this.store.dispatch(new Login(profile));
    this.authNotice.set(null);

    const returnUrl = this.route.snapshot.queryParams['returnUrl'];
    if (returnUrl) {
      this.router.navigateByUrl(returnUrl);
    } else {
      this.activeTab.set('list');
      this.loadUsers();
    }
  }

  quickLoginAs(login: string): void {
    this.userService
      .login({
        login,
        password: 'Password123!',
      })
      .subscribe({
        next: (res) => {
          this.store.dispatch(
            new Login({
              id: Number(res.id) || 1,
              email: res.email || `${login}@ecowatch.fr`,
              nom: res.nom || login,
              role: String(res.role || 'Éco-Citoyen'),
            })
          );

          this.authNotice.set(null);
          const returnUrl = this.route.snapshot.queryParams['returnUrl'];
          if (returnUrl) {
            this.router.navigateByUrl(returnUrl);
          } else {
            this.activeTab.set('list');
            this.loadUsers();
          }
        },
      });
  }

  deleteUser(id: number | string): void {
    if (confirm(`Confirmez-vous la suppression de l'utilisateur #${id} ?`)) {
      this.userService.deleteUser(id).subscribe({
        next: () => {
          if (this.currentUser()?.id === Number(id)) {
            this.logout();
          }
        },
      });
    }
  }

  logout(): void {
    // Dispatch de l'action NGXS Logout
    this.store.dispatch(new Logout());
    this.userService.logout();
    this.activeTab.set('login');
  }

  togglePasswordVisibility(): void {
    this.showPassword.update((val) => !val);
  }
}
