import { profileSelectLabels, selectLabels } from '../../common/select-labels';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { BrnDialogRef } from '@spartan-ng/brain/dialog';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { lucideAlertTriangle } from '@ng-icons/lucide';

import { ChangeDetectionStrategy, Component, inject, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Timestamp } from '@bufbuild/protobuf';
import { injectOfftimeService, injectUserService } from '@tierklinik-dobersberg/angular/connect';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { injectUserProfiles } from '@tierklinik-dobersberg/angular/behaviors';
import { TkdRoster2Module } from '../../roster2/roster2.module';
import { Duration } from '../../../duration';
import { UserAvatarPipe } from '@tierklinik-dobersberg/angular/pipes';
import { DurationValidatorDirective } from '@tierklinik-dobersberg/angular/validators';
import { TkdErrorMessagesComponent } from '../../common/error-messages';

export type VacationType = 'vacation' | 'timeoff' | '';

@Component({
  selector: 'app-createcosts',
  standalone: true,
  imports: [
    FormsModule,
    TkdRoster2Module,
    RouterModule,
    NzDatePickerModule,
    HlmDialogImports,
    HlmAvatarImports,
    HlmButtonImports,
    HlmInputImports,
    HlmLabelImports,
    HlmSelectImports,
    HlmAlertImports,
    NgIcon,
    UserAvatarPipe,
    DurationValidatorDirective,
    TkdErrorMessagesComponent,
  ],
  providers: provideIcons({ lucideAlertTriangle }),
  templateUrl: './createcosts.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
    @reference "../../../styles.css";
    :host {
      @apply block w-full sm:w-[440px];
    }
    `
  ]
})
export class CreatecostsComponent {
  protected readonly _profileLabels = profileSelectLabels(() => this._profiles());
  protected readonly _typeLabels = selectLabels<string>(type => type === 'vacation' ? 'Urlaub' : (type === 'timeOff' ? 'Zeitausgleich' : type));

  private readonly offTimeService = injectOfftimeService();
  private readonly usersService = injectUserService();

  protected readonly dialogRef = inject(BrnDialogRef);
  protected readonly _profiles = injectUserProfiles();

  /* Models */

  protected readonly _userId = model('');
  protected readonly _comment = model('');
  protected readonly _date = model<Date | null>(null);
  protected readonly _costs = model(0);
  protected readonly _type = model<VacationType>('');

  updateCosts(costs: string) {
    const d = Duration.parseString(costs);
    if (d.seconds === 0) {
      return;
    }

    this._costs.set(d.seconds);
  }

  async save() {
    const date = this._date();
    const costs = this._costs();
    const userId = this._userId();
    const type = this._type();
    const comment = this._comment();

    if (!date) {
      return;
    }

    await this.offTimeService.addOffTimeCosts({
      addCosts: [
        {
          date: Timestamp.fromDate(date),
          costs: Duration.seconds(costs).toProto(),
          userId: userId,
          isVacation: type === 'vacation',
          comment: comment,
        }
      ]
    })

    this.dialogRef.close();
  }
}
