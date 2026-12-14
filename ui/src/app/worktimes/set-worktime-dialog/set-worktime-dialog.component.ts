import { BrnDialogRef } from '@spartan-ng/brain/dialog';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCheckboxImports } from '@spartan-ng/helm/checkbox';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { DIALOG_DATA } from '@angular/cdk/dialog';
import { ChangeDetectionStrategy, Component, ViewChild, computed, inject, model } from "@angular/core";
import { FormGroup, FormsModule, NgForm } from '@angular/forms';
import { ConnectError } from '@connectrpc/connect';
import { injectWorktimeSerivce } from '@tierklinik-dobersberg/angular/connect';
import { DisplayNamePipe } from '@tierklinik-dobersberg/angular/pipes';
import { Duration } from '@tierklinik-dobersberg/angular/utils/date';
import { SetWorkTimeRequest, WorkTime } from '@tierklinik-dobersberg/apis/roster/v1';
import { Profile  } from '@tierklinik-dobersberg/apis/idm/v1';
import { toast } from 'ngx-sonner';
import { TkdErrorMessagesComponent } from '../../common/error-messages';
import { UserAvatarPipe, UserLetterPipe } from '@tierklinik-dobersberg/angular/pipes';
import { DurationValidatorDirective } from '@tierklinik-dobersberg/angular/validators';

@Component({
  standalone: true,
  imports: [
    HlmDialogImports,
    HlmInputImports,
    HlmButtonImports,
    HlmCheckboxImports,
    HlmLabelImports,
    FormsModule,
    DisplayNamePipe,
    UserLetterPipe,
    HlmAvatarImports,
    HlmSeparatorImports,
    HlmBadgeImports,
    DurationValidatorDirective,
    TkdErrorMessagesComponent,
    UserAvatarPipe,
  ],
  providers: [],
  templateUrl: './set-worktime-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SetWorktimeDialogComponent {
  private readonly dialogRef = inject(BrnDialogRef);
  private readonly service = injectWorktimeSerivce();

  @ViewChild(NgForm, { static: true })
  protected ngForm!: FormGroup;

  protected readonly profile = inject(DIALOG_DATA) as Profile;

  protected readonly _workTimePerWeek = model<string>();
  protected readonly _vacationPerYear = model<number>();
  protected readonly _overtimeAllowance = model<string>();
  protected readonly _from = model<string>();
  protected readonly _to = model<string | null>();
  protected readonly _timeTracking = model<boolean>();

  protected readonly _computedCurrentModel = computed(() => {
    const timePerWeek = this._workTimePerWeek();
    const vacation = this._vacationPerYear();
    const overtime = this._overtimeAllowance();
    const from = this._from();
    const to = this._to();
    const timeTracking = this._timeTracking();

    if (typeof vacation !== 'number') {
      return null;
    }

    if (typeof timePerWeek !== 'string') {
      return null;
    }

    if (!this.profile.user) {
      return null;
    }

    if (!from) {
      return null;
    }

    try {
      const workTime = new WorkTime({
        userId: this.profile.user?.id,
        timePerWeek: Duration.parseString(timePerWeek).toProto(),
        applicableAfter: from,
        vacationWeeksPerYear: vacation,
        overtimeAllowancePerMonth: overtime ? Duration.parseString(overtime).toProto() : undefined,
        excludeFromTimeTracking: !timeTracking,
        endsWith: to ? to : undefined,
      })

      return workTime
    } catch (err: unknown) {
      console.error(err);

      return null;
    }
  })

  constructor() {
    // this is the default in austria
    this._vacationPerYear.set(5);

    // also, we normally want time-tracking to be enabled.
    this._timeTracking.set(true);

  }

  protected save() {
    const model = this._computedCurrentModel();
    if (!model) {
      toast.error(`Ungültige Arbeitszeit angegeben.`)
      return;
    }

    this.service
      .setWorkTime(new SetWorkTimeRequest({
        workTimes: [model],
      }))
      .then(() => {
        toast.success('Arbeitszeit wurde erfolgreich gespeichert.')
      })
      .then(() => {
        this.dialogRef.close('save')
      })
      .catch(err => {
        toast.error(`Arbeitszeit konnte nicht gespeichert werden: ${ConnectError.from(err).message}`)
      })
  }

  protected abort() {
    this.dialogRef.close('abort')
  }
}
