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
import { ChangeDetectionStrategy, Component, ElementRef, Input, ViewChild, computed, inject, input, output, signal } from "@angular/core";
import { FormsModule } from '@angular/forms';
import { lucideFilter } from '@ng-icons/lucide';
import { LayoutService } from "@tierklinik-dobersberg/angular/layout";
import { DisplayNamePipe, ToUserPipe } from '@tierklinik-dobersberg/angular/pipes';
import { Profile } from "@tierklinik-dobersberg/apis/idm/v1";
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { injectComputedFilterSheetSide } from "@tierklinik-dobersberg/angular/behaviors";
import { UserAvatarPipe } from '@tierklinik-dobersberg/angular/pipes';

export type OffTimeState = 'all' | 'new';

export interface OffTimeFilter {
  profiles: string[];
  timeRange: [Date, Date] | null;
  state: OffTimeState;
  /** Whether requests of deleted users should be shown */
  showDeleted: boolean;
}

export const emptyFilter: OffTimeFilter = {
  profiles: [],
  timeRange: null,
  state: 'all',
  showDeleted: false,
} as const;

@Component({
  selector: 'app-offtime-filter',
  standalone: true,
  exportAs: "appOffTimeFilter",
  imports: [
    HlmSheetImports,
    HlmButtonImports,
    HlmSeparatorImports,
    HlmRadioGroupImports,
    HlmCheckboxImports,
    HlmLabelImports,
    HlmSelectImports,
    FormsModule,
    HlmAvatarImports,
    NgIcon,
    NzDatePickerModule,
    HlmInputImports,
    UserAvatarPipe,
    DisplayNamePipe,
    ToUserPipe,
  ],
  providers: [
    ...provideIcons({ lucideFilter }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './offtime-filter.component.html',
})
export class OffTimeFilterComponent {
  protected readonly _profileLabels = profileSelectLabels(() => this.profiles());

  protected readonly _profileFilter = signal<string[]>([]);
  protected readonly _stateFilter = signal<OffTimeState>('all');
  protected readonly _timeRangeFilter = signal<[Date, Date] | null>(null);
  protected readonly _showDeletedFilter = signal(false);
  protected readonly _layout = inject(LayoutService);

  @ViewChild('button', { static: true, read: ElementRef })
  protected buttonElement!: ElementRef<HTMLButtonElement>;

  protected readonly _computedSheetSide = injectComputedFilterSheetSide();

  protected readonly _computedIsEmptyFilter = computed(() => {
    const current = this._currentFilter();

    return (!current.profiles || current.profiles.length === 0)
      && current.state === 'all'
      && current.timeRange === null
      && !current.showDeleted;
  })

  protected readonly _computedButtonVariant = computed(() => {
    const isEmpty = this._computedIsEmptyFilter();

    if (isEmpty) {
      return 'outline'
    }

    return 'secondary'
  })

  protected readonly _currentFilter = computed(() => {
    const profiles = this._profileFilter();
    const state = this._stateFilter();
    const timeRange = this._timeRangeFilter();
    const showDeleted = this._showDeletedFilter();

    return {
      profiles,
      timeRange,
      state,
      showDeleted,
    }
  })

  readonly profiles = input.required<Profile[]>();

  /** Profiles selectable in the user filter (deleted users only if they should be shown) */
  protected readonly _selectableProfiles = computed(() => {
    const showDeleted = this._showDeletedFilter();

    return this.profiles().filter(p => showDeleted || !p.user?.deleted);
  });

  @Input()
  set filter(fn: OffTimeFilter) {
    this._profileFilter.set(fn.profiles);
    this._stateFilter.set(fn.state);
    this._timeRangeFilter.set(fn.timeRange);
    this._showDeletedFilter.set(!!fn.showDeleted);
  }

  public readonly filterChange = output<OffTimeFilter>();

  reset() {
    this.filter = emptyFilter;

    this.filterChange.emit(this._currentFilter());
  }

  open() {
    this.buttonElement.nativeElement.click();
  }

  protected emit() {
    this.filterChange.emit(this._currentFilter());
  }
}
