import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import {Observable} from 'rxjs';
import {BoardColumn} from '../dataaccess/boardColumn';
import {environment} from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class BoardColumnService {
  private http = inject(HttpClient);

  public static readonly backendUrl = 'columns';

  /**
   * Ohne `boardId` liefert das Backend alle Spalten in Datenbankreihenfolge,
   * mit `boardId` die Spalten eines Boards nach `position` sortiert.
   */
  public getList(boardId?: number): Observable<BoardColumn[]> {
    const params = boardId === undefined ? new HttpParams() : new HttpParams().set('boardId', boardId);
    return this.http.get<BoardColumn[]>(environment.backendBaseUrl + BoardColumnService.backendUrl, {params});
  }

  public getOne(id: number): Observable<BoardColumn> {
    return this.http.get<BoardColumn>(environment.backendBaseUrl + BoardColumnService.backendUrl + `/${id}`);
  }

  public update(column: BoardColumn): Observable<BoardColumn> {
    return this.http.put<BoardColumn>(environment.backendBaseUrl + BoardColumnService.backendUrl + `/${column.id}`, column);
  }

  public save(column: BoardColumn, boardId: number): Observable<BoardColumn> {
    const params = new HttpParams().set('boardId', boardId);
    const payload: Partial<BoardColumn> = {...column};
    delete payload.id;
    return this.http.post<BoardColumn>(environment.backendBaseUrl + BoardColumnService.backendUrl, payload, {params});
  }

  public delete(id: number): Observable<HttpResponse<string>> {
    return this.http.delete<string>(environment.backendBaseUrl + BoardColumnService.backendUrl + `/${id}`, {observe: 'response'});
  }
}
