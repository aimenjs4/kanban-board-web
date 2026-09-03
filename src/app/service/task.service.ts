import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import {Observable} from 'rxjs';
import {Task} from '../dataaccess/task';
import {environment} from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private http = inject(HttpClient);

  public static readonly backendUrl = 'tasks';

  /**
   * Ohne `columnId` liefert das Backend alle Aufgaben in Datenbankreihenfolge,
   * mit `columnId` die Aufgaben einer Spalte nach `position` sortiert.
   */
  public getList(columnId?: number): Observable<Task[]> {
    const params = columnId === undefined ? new HttpParams() : new HttpParams().set('columnId', columnId);
    return this.http.get<Task[]>(environment.backendBaseUrl + TaskService.backendUrl, {params});
  }

  public getOne(id: number): Observable<Task> {
    return this.http.get<Task>(environment.backendBaseUrl + TaskService.backendUrl + `/${id}`);
  }

  /**
   * Das Backend uebernimmt beim Update nur Titel, Beschreibung und Position.
   * Spalte und zugewiesene Person bleiben unveraendert.
   */
  public update(task: Task): Observable<Task> {
    return this.http.put<Task>(environment.backendBaseUrl + TaskService.backendUrl + `/${task.id}`, task);
  }

  public save(task: Task, columnId: number, assigneeId?: number): Observable<Task> {
    let params = new HttpParams().set('columnId', columnId);
    if (assigneeId !== undefined && assigneeId !== null) {
      params = params.set('assigneeId', assigneeId);
    }
    const payload: Partial<Task> = {...task};
    delete payload.id;
    return this.http.post<Task>(environment.backendBaseUrl + TaskService.backendUrl, payload, {params});
  }

  public delete(id: number): Observable<HttpResponse<string>> {
    return this.http.delete<string>(environment.backendBaseUrl + TaskService.backendUrl + `/${id}`, {observe: 'response'});
  }
}
