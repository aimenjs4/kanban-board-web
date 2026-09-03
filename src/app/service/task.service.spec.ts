import { TestBed } from '@angular/core/testing';

import { TaskService } from './task.service';
import { provideHttpClient } from '@angular/common/http';
import { Task } from '../dataaccess/task';
import { expect } from 'vitest';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { environment } from '../../environments/environment';

describe('TaskService', () => {
  let service: TaskService;
  let httpMock: HttpTestingController;

  const url = environment.backendBaseUrl + TaskService.backendUrl;

  const fakeTasks: Task[] = [
    {
      id: 1,
      title: 'Login einbauen',
      description: 'OAuth2 mit Keycloak',
      position: 1,
      createdAt: '2026-09-01T10:00:00',
      assignee: {id: 1, username: 'adminuser', email: 'adminuser@example.com', keycloakId: ''},
    },
    {
      id: 2,
      title: 'Guard testen',
      description: '',
      position: 2,
      createdAt: '2026-09-01T11:00:00',
      assignee: {id: 1, username: 'adminuser', email: 'adminuser@example.com', keycloakId: ''},
    },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
      teardown: { destroyAfterEach: true },
    });
    service = TestBed.inject(TaskService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return a list of tasks', async () => {
    service.getList().subscribe({
      next: (data) => {
        expect(data).toHaveLength(fakeTasks.length);
      },
    });

    const req = httpMock.expectOne(url);
    expect(req.request.method).toBe('GET');
    req.flush(fakeTasks);
  });

  it('should filter the list by column', async () => {
    service.getList(7).subscribe({
      next: (data) => {
        expect(data).toHaveLength(fakeTasks.length);
      },
    });

    const req = httpMock.expectOne(`${url}?columnId=7`);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('columnId')).toBe('7');
    req.flush(fakeTasks);
  });

  it('should return a single task', async () => {
    service.getOne(1).subscribe({
      next: (task) => {
        expect(task.title).toEqual('Login einbauen');
      },
    });

    const req = httpMock.expectOne(`${url}/1`);
    expect(req.request.method).toBe('GET');
    req.flush(fakeTasks[0]);
  });

  it('should create a new task with column and assignee', async () => {
    const newTask = new Task();
    newTask.title = 'Neue Aufgabe';
    newTask.position = 3;

    service.save(newTask, 7, 1).subscribe({
      next: (task) => {
        expect(task.title).toEqual('Neue Aufgabe');
      },
    });

    const req = httpMock.expectOne(`${url}?columnId=7&assigneeId=1`);
    expect(req.request.method).toBe('POST');
    expect(req.request.params.get('columnId')).toBe('7');
    expect(req.request.params.get('assigneeId')).toBe('1');
    // Eine mitgesendete id wuerde im Backend einen bestehenden Task ueberschreiben.
    expect(req.request.body.id).toBeUndefined();
    req.flush({...fakeTasks[0], title: 'Neue Aufgabe'});
  });

  it('should create a new task without an assignee', async () => {
    const newTask = new Task();
    newTask.title = 'Ohne Zuweisung';
    newTask.position = 4;

    service.save(newTask, 7).subscribe();

    const req = httpMock.expectOne(`${url}?columnId=7`);
    expect(req.request.method).toBe('POST');
    expect(req.request.params.has('assigneeId')).toBe(false);
    req.flush(fakeTasks[0]);
  });

  it('should update a task', async () => {
    const task = fakeTasks[0];
    task.title = 'Login fertigstellen';

    service.update(task).subscribe({
      next: (updated) => {
        expect(updated.title).toEqual('Login fertigstellen');
      },
    });

    const req = httpMock.expectOne(`${url}/${task.id}`);
    expect(req.request.method).toBe('PUT');
    req.flush(task);
  });

  it('should delete an existing task and accept 204 No Content', async () => {
    service.delete(1).subscribe({
      next: (response) => {
        expect(response.status).toBe(204);
      },
    });

    const req = httpMock.expectOne(`${url}/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, {status: 204, statusText: 'No Content'});
  });
});
