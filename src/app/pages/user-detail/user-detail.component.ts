import { Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {MatSnackBar} from '@angular/material/snack-bar';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import {User} from '../../dataaccess/user';
import {UserService} from '../../service/user.service';
import { MatToolbar, MatToolbarRow } from '@angular/material/toolbar';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatFormField, MatLabel, MatHint, MatError } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { AutofocusDirective } from '../../dir/autofocus-dir';

@Component({
    selector: 'app-user-detail',
    templateUrl: './user-detail.component.html',
    styleUrls: ['./user-detail.component.scss'],
    imports: [MatToolbar, MatToolbarRow, MatButton, MatIcon, FormsModule, ReactiveFormsModule, MatFormField, MatLabel, MatInput, AutofocusDirective, MatHint, MatError, TranslateModule]
})
export class UserDetailComponent implements OnInit {
  private translate = inject(TranslateService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private userService = inject(UserService);
  private snackBar = inject(MatSnackBar);

  user = new User();
  isNew = signal(true);

  public objForm = new FormGroup({
    username: new FormControl('', [Validators.required, Validators.maxLength(100)]),
    email: new FormControl('', [Validators.required, Validators.email, Validators.maxLength(255)]),
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam !== null) {
      const id = Number.parseInt(idParam);
      this.isNew.set(false);
      this.userService.getOne(id).subscribe(obj => {
        this.user = obj;
        this.objForm.patchValue({
          username: obj.username,
          email: obj.email
        });
      });
    }
  }

  async back() {
    await this.router.navigate(['users']);
  }

  save() {
    const formData = this.objForm.getRawValue();
    this.user.username = formData.username ?? '';
    this.user.email = formData.email ?? '';

    if (this.user.id) {
      this.userService.update(this.user).subscribe({
        next: () => {
          this.snackBar.open(this.translate.instant('messages.save_ok'), this.translate.instant('messages.close'), {duration: 5000});
          this.back();
        },
        error: () => {
          this.snackBar.open(this.translate.instant('messages.save_error'), this.translate.instant('messages.close'), {duration: 5000, politeness: 'assertive'});
        }
      });
    } else {
      this.userService.save(this.user).subscribe({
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
