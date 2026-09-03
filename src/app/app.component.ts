import { Component, inject, OnInit, signal } from '@angular/core';
import {AppAuthService} from './service/app.auth.service';
import {OAuthService} from 'angular-oauth2-oidc';
import { TranslateService, TranslateModule } from '@ngx-translate/core';
import { DateAdapter } from '@angular/material/core';
import { MatIconButton, MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { AppHeaderComponent } from './components/app-header/app-header.component';
import { MatDrawerContainer, MatDrawer } from '@angular/material/sidenav';
import { RouterLink, RouterOutlet } from '@angular/router';
import { IsInRoleDirective } from './dir/is.in.role.dir';
import { AppRoles } from '../app.roles';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    imports: [MatIconButton, MatIcon, AppHeaderComponent, MatDrawerContainer, MatDrawer, MatButton, RouterLink, RouterOutlet, IsInRoleDirective, TranslateModule]
})
export class AppComponent implements OnInit {
  private authService = inject(AppAuthService);
  private dateAdapter = inject<DateAdapter<any>>(DateAdapter);
  oauthService = inject(OAuthService);
  translate = inject(TranslateService);
  useralias = signal('');
  roles = AppRoles;

  public constructor() {
    this.translate.addLangs(['de_CH']);
    this.translate.use('de_CH');
    this.dateAdapter.setLocale('de-CH');
  }

  ngOnInit(): void {
    this.authService.useraliasObservable.subscribe(alias => {
      this.useralias.set(alias);
    });
  }

  logout() {
    this.authService.logout();
  }
}
