import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports, HlmDialogService } from '@spartan-ng/helm/dialog';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { HlmRadioGroupImports } from '@spartan-ng/helm/radio-group';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmSheetImports } from '@spartan-ng/helm/sheet';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { TkdTableImports } from '../common/table/table';
import { HlmTooltipImports } from '@spartan-ng/helm/tooltip';
import { CdkRow, CdkRowDef } from '@angular/cdk/table';
import { CommonModule, NgClass } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  TrackByFunction,
  computed,
  effect,
  inject,
  signal,
  untracked
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Timestamp } from '@bufbuild/protobuf';
import { NgIconsModule } from '@ng-icons/core';
import { lucideAlertTriangle, lucideCheckCircle, lucideFilter, lucideListPlus, lucideMoreVertical, lucidePencil, lucideSend, lucideTrash2, lucideXCircle } from '@ng-icons/lucide';
import {
  injectOfftimeService
} from '@tierklinik-dobersberg/angular/connect';
import { LayoutService } from '@tierklinik-dobersberg/angular/layout';
import {
  DisplayNamePipe,
  UserColorPipe,
  UserContrastColorPipe
} from '@tierklinik-dobersberg/angular/pipes';
import { coerceDate } from '@tierklinik-dobersberg/angular/utils/date';
import {
  ApprovalRequestType,
  OffTimeEntry,
  OffTimeType,
} from '@tierklinik-dobersberg/apis/roster/v1';
import { toast } from 'ngx-sonner';

import { ConnectError } from '@connectrpc/connect';
import { UserAvatarPipe, UserLetterPipe } from '@tierklinik-dobersberg/angular/pipes';
import { TkdContainerSizeClassDirective, injectContainerSize } from '@tierklinik-dobersberg/angular/container';
import { TkdEmptyTableComponent } from '../common/empty-table';
import { SortColumn, TkdTableSortColumnComponent } from '@tierklinik-dobersberg/angular/table-sort';
import { TkdRoster2Module } from '../roster2/roster2.module';
import { CreateOfftimeComponent } from './create-offtime/create-offtime.component';
import { OffTimeFilter, OffTimeFilterComponent, emptyFilter } from './offtime-filter/offtime-filter.component';
import { Profile } from '@tierklinik-dobersberg/apis/idm/v1';
import { injectUserProfiles } from '@tierklinik-dobersberg/angular/behaviors';

// Filter function for off-time requests. used in sortFunctions below.
type OffTimeSortFunc = (a: OffTimeEntry, b: OffTimeEntry, profiles: Profile[]) => number;

// Column names for the data-table.
enum Columns {
  User = 'user',
  From = 'from',
  To = 'to',
  Description = 'desc',
  Type = 'type',
  Approval = 'approval',
  CreatedAt = 'createdAt',
  Actions = 'actions',
}

// Available sort functions for the data-table
const sortFunctions: { [key in Columns]?: OffTimeSortFunc } = {
  [Columns.User]: (a, b, profiles) => {
    const au = profiles.find(p => p.user!.id === a.creatorId);
    const bu = profiles.find(p => p.user!.id === b.creatorId);

    const aun = (new DisplayNamePipe).transform(au || null);
    const bun = (new DisplayNamePipe).transform(bu || null);

    return bun.localeCompare(aun);
  },

  [Columns.From]: (a, b) => {
    const at = coerceDate(a.from!).getTime();
    const bt = coerceDate(b.from!).getTime();

    return bt - at
  },

  [Columns.To]: (a, b) => {
    const at = coerceDate(a.to!).getTime();
    const bt = coerceDate(b.to!).getTime();

    return bt - at
  },

  [Columns.Type]: (a, b) => {
    return b.type.valueOf() - a.type.valueOf();
  },

  [Columns.Approval]: (a, b) => {
    const an = a.approval ?
      a.approval.approved ? 2 : 1
      : 0;
    const bn = b.approval ?
      b.approval.approved ? 2 : 1
      : 0;

    return bn - an;
  },

  [Columns.Description]: (a, b) => {
    return (b.description || '').localeCompare(a.description || '')
  },

  [Columns.CreatedAt]: (a, b) => {
    const at = coerceDate(a.createdAt!).getTime();
    const bt = coerceDate(b.createdAt!).getTime();

    return bt - at
  },

} as const;

@Component({
  selector: 'app-offtime',
  standalone: true,
  imports: [
    HlmAlertImports,
    CommonModule,
    TkdRoster2Module,
    FormsModule,
    RouterModule,
    NgIconsModule,
    NgClass,
    HlmButtonImports,
    TkdTableImports,
    HlmSelectImports,
    HlmInputImports,
    NgIcon,
    HlmSheetImports,
    HlmAvatarImports,
    HlmRadioGroupImports,
    HlmSeparatorImports,
    HlmAlertDialogImports,
    HlmDropdownMenuImports,
    HlmBadgeImports,
    HlmSpinnerImports,
    HlmTooltipImports,
    HlmDialogImports,
    UserLetterPipe,
    HlmLabelImports,
    UserColorPipe,
    UserContrastColorPipe,
    TkdTableSortColumnComponent,
    TkdContainerSizeClassDirective,
    TkdEmptyTableComponent,
    UserAvatarPipe,
    OffTimeFilterComponent,
    CdkRow,
    CdkRowDef,
  ],
  providers: provideIcons({ lucideListPlus, lucideFilter, lucideMoreVertical, lucideXCircle, lucideCheckCircle, lucideSend, lucidePencil, lucideTrash2, lucideAlertTriangle }),
  templateUrl: './offtime.component.html',
  styles: [
    `
    @reference "../../styles.css";
      :host {
        @apply flex flex-col overflow-hidden flex-grow;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfftimeComponent {
  private readonly offTimeService = injectOfftimeService();
  private readonly dialog = inject(HlmDialogService);

  protected readonly layout = inject(LayoutService);
  protected readonly types = OffTimeType;
  protected readonly columns = Columns;
  protected readonly container = injectContainerSize();

  protected readonly _filter = signal<OffTimeFilter | null>(null);
  protected readonly _profiles = injectUserProfiles();
  protected readonly _sort = signal<SortColumn<typeof sortFunctions> | null>(null);
  protected readonly _loading = signal<boolean>(false);

  protected _displayedColumns = computed(() => {
    const columns: Columns[] = [];
    const sm = this.container.sm();
    const md = this.container.md();
    const lg = this.container.lg();
    const xl = this.container.xl();

    columns.push(Columns.User)
    columns.push(Columns.From)
    columns.push(Columns.To)

    if (md) {
      columns.push(Columns.Type)
    }

    if (lg) {
      columns.push(Columns.Description)
    }

    if (md || sm) {
      columns.push(Columns.Approval)
    }

    if (xl) {
      columns.push(Columns.CreatedAt)
    }

    columns.push(Columns.Actions)

    return columns;
  })

  private readonly _entries = signal<OffTimeEntry[]>([]);
  protected readonly _totalCount = computed(() => this._entries().length);
  protected readonly _filteredCount = computed(() => this._filteredAndSortedEntries().length);
  protected readonly _filteredAndSortedEntries = computed(() => {
    const filter = this._filter() || emptyFilter;

    const entries = this._entries();
    const sort = this._sort();
    const profiles = this._profiles();
    const deletedUsers = new Set(profiles.filter(p => p.user?.deleted).map(p => p.user!.id));

    const filtered = entries
      .filter((value) => {
        if (filter.state !== 'all') {
          if (value.approval) {
            return false;
          }
        }

        if (!filter.showDeleted && deletedUsers.has(value.requestorId)) {
          return false;
        }

        if (!filter.profiles || filter.profiles.length === 0) {
          return true;
        }

        return filter.profiles.includes(value.requestorId);
      });

    if (!sort) {
      return filtered;
    }

    const fn = sortFunctions[sort.column];

    if (!fn) {
      return filtered;
    }

    return filtered.sort((a, b) => {
      const result = fn(a, b, profiles);

      if (sort.direction === 'ASC') {
        return result * -1;
      }

      return result;
    })
  })

  approvalComment = '';
  approvalModalEntry: OffTimeEntry | null = null;
  approvalModalApprove: 'approve' | 'reject' = 'approve';

  trackEntry: TrackByFunction<OffTimeEntry> = (_, e) => e.id;

  constructor() {
    effect(() => this.loadOffTimeEntries());
  }

  async loadOffTimeEntries() {
    const filter = this._filter() || emptyFilter;
    const rangeFilter = filter.timeRange;

    untracked(() => {
      if (rangeFilter) {
        if (rangeFilter[0]) {
          rangeFilter[0].setUTCHours(0);
          rangeFilter[0].setUTCMinutes(0);
          rangeFilter[0].setUTCSeconds(0);
        }
        if (rangeFilter[1]) {
          rangeFilter[1].setUTCHours(23);
          rangeFilter[1].setUTCMinutes(59);
          rangeFilter[1].setUTCSeconds(59);
        }
      }

      this._loading.set(true);

      this.offTimeService
        .findOffTimeRequests({
          from:
            rangeFilter && rangeFilter[0]
              ? Timestamp.fromDate(rangeFilter[0])
              : undefined,
          to:
            rangeFilter && rangeFilter[1]
              ? Timestamp.fromDate(rangeFilter[1])
              : undefined,
        })
        .then((response) => {
          this._entries.set(response.results);
        })
        .catch((error) => {
          toast.error(ConnectError.from(error).message)
        })
        .finally(() => this._loading.set(false));
    })
  }

  approveOrRejectConfirmation(approve: boolean, entry: OffTimeEntry) {
    this.approvalModalApprove = approve ? 'approve' : 'reject';
    this.approvalComment = '';
    this.approvalModalEntry = entry;
  }

  async approveOrReject() {
    if (!this.approvalModalEntry) {
      return;
    }

    try {
      await this.offTimeService.approveOrReject({
        id: this.approvalModalEntry.id,
        comment: this.approvalComment,
        type:
          this.approvalModalApprove === 'approve'
            ? ApprovalRequestType.APPROVED
            : ApprovalRequestType.REJECTED,
      })

      toast.success(`Antrag wurde erfolgreich bearbeitet`)
    } catch (err) {
      toast.error(`Fehler: ${ConnectError.from(err).message}`)
    }

    this.approvalModalEntry = null;

    await this.loadOffTimeEntries();
  }

  async deleteEntry(entry: OffTimeEntry) {
    try {
      await this.offTimeService
        .deleteOffTimeRequest({ id: [entry.id!] });

      toast.success(`Antrag wurde erfolgreich gelöscht`)
    } catch (err) {
      toast.error(`Fehler: ${ConnectError.from(err).message}`)
    }

    this.loadOffTimeEntries();
  }

  openOfftimeDialog(entry?: OffTimeEntry) {
    const ref = this.dialog.open(CreateOfftimeComponent, {
      contentClass: 'sm:max-w-lg',
      closeOnOutsidePointerEvents: false,
      context: {
        entry,
      }
    })

    ref.closed$
      .subscribe(() => this.loadOffTimeEntries());
  }
}
