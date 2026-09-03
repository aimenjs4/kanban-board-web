import {Routes} from '@angular/router';
import {appCanActivate} from './guard/app.auth.guard';
import {DashboardComponent} from './pages/dashboard/dashboard.component';
import {NoAccessComponent} from './pages/no-access/no-access.component';
import {BoardListComponent} from './pages/board-list/board-list.component';
import {ColumnListComponent} from './pages/column-list/column-list.component';
import {TaskListComponent} from './pages/task-list/task-list.component';
import {UserListComponent} from './pages/user-list/user-list.component';
import {AppRoles} from '../app.roles';

export const routes: Routes = [
  {path: '', component: DashboardComponent},
  {path: 'dashboard', component: DashboardComponent},

  {path: 'boards', component: BoardListComponent, canActivate: [appCanActivate], data: {roles: [AppRoles.Read, AppRoles.Admin]}},
  {
    path: 'board', canActivate: [appCanActivate], pathMatch: 'full', data: {roles: [AppRoles.Admin]},
    loadComponent: () => import('./pages/board-detail/board-detail.component').then(c => c.BoardDetailComponent)
  },
  {
    path: 'board/:id', canActivate: [appCanActivate], pathMatch: 'full', data: {roles: [AppRoles.Admin]},
    loadComponent: () => import('./pages/board-detail/board-detail.component').then(c => c.BoardDetailComponent)
  },

  {path: 'columns', component: ColumnListComponent, canActivate: [appCanActivate], data: {roles: [AppRoles.Read, AppRoles.Admin]}},
  {
    path: 'column', canActivate: [appCanActivate], pathMatch: 'full', data: {roles: [AppRoles.Admin]},
    loadComponent: () => import('./pages/column-detail/column-detail.component').then(c => c.ColumnDetailComponent)
  },
  {
    path: 'column/:id', canActivate: [appCanActivate], pathMatch: 'full', data: {roles: [AppRoles.Admin]},
    loadComponent: () => import('./pages/column-detail/column-detail.component').then(c => c.ColumnDetailComponent)
  },

  {path: 'tasks', component: TaskListComponent, canActivate: [appCanActivate], data: {roles: [AppRoles.Read, AppRoles.Admin]}},
  {
    path: 'task', canActivate: [appCanActivate], pathMatch: 'full', data: {roles: [AppRoles.Read, AppRoles.Admin]},
    loadComponent: () => import('./pages/task-detail/task-detail.component').then(c => c.TaskDetailComponent)
  },
  {
    path: 'task/:id', canActivate: [appCanActivate], pathMatch: 'full', data: {roles: [AppRoles.Read, AppRoles.Admin]},
    loadComponent: () => import('./pages/task-detail/task-detail.component').then(c => c.TaskDetailComponent)
  },

  {path: 'users', component: UserListComponent, canActivate: [appCanActivate], data: {roles: [AppRoles.Admin]}},
  {
    path: 'user', canActivate: [appCanActivate], pathMatch: 'full', data: {roles: [AppRoles.Admin]},
    loadComponent: () => import('./pages/user-detail/user-detail.component').then(c => c.UserDetailComponent)
  },
  {
    path: 'user/:id', canActivate: [appCanActivate], pathMatch: 'full', data: {roles: [AppRoles.Admin]},
    loadComponent: () => import('./pages/user-detail/user-detail.component').then(c => c.UserDetailComponent)
  },

  {path: 'noaccess', component: NoAccessComponent},
];
