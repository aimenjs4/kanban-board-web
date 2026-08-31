import { Component, inject } from '@angular/core';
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
  oauthService = inject(OAuthService);

}
