import { Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {MatSnackBar} from '@angular/material/snack-bar';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import {BoardColumn} from '../../dataaccess/boardColumn';
import {BoardColumnService} from '../../service/board-column.service';
import { MatToolbar, MatToolbarRow } from '@angular/material/toolbar';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatFormField, MatLabel, MatHint, MatError } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { AutofocusDirective } from '../../dir/autofocus-dir';

@Component({
    selector: 'app-column-detail',
    templateUrl: './column-detail.component.html',
    styleUrls: ['./column-detail.component.scss'],
    imports: [MatToolbar, MatToolbarRow, MatButton, MatIcon, FormsModule, ReactiveFormsModule, MatFormField, MatLabel, MatInput, AutofocusDirective, MatHint, MatError, TranslateModule]
})
export class ColumnDetailComponent implements OnInit {
  private translate = inject(TranslateService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private columnService = inject(BoardColumnService);
  private snackBar = inject(MatSnackBar);

  column = new BoardColumn();
  boardId = signal<number | null>(null);

  public objForm = new FormGroup({
    title: new FormControl('', [Validators.required, Validators.maxLength(100)]),
    position: new FormControl<number | null>(1, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]),
  });

  ngOnInit(): void {
    const boardIdParam = this.route.snapshot.queryParamMap.get('boardId');
    if (boardIdParam !== null) {
      this.boardId.set(Number.parseInt(boardIdParam));
    }

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam !== null) {
      const id = Number.parseInt(idParam);
      this.columnService.getOne(id).subscribe(obj => {
        this.column = obj;
        this.objForm.patchValue(obj);
      });
    }
  }

  async back() {
    await this.router.navigate(['columns']);
  }

  save() {
    const formData = this.objForm.getRawValue();
    this.column.title = formData.title ?? '';
    this.column.position = Number(formData.position);

    if (this.column.id) {
      this.columnService.update(this.column).subscribe({
        next: () => {
          this.snackBar.open(this.translate.instant('messages.save_ok'), this.translate.instant('messages.close'), {duration: 5000});
          this.back();
        },
        error: () => {
          this.snackBar.open(this.translate.instant('messages.save_error'), this.translate.instant('messages.close'), {duration: 5000, politeness: 'assertive'});
        }
      });
    } else {
      this.columnService.save(this.column, this.boardId() as number).subscribe({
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
