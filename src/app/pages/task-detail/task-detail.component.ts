import { Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {forkJoin, of} from 'rxjs';
import {catchError} from 'rxjs/operators';
import {HeaderService} from '../../service/header.service';
import {MatSnackBar} from '@angular/material/snack-bar';
import { TranslateModule } from '@ngx-translate/core';
import {Task} from '../../dataaccess/task';
import {User} from '../../dataaccess/user';
import {BoardColumn} from '../../dataaccess/boardColumn';
import {TaskService} from '../../service/task.service';
import {UserService} from '../../service/user.service';
import {BoardColumnService} from '../../service/board-column.service';
import {BaseComponent} from '../../components/base/base.component';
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
export class TaskDetailComponent extends BaseComponent implements OnInit {
  private router = inject(Router);
  private headerService = inject(HeaderService);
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

  // Entity Task: title @NotBlank @Size(max = 200), description @Size(max = 2000),
  // position @NotNull.
  public objForm = new FormGroup({
    title: new FormControl('', [Validators.required, Validators.maxLength(200)]),
    description: new FormControl('', [Validators.maxLength(2000)]),
    position: new FormControl<number | null>(1, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]),
    columnId: new FormControl<number | null>(null, [Validators.required]),
    assigneeId: new FormControl<number | null>(null),
  });

  ngOnInit(): void {
    // Spalten fuer die Auswahl und Benutzer fuer die Zuweisung parallel laden.
    // GET /api/users ist nur fuer ADMIN erlaubt, fuer USER faengt catchError
    // den 403 ab und die Zuweisung bleibt leer (das Feld ist dort ausgeblendet).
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
      this.headerService.setPage('nav.task_edit');
      this.taskService.getOne(id).subscribe(obj => {
        this.task = obj;
        this.objForm.patchValue({
          title: obj.title,
          description: obj.description,
          position: obj.position,
          assigneeId: obj.assignee ? obj.assignee.id : null
        });
        // Spalte und Zuweisung werden vom Backend beim Update nicht veraendert,
        // deshalb sind die beiden Felder im Bearbeiten-Modus gesperrt.
        this.objForm.controls.columnId.disable();
        this.objForm.controls.assigneeId.disable();
      });
    } else {
      this.headerService.setPage('nav.task_new');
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
          this.snackBar.open(this.messageSaved, this.messageClose, {duration: 5000});
          this.back();
        },
        error: () => {
          this.snackBar.open(this.messageError, this.messageClose, {duration: 5000, politeness: 'assertive'});
        }
      });
    } else {
      this.taskService.save(this.task, formData.columnId as number, formData.assigneeId ?? undefined).subscribe({
        next: () => {
          this.snackBar.open(this.messageNewSaved, this.messageClose, {duration: 5000});
          this.back();
        },
        error: () => {
          this.snackBar.open(this.messageNewError, this.messageClose, {duration: 5000, politeness: 'assertive'});
        }
      });
    }
  }
}
