import { AfterViewInit, Component, OnInit, ViewChild, inject, signal } from '@angular/core';
import {HeaderService} from '../../service/header.service';
import { MatTableDataSource, MatTable, MatColumnDef, MatHeaderCellDef, MatHeaderCell, MatCellDef, MatCell, MatHeaderRowDef, MatHeaderRow, MatRowDef, MatRow } from '@angular/material/table';
import {MatPaginator} from '@angular/material/paginator';
import {MatDialog} from '@angular/material/dialog';
import {Router} from '@angular/router';
import {MatSnackBar} from '@angular/material/snack-bar';
import { TranslateModule } from '@ngx-translate/core';
import {ConfirmDialogComponent} from '../../components/confirm-dialog/confirm-dialog.component';
import {BoardColumn} from '../../dataaccess/boardColumn';
import {Board} from '../../dataaccess/board';
import {BoardColumnService} from '../../service/board-column.service';
import {BoardService} from '../../service/board.service';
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
    selector: 'app-column-list',
    templateUrl: './column-list.component.html',
    styleUrls: ['./column-list.component.scss'],
    imports: [IsInRoleDirective, MatToolbar, MatButton, MatIcon, MatTable, MatColumnDef, MatHeaderCellDef, MatHeaderCell, MatCellDef, MatCell, MatHeaderRowDef, MatHeaderRow, MatRowDef, MatRow, MatPaginator, MatFormField, MatLabel, MatSelect, MatOption, TranslateModule]
})
export class ColumnListComponent extends BaseComponent implements OnInit, AfterViewInit {
  private columnService = inject(BoardColumnService);
  private boardService = inject(BoardService);
  private dialog = inject(MatDialog);
  private headerService = inject(HeaderService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  columnDataSource = new MatTableDataSource<BoardColumn>();
  @ViewChild(MatPaginator) paginator?: MatPaginator;

  columns = ['position', 'title', 'actions'];
  boards = signal<Board[]>([]);
  selectedBoardId = signal<number | null>(null);
  roles = AppRoles;

  public constructor() {
    super();
    this.headerService.setPage('nav.columns');
  }

  ngOnInit() {
    this.boardService.getList().subscribe(obj => this.boards.set(obj));
    this.reloadData();
  }

  ngAfterViewInit() {
    if (this.paginator) {
      this.columnDataSource.paginator = this.paginator;
    }
  }

  reloadData() {
    const boardId = this.selectedBoardId();
    this.columnService.getList(boardId ?? undefined).subscribe(obj => {
      this.columnDataSource.data = obj;
    });
  }

  filterByBoard(boardId: number | null) {
    this.selectedBoardId.set(boardId);
    this.reloadData();
  }

  async edit(e: BoardColumn) {
    await this.router.navigate(['column', e.id]);
  }

  /** Zum Anlegen braucht das Backend den Query-Parameter boardId. */
  async add() {
    await this.router.navigate(['column'], {queryParams: {boardId: this.selectedBoardId()}});
  }

  delete(e: BoardColumn) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      maxWidth: '400px',
      data: {
        title: 'dialogs.title_delete',
        message: 'dialogs.message_delete_column'
      }
    });

    dialogRef.afterClosed().subscribe(dialogResult => {
      if (dialogResult === true) {
        this.columnService.delete(e.id).subscribe({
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
