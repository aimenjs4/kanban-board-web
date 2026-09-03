import {User} from './user';

export class Task {
  public id!: number;
  public title = '';
  public description = '';
  public position = 1;
  public createdAt = '';
  public assignee = new User();
}
