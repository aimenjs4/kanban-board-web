import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import {Observable} from 'rxjs';
import {Board} from '../dataaccess/board';
import {environment} from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class BoardService {
  private http = inject(HttpClient);

  public static readonly backendUrl = 'boards';

  public getList(): Observable<Board[]> {
    return this.http.get<Board[]>(environment.backendBaseUrl + BoardService.backendUrl);
  }

  public getOne(id: number): Observable<Board> {
    return this.http.get<Board>(environment.backendBaseUrl + BoardService.backendUrl + `/${id}`);
  }

  public update(board: Board): Observable<Board> {
    return this.http.put<Board>(environment.backendBaseUrl + BoardService.backendUrl + `/${board.id}`, board);
  }

  /**
   * Der Besitzer wird vom Backend ueber den Query-Parameter `ownerId` gesetzt.
   * Die `id` darf im Body nicht mitgeschickt werden: eine vorhandene id macht
   * aus dem POST ein Update und ueberschreibt den bestehenden Datensatz.
   */
  public save(board: Board, ownerId: number): Observable<Board> {
    const params = new HttpParams().set('ownerId', ownerId);
    const payload: Partial<Board> = {...board};
    delete payload.id;
    return this.http.post<Board>(environment.backendBaseUrl + BoardService.backendUrl, payload, {params});
  }

  public delete(id: number): Observable<HttpResponse<string>> {
    return this.http.delete<string>(environment.backendBaseUrl + BoardService.backendUrl + `/${id}`, {observe: 'response'});
  }
}
