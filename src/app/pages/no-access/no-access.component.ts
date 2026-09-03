import { Component, inject } from '@angular/core';
import {HeaderService} from '../../service/header.service';
import {OAuthService} from 'angular-oauth2-oidc';
import { MatIcon } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';

import { AppLoginComponent } from '../../components/app-login/app-login.component';

@Component({
    selector: 'app-no-access',
    templateUrl: './no-access.component.html',
    styleUrls: ['./no-access.component.scss'],
    imports: [MatIcon, AppLoginComponent, TranslateModule]
})
export class NoAccessComponent {
  private headerService = inject(HeaderService);
  oauthService = inject(OAuthService);

  constructor() {
    this.headerService.setPage('nav.noaccess');
  }
}
