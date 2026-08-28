import { Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {forkJoin, of} from 'rxjs';
import {catchError} from 'rxjs/operators';
import {MatSnackBar} from '@angular/material/snack-bar';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import {Task} from '../../dataaccess/task';
import {User} from '../../dataaccess/user';
import {BoardColumn} from '../../dataaccess/boardColumn';
import {TaskService} from '../../service/task.service';
import {UserService} from '../../service/user.service';
import {BoardColumnService} from '../../service/board-column.service';
import { IsInRoleDirective } from '../../dir/is.in.role.dir';
import { MatToolbar, MatToolbarRow } from '@angular/material/toolbar';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatFormField, MatLabel, MatHint, MatError } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatSelect } from '@angular/material/select';
import { MatOption } from '@angular/material/core';
import { CdkTextareaAutosize } from '@angular/cdk/text-field';
import { AutofocusDirective } from '../../dir/autofocus-dir';
import { AppRoles } from '../../../app.roles';

@Component({
    selector: 'app-task-detail',
    templateUrl: './task-detail.component.html',
    styleUrls: ['./task-detail.component.scss'],
    imports: [MatToolbar, MatToolbarRow, MatButton, MatIcon, FormsModule, ReactiveFormsModule, MatFormField, MatLabel, MatInput, AutofocusDirective, MatHint, MatError, MatSelect, MatOption, CdkTextareaAutosize, IsInRoleDirective, TranslateModule]
})
export class TaskDetailComponent implements OnInit {
  private translate = inject(TranslateService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private taskService = inject(TaskService);
  private userService = inject(UserService);
  private columnService = inject(BoardColumnService);
  private snackBar = inject(MatSnackBar);

  task = new Task();
  users = signal<User[]>([]);
  boardColumns = signal<BoardColumn[]>([]);
  isNew = signal(true);
  roles = AppRoles;

  public objForm = new FormGroup({
    title: new FormControl('', [Validators.required, Validators.maxLength(200)]),
    description: new FormControl('', [Validators.maxLength(2000)]),
    position: new FormControl<number | null>(1, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]),
    columnId: new FormControl<number | null>(null, [Validators.required]),
    assigneeId: new FormControl<number | null>(null),
  });

  ngOnInit(): void {
    const sources = [
      this.columnService.getList(),
      this.userService.getList().pipe(catchError(() => of([] as User[])))
    ];

    forkJoin(sources).subscribe(([boardColumns, users]) => {
      this.boardColumns.set(boardColumns as BoardColumn[]);
      this.users.set(users as User[]);
    });

    const columnIdParam = this.route.snapshot.queryParamMap.get('columnId');
    if (columnIdParam !== null) {
      this.objForm.controls.columnId.setValue(Number.parseInt(columnIdParam));
    }

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam !== null) {
      const id = Number.parseInt(idParam);
      this.isNew.set(false);
      this.taskService.getOne(id).subscribe(obj => {
        this.task = obj;
        this.objForm.patchValue({
          title: obj.title,
          description: obj.description,
          position: obj.position,
          assigneeId: obj.assignee ? obj.assignee.id : null
        });
        this.objForm.controls.columnId.disable();
        this.objForm.controls.assigneeId.disable();
      });
    }
  }

  async back() {
    await this.router.navigate(['tasks']);
  }

  save() {
    const formData = this.objForm.getRawValue();
    this.task.title = formData.title ?? '';
    this.task.description = formData.description ?? '';
    this.task.position = Number(formData.position);

    if (this.task.id) {
      this.taskService.update(this.task).subscribe({
        next: () => {
          this.snackBar.open(this.translate.instant('messages.save_ok'), this.translate.instant('messages.close'), {duration: 5000});
          this.back();
        },
        error: () => {
          this.snackBar.open(this.translate.instant('messages.save_error'), this.translate.instant('messages.close'), {duration: 5000, politeness: 'assertive'});
        }
      });
    } else {
      this.taskService.save(this.task, formData.columnId as number, formData.assigneeId ?? undefined).subscribe({
        next: () => {
          this.snackBar.open(this.translate.instant('messages.save_new_ok'), this.translate.instant('messages.close'), {duration: 5000});
          this.back();
        },
        error: () => {
          this.snackBar.open(this.translate.instant('messages.save_new_error'), this.translate.instant('messages.close'), {duration: 5000, politeness: 'assertive'});
        }
      });
    }
  }
}
