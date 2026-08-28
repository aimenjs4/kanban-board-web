import { Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {MatSnackBar} from '@angular/material/snack-bar';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import {Board} from '../../dataaccess/board';
import {User} from '../../dataaccess/user';
import {BoardService} from '../../service/board.service';
import {UserService} from '../../service/user.service';
import { MatToolbar, MatToolbarRow } from '@angular/material/toolbar';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatFormField, MatLabel, MatHint, MatError } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatSelect } from '@angular/material/select';
import { MatOption } from '@angular/material/core';
import { CdkTextareaAutosize } from '@angular/cdk/text-field';
import { AutofocusDirective } from '../../dir/autofocus-dir';

@Component({
    selector: 'app-board-detail',
    templateUrl: './board-detail.component.html',
    styleUrls: ['./board-detail.component.scss'],
    imports: [MatToolbar, MatToolbarRow, MatButton, MatIcon, FormsModule, ReactiveFormsModule, MatFormField, MatLabel, MatInput, AutofocusDirective, MatHint, MatError, MatSelect, MatOption, CdkTextareaAutosize, TranslateModule]
})
export class BoardDetailComponent implements OnInit {
  private translate = inject(TranslateService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private boardService = inject(BoardService);
  private userService = inject(UserService);
  private snackBar = inject(MatSnackBar);

  board = new Board();
  users = signal<User[]>([]);
  isNew = signal(true);

  public objForm = new FormGroup({
    title: new FormControl('', [Validators.required, Validators.maxLength(150)]),
    description: new FormControl('', [Validators.maxLength(1000)]),
    ownerId: new FormControl<number | null>(null, [Validators.required]),
  });

  ngOnInit(): void {
    this.userService.getList().subscribe(obj => this.users.set(obj));

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam !== null) {
      const id = Number.parseInt(idParam);
      this.isNew.set(false);
      this.boardService.getOne(id).subscribe(obj => {
        this.board = obj;
        this.objForm.patchValue({
          title: obj.title,
          description: obj.description,
          ownerId: obj.owner ? obj.owner.id : null
        });
        this.objForm.controls.ownerId.disable();
      });
    }
  }

  async back() {
    await this.router.navigate(['boards']);
  }

  save() {
    const formData = this.objForm.getRawValue();
    this.board.title = formData.title ?? '';
    this.board.description = formData.description ?? '';

    if (this.board.id) {
      this.boardService.update(this.board).subscribe({
        next: () => {
          this.snackBar.open(this.translate.instant('messages.save_ok'), this.translate.instant('messages.close'), {duration: 5000});
          this.back();
        },
        error: () => {
          this.snackBar.open(this.translate.instant('messages.save_error'), this.translate.instant('messages.close'), {duration: 5000, politeness: 'assertive'});
        }
      });
    } else {
      this.boardService.save(this.board, formData.ownerId as number).subscribe({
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
