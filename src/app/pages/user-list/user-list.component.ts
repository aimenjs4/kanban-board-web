import { AfterViewInit, Component, OnInit, ViewChild, inject } from '@angular/core';
import { MatTableDataSource, MatTable, MatColumnDef, MatHeaderCellDef, MatHeaderCell, MatCellDef, MatCell, MatHeaderRowDef, MatHeaderRow, MatRowDef, MatRow } from '@angular/material/table';
import {MatPaginator} from '@angular/material/paginator';
import {MatDialog} from '@angular/material/dialog';
import {Router} from '@angular/router';
import {MatSnackBar} from '@angular/material/snack-bar';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import {ConfirmDialogComponent} from '../../components/confirm-dialog/confirm-dialog.component';
import {User} from '../../dataaccess/user';
import {UserService} from '../../service/user.service';
import { IsInRoleDirective } from '../../dir/is.in.role.dir';
import { MatToolbar } from '@angular/material/toolbar';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { AppRoles } from '../../../app.roles';

@Component({
    selector: 'app-user-list',
    templateUrl: './user-list.component.html',
    styleUrls: ['./user-list.component.scss'],
    imports: [IsInRoleDirective, MatToolbar, MatButton, MatIcon, MatTable, MatColumnDef, MatHeaderCellDef, MatHeaderCell, MatCellDef, MatCell, MatHeaderRowDef, MatHeaderRow, MatRowDef, MatRow, MatPaginator, TranslateModule]
})
export class UserListComponent implements OnInit, AfterViewInit {
  private translate = inject(TranslateService);
  private userService = inject(UserService);
  private dialog = inject(MatDialog);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  userDataSource = new MatTableDataSource<User>();
  @ViewChild(MatPaginator) paginator?: MatPaginator;

  columns = ['username', 'email', 'actions'];
  roles = AppRoles;

  ngOnInit() {
    this.reloadData();
  }

  ngAfterViewInit() {
    if (this.paginator) {
      this.userDataSource.paginator = this.paginator;
    }
  }

  reloadData() {
    this.userService.getList().subscribe(obj => {
      this.userDataSource.data = obj;
    });
  }

  async edit(e: User) {
    await this.router.navigate(['user', e.id]);
  }

  async add() {
    await this.router.navigate(['user']);
  }

  delete(e: User) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      maxWidth: '400px',
      data: {
        title: 'dialogs.title_delete',
        message: 'dialogs.message_delete_user'
      }
    });

    dialogRef.afterClosed().subscribe(dialogResult => {
      if (dialogResult === true) {
        this.userService.delete(e.id).subscribe({
          next: response => {
            if (response.status === 204) {
              this.snackBar.open(this.translate.instant('messages.deleted_ok'), this.translate.instant('messages.close'), {duration: 5000});
              this.reloadData();
            } else {
              this.snackBar.open(this.translate.instant('messages.delete_error'), this.translate.instant('messages.close'), {duration: 5000});
            }
          },
          error: () => this.snackBar.open(this.translate.instant('messages.delete_error'), this.translate.instant('messages.close'), {duration: 5000})
        });
      }
    });
  }
}
