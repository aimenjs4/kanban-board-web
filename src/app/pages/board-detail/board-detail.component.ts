import { Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {HeaderService} from '../../service/header.service';
import {MatSnackBar} from '@angular/material/snack-bar';
import { TranslateModule } from '@ngx-translate/core';
import {Board} from '../../dataaccess/board';
import {User} from '../../dataaccess/user';
import {BoardService} from '../../service/board.service';
import {UserService} from '../../service/user.service';
import {BaseComponent} from '../../components/base/base.component';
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
export class BoardDetailComponent extends BaseComponent implements OnInit {
  private router = inject(Router);
  private headerService = inject(HeaderService);
  private route = inject(ActivatedRoute);
  private boardService = inject(BoardService);
  private userService = inject(UserService);
  private snackBar = inject(MatSnackBar);

  board = new Board();
  users = signal<User[]>([]);
  isNew = signal(true);

  // Laengen entsprechen den Bean-Validation-Regeln der Entity Board:
  // title @NotBlank @Size(max = 150), description @Size(max = 1000).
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
      this.headerService.setPage('nav.board_edit');
      this.boardService.getOne(id).subscribe(obj => {
        this.board = obj;
        this.objForm.patchValue({
          title: obj.title,
          description: obj.description,
          ownerId: obj.owner ? obj.owner.id : null
        });
        // Der Besitzer wird vom Backend beim Update nicht veraendert.
        this.objForm.controls.ownerId.disable();
      });
    } else {
      this.headerService.setPage('nav.board_new');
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
          this.snackBar.open(this.messageSaved, this.messageClose, {duration: 5000});
          this.back();
        },
        error: () => {
          this.snackBar.open(this.messageError, this.messageClose, {duration: 5000, politeness: 'assertive'});
        }
      });
    } else {
      this.boardService.save(this.board, formData.ownerId as number).subscribe({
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
