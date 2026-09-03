import {TestBed} from '@angular/core/testing';
import {AppComponent} from './app.component';
import {AuthConfig, OAuthModule} from 'angular-oauth2-oidc';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import {MatMomentDateModule} from '@angular/material-moment-adapter';
import {provideTranslateService} from '@ngx-translate/core';
import { authConfig } from './app.config';
import { routes } from './app.routes';
import { provideRouter } from '@angular/router';
import { provideHttpClientTesting } from '@angular/common/http/testing';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        OAuthModule.forRoot({ resourceServer: { sendAccessToken: true } }),
        MatMomentDateModule,
        AppComponent],
      providers: [
        { provide: AuthConfig, useValue: authConfig },
        provideRouter(routes),
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
        provideTranslateService({
          fallbackLang: 'de_CH',
          lang: 'de_CH'
        }),
      ],
      teardown: {destroyAfterEach: true}
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });
});
