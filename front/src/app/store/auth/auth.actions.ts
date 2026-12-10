/**
 * Définition des Actions NGXS pour l'authentification
 * Chaque action possède un identifiant explicite de type [Auth] ActionName.
 */

export class Login {
  static readonly type = '[Auth] Login';
  constructor(
    public payload: {
      email: string;
      nom: string;
      id?: number;
      role?: string;
    }
  ) {}
}

export class Logout {
  static readonly type = '[Auth] Logout';
}
