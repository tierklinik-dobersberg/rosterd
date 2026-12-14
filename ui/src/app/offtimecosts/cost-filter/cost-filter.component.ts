import { profileSelectLabels } from '../../common/select-labels';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmCheckboxImports } from '@spartan-ng/helm/checkbox';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmRadioGroupImports } from '@spartan-ng/helm/radio-group';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmSheetImports } from '@spartan-ng/helm/sheet';
import { ChangeDetectionStrategy, Component, ElementRef, Input, ViewChild, computed, inject, input, model, output } from "@angular/core";
import { lucideFilter } from '@ng-icons/lucide';
import { DisplayNamePipe, ToUserPipe } from "@tierklinik-dobersberg/angular/pipes";
import { Profile } from "@tierklinik-dobersberg/apis/idm/v1";
import { injectComputedFilterSheetSide } from "@tierklinik-dobersberg/angular/behaviors";
import { UserAvatarPipe, UserLetterPipe } from "@tierklinik-dobersberg/angular/pipes";
import { LayoutService } from '@tierklinik-dobersberg/angular/layout';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { FormsModule } from '@angular/forms';

export type CostType = 'vacation' | 'timeoff' | 'auto' | 'all';
export type CostReason = 'roster' | 'offtime' | 'all';
export interface CostFilter {
  profiles: string[];
  timeRange: [Date, Date] | null;
  type: CostType;
  reason: CostReason;
  /** Whether entries of deleted users should be shown */
  showDeleted: boolean;
}

export const emptyFilter: CostFilter = {
  profiles: [],
  timeRange: null,
  type: 'all',
  reason: 'all',
  showDeleted: false,
}

@Component({
  selector: 'app-cost-filter',
  standalone: true,
  templateUrl: './cost-filter.component.html',
  imports: [
    HlmSheetImports,
    HlmInputImports,
    HlmSelectImports,
    HlmButtonImports,
    NgIcon,
    HlmAvatarImports,
    DisplayNamePipe,
    FormsModule,
    HlmRadioGroupImports,
    HlmCheckboxImports,
    HlmLabelImports,
    NzDatePickerModule,
    HlmSeparatorImports,
    ToUserPipe,
    UserLetterPipe,
    UserAvatarPipe,
  ],
  providers: provideIcons({lucideFilter}),
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OffTimeCostFilterComponent {
  protected readonly _profileLabels = profileSelectLabels(() => this.profiles());

  protected readonly _layout = inject(LayoutService);

  @ViewChild('triggerButton', { read: ElementRef, static: true})
  protected triggerButton!: ElementRef<HTMLButtonElement>;

  /** All user profiles */
  readonly profiles = input.required<Profile[]>();

  @Input()
  set filter(fn: CostFilter) {
    this._profileFilter.set(fn.profiles);
    this._timeRangeFilter.set(fn.timeRange);
    this._typeFilter.set(fn.type);
    this._reasonFilter.set(fn.reason);
    this._showDeletedFilter.set(!!fn.showDeleted);
  }
  get filter() {
    return this._computedCurrentFilter();
  }

  /** Emits when the filter should be applied */
  readonly filterChange = output<CostFilter>()

  protected readonly _profileFilter = model<string[]>([]);
  protected readonly _timeRangeFilter = model<[Date, Date] | null>(null);
  protected readonly _typeFilter = model<CostType>('all')
  protected readonly _reasonFilter = model<CostReason>('all')
  protected readonly _showDeletedFilter = model(false);

  /** Profiles selectable in the user filter (deleted users only if they should be shown) */
  protected readonly _selectableProfiles = computed(() => {
    const showDeleted = this._showDeletedFilter();

    return this.profiles().filter(p => showDeleted || !p.user?.deleted);
  });

  protected readonly _computedCurrentFilter = computed(() => {
    const filter: CostFilter = {
      profiles: this._profileFilter(),
      timeRange: this._timeRangeFilter(),
      type: this._typeFilter(),
      reason: this._reasonFilter(),
      showDeleted: this._showDeletedFilter(),
    }

    return filter;
  })

  protected readonly _computedIsEmptyFilter = computed(() => {
    const current = this._computedCurrentFilter();

    return (!current.profiles || current.profiles.length === 0)
      && current.timeRange === null
      && current.type === 'all'
      && current.reason === 'all'
      && !current.showDeleted;
  })

  protected readonly _computedButtonVariant = computed(() => {
    const isEmpty = this._computedIsEmptyFilter();

    if (isEmpty) {
      return 'outline';
    }

    return 'secondary';
  })

  protected readonly _computedSheetSide = injectComputedFilterSheetSide();

  open() {
    this.triggerButton.nativeElement.click();
  }

  reset() {
    this.filter = emptyFilter;
    this.emit();
  }

  protected emit() {
    this.filterChange.emit(this._computedCurrentFilter());
  }
}
