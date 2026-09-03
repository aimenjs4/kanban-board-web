import { Injectable, inject } from '@angular/core';
import {JwtHelperService} from '@auth0/angular-jwt';
import {AuthConfig, OAuthErrorEvent, OAuthService} from 'angular-oauth2-oidc';
import {BehaviorSubject, Observable, of} from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AppAuthService {
  private oauthService = inject(OAuthService);
  private authConfig = inject(AuthConfig);

  private jwtHelper: JwtHelperService = new JwtHelperService();
  private usernameSubject: BehaviorSubject<string> = new BehaviorSubject('');
  public readonly usernameObservable: Observable<string> = this.usernameSubject.asObservable();
  private useraliasSubject: BehaviorSubject<string> = new BehaviorSubject('');
  public readonly useraliasObservable: Observable<string> = this.useraliasSubject.asObservable();
  private accessTokenSubject: BehaviorSubject<string> = new BehaviorSubject('');
  public readonly accessTokenObservable: Observable<string> = this.accessTokenSubject.asObservable();

  constructor() {
    this.handleEvents(null);
  }

  private _decodedAccessToken: any;

  get decodedAccessToken() {
    return this._decodedAccessToken;
  }

  private _accessToken = '';

  get accessToken() {
    return this._accessToken;
  }

  async initAuth(): Promise<any> {
    return new Promise<void>(resolve => {
      this.oauthService.configure(this.authConfig);
      this.oauthService.events
        .subscribe(e => this.handleEvents(e));
      this.oauthService.loadDiscoveryDocumentAndTryLogin()
        .finally(() => {
          this.oauthService.setupAutomaticSilentRefresh();
          resolve();
        });
    });
  }

  /**
   * Liest die Rollen aus dem Realm-Claim des Access-Tokens.
   *
   * Das Backend autorisiert in SecurityConfig ueber `realm_access.roles`
   * (`ROLE_` + Rollenname in Grossbuchstaben). Frontend und Backend muessen
   * denselben Claim auswerten, sonst weichen Menuefuehrung und tatsaechliche
   * Berechtigung voneinander ab.
   *
   * Die Methode emittiert bewusst synchron: appCanActivate liest das Ergebnis
   * unmittelbar nach dem subscribe.
   */
  public getRoles(): Observable<Array<string>> {
    if (this._decodedAccessToken) {
      return new Observable<Array<string>>(observer => {
        const roles = this._decodedAccessToken?.realm_access?.roles;
        if (Array.isArray(roles)) {
          observer.next(roles.map((r: string) => r.replace('ROLE_', '').toUpperCase()));
        } else if (roles) {
          observer.next([roles.replace('ROLE_', '').toUpperCase()]);
        } else {
          observer.next([]);
        }
        observer.complete();
      });
    }
    return of([]);
  }

  public getIdentityClaims(): Record<string, any> {
    return this.oauthService.getIdentityClaims();
  }

  public logout() {
    this.oauthService.logOut();
    this.useraliasSubject.next('');
    this.usernameSubject.next('');
  }

  public login() {
    this.oauthService.initLoginFlow();
  }

  private handleEvents(event: any) {
    if (event instanceof OAuthErrorEvent) {
      console.error(event);
    } else {
      this._accessToken = this.oauthService.getAccessToken();
      this.accessTokenSubject.next(this._accessToken);
      this._decodedAccessToken = this.jwtHelper.decodeToken(this._accessToken);

      if (this._decodedAccessToken?.family_name && this._decodedAccessToken?.given_name) {
        const username = this._decodedAccessToken?.given_name + ' ' + this._decodedAccessToken?.family_name;
        this.usernameSubject.next(username);
      }

      const claims = this.getIdentityClaims();
      if (claims !== null) {
        if (claims['preferred_username'] !== '') {
          this.useraliasSubject.next(claims['preferred_username']);
        }
      }
    }
  }
}
