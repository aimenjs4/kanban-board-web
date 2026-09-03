import { AfterViewInit, Component, OnInit, ViewChild, inject, signal } from '@angular/core';
import {HeaderService} from '../../service/header.service';
import { MatTableDataSource, MatTable, MatColumnDef, MatHeaderCellDef, MatHeaderCell, MatCellDef, MatCell, MatHeaderRowDef, MatHeaderRow, MatRowDef, MatRow } from '@angular/material/table';
import {MatPaginator} from '@angular/material/paginator';
import {MatDialog} from '@angular/material/dialog';
import {Router} from '@angular/router';
import {MatSnackBar} from '@angular/material/snack-bar';
import { TranslateModule } from '@ngx-translate/core';
import { DatePipe } from '@angular/common';
import {ConfirmDialogComponent} from '../../components/confirm-dialog/confirm-dialog.component';
import {Task} from '../../dataaccess/task';
import {BoardColumn} from '../../dataaccess/boardColumn';
import {TaskService} from '../../service/task.service';
import {BoardColumnService} from '../../service/board-column.service';
import {BaseComponent} from '../../components/base/base.component';
import { IsInRoleDirective } from '../../dir/is.in.role.dir';
import { MatToolbar } from '@angular/material/toolbar';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatSelect } from '@angular/material/select';
import { MatOption } from '@angular/material/core';
import { AppRoles } from '../../../app.roles';

@Component({
    selector: 'app-task-list',
    templateUrl: './task-list.component.html',
    styleUrls: ['./task-list.component.scss'],
    imports: [IsInRoleDirective, MatToolbar, MatButton, MatIcon, MatTable, MatColumnDef, MatHeaderCellDef, MatHeaderCell, MatCellDef, MatCell, MatHeaderRowDef, MatHeaderRow, MatRowDef, MatRow, MatPaginator, MatFormField, MatLabel, MatSelect, MatOption, DatePipe, TranslateModule]
})
export class TaskListComponent extends BaseComponent implements OnInit, AfterViewInit {
  private taskService = inject(TaskService);
  private columnService = inject(BoardColumnService);
  private dialog = inject(MatDialog);
  private headerService = inject(HeaderService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  taskDataSource = new MatTableDataSource<Task>();
  @ViewChild(MatPaginator) paginator?: MatPaginator;

  columns = ['position', 'title', 'description', 'assignee', 'createdAt', 'actions'];
  boardColumns = signal<BoardColumn[]>([]);
  selectedColumnId = signal<number | null>(null);
  roles = AppRoles;

  public constructor() {
    super();
    this.headerService.setPage('nav.tasks');
  }

  ngOnInit() {
    this.columnService.getList().subscribe(obj => this.boardColumns.set(obj));
    this.reloadData();
  }

  ngAfterViewInit() {
    if (this.paginator) {
      this.taskDataSource.paginator = this.paginator;
    }
  }

  reloadData() {
    const columnId = this.selectedColumnId();
    this.taskService.getList(columnId ?? undefined).subscribe(obj => {
      this.taskDataSource.data = obj;
    });
  }

  filterByColumn(columnId: number | null) {
    this.selectedColumnId.set(columnId);
    this.reloadData();
  }

  async edit(e: Task) {
    await this.router.navigate(['task', e.id]);
  }

  async add() {
    await this.router.navigate(['task'], {queryParams: {columnId: this.selectedColumnId()}});
  }

  delete(e: Task) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      maxWidth: '400px',
      data: {
        title: 'dialogs.title_delete',
        message: 'dialogs.message_delete'
      }
    });

    dialogRef.afterClosed().subscribe(dialogResult => {
      if (dialogResult === true) {
        this.taskService.delete(e.id).subscribe({
          next: response => {
            if (response.status === 204) {
              this.snackBar.open(this.deletedMessage, this.closeMessage, {duration: 5000});
              this.reloadData();
            } else {
              this.snackBar.open(this.deleteErrorMessage, this.closeMessage, {duration: 5000});
            }
          },
          error: () => this.snackBar.open(this.deleteErrorMessage, this.closeMessage, {duration: 5000})
        });
      }
    });
  }
}
