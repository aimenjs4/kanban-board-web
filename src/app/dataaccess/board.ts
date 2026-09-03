import {User} from './user';

export class Board {
  public id!: number;
  public title = '';
  public description = '';
  public owner = new User();
}
