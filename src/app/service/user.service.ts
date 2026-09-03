import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import {Observable} from 'rxjs';
import {User} from '../dataaccess/user';
import {environment} from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private http = inject(HttpClient);

  public static readonly backendUrl = 'users';

  /** Nur fuer die Rolle ADMIN erlaubt, fuer USER antwortet das Backend mit 403. */
  public getList(): Observable<User[]> {
    return this.http.get<User[]>(environment.backendBaseUrl + UserService.backendUrl);
  }

  public getOne(id: number): Observable<User> {
    return this.http.get<User>(environment.backendBaseUrl + UserService.backendUrl + `/${id}`);
  }

  public update(user: User): Observable<User> {
    return this.http.put<User>(environment.backendBaseUrl + UserService.backendUrl + `/${user.id}`, user);
  }

  public save(user: User): Observable<User> {
    const payload: Partial<User> = {...user};
    delete payload.id;
    return this.http.post<User>(environment.backendBaseUrl + UserService.backendUrl, payload);
  }

  public delete(id: number): Observable<HttpResponse<string>> {
    return this.http.delete<string>(environment.backendBaseUrl + UserService.backendUrl + `/${id}`, {observe: 'response'});
  }
}
