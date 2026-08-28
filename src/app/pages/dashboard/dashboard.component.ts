import { Component, OnInit, inject, signal } from '@angular/core';
import {AppAuthService} from '../../service/app.auth.service';

import { AppLoginComponent } from '../../components/app-login/app-login.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
    selector: 'app-dashboard',
    templateUrl: './dashboard.component.html',
    styleUrls: ['./dashboard.component.scss'],
    imports: [AppLoginComponent, TranslateModule]
})
export class DashboardComponent implements OnInit {
  private authService = inject(AppAuthService);

  useralias = signal('');
  username = signal('');

  ngOnInit(): void {
    this.authService.usernameObservable.subscribe(name => {
      this.username.set(name);
    });
    this.authService.useraliasObservable.subscribe(alias => {
      this.useralias.set(alias);
    });
  }
}
