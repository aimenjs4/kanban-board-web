import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { expect, vi } from 'vitest';

import { BoardListComponent } from './board-list.component';
import {
  provideHttpClient,
  withInterceptorsFromDi,
} from '@angular/common/http';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { authConfig } from '../../app.config';
import { AuthConfig, OAuthModule } from 'angular-oauth2-oidc';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { provideRouter, Router } from '@angular/router';
import { routes } from '../../app.routes';
import { Board } from '../../dataaccess/board';
import { BoardService } from '../../service/board.service';
import { environment } from '../../../environments/environment';

describe('BoardListComponent', () => {
  let component: BoardListComponent;
  let fixture: ComponentFixture<BoardListComponent>;
  let httpMock: HttpTestingController;
  let router: Router;

  const url = environment.backendBaseUrl + BoardService.backendUrl;

  const fakeBoards: Board[] = [
    {
      id: 1,
      title: 'Sprint 12',
      description: 'Modul 294',
      owner: {id: 1, username: 'adminuser', email: 'adminuser@example.com', keycloakId: ''},
    },
    {
      id: 2,
      title: 'Privat',
      description: 'Umzug',
      owner: {id: 1, username: 'adminuser', email: 'adminuser@example.com', keycloakId: ''},
    },
  ];

  // Der Bestaetigungsdialog wird ersetzt, damit die Loeschlogik ohne
  // Benutzerinteraktion getestet werden kann.
  const dialogStub = {
    open: () => ({afterClosed: () => of(true)}),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        MatDialogModule,
        // Ohne resourceServer-Konfiguration: der OAuth-Interceptor wuerde jede
        // Anfrage zurueckhalten, solange kein gueltiger Access-Token vorliegt.
        OAuthModule.forRoot(),
        MatSnackBarModule,
        BoardListComponent,
      ],
      providers: [
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
        provideRouter(routes),
        { provide: AuthConfig, useValue: authConfig },
        { provide: MatDialog, useValue: dialogStub },
        provideTranslateService({
          fallbackLang: 'de_CH',
          lang: 'de_CH'
        }),
      ],
      teardown: { destroyAfterEach: true },
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);

    fixture = TestBed.createComponent(BoardListComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load the boards into the table on init', () => {
    fixture.detectChanges();

    const req = httpMock.expectOne(url);
    expect(req.request.method).toBe('GET');
    req.flush(fakeBoards);

    expect(component.boardDataSource.data).toHaveLength(2);
    expect(component.boardDataSource.data[0].title).toBe('Sprint 12');
  });

  it('should attach the paginator after the view is initialised', () => {
    fixture.detectChanges();
    httpMock.expectOne(url).flush(fakeBoards);

    expect(component.boardDataSource.paginator).toBeTruthy();
  });

  it('should navigate to the detail page when editing a board', async () => {
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    await component.edit(fakeBoards[0]);

    expect(navigate).toHaveBeenCalledWith(['board', 1]);
  });

  it('should navigate to the empty detail page when adding a board', async () => {
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    await component.add();

    expect(navigate).toHaveBeenCalledWith(['board']);
  });

  it('should delete a board after confirmation and reload the list', () => {
    fixture.detectChanges();
    httpMock.expectOne(url).flush(fakeBoards);

    component.delete(fakeBoards[0]);

    const deleteRequest = httpMock.expectOne(`${url}/1`);
    expect(deleteRequest.request.method).toBe('DELETE');
    deleteRequest.flush(null, {status: 204, statusText: 'No Content'});

    // Nach erfolgreichem Loeschen wird die Liste neu geladen.
    const reload = httpMock.expectOne(url);
    expect(reload.request.method).toBe('GET');
    reload.flush([fakeBoards[1]]);

    expect(component.boardDataSource.data).toHaveLength(1);
  });

  it('should reload the data on demand', () => {
    component.reloadData();

    const req = httpMock.expectOne(url);
    expect(req.request.method).toBe('GET');
    req.flush(fakeBoards);

    expect(component.boardDataSource.data).toHaveLength(2);
  });
});
