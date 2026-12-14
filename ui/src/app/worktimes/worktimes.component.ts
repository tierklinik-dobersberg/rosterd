import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports, HlmDialogService } from '@spartan-ng/helm/dialog';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { TkdTableImports } from '../common/table/table';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, TrackByFunction, computed, inject, model, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HlmCheckboxImports } from '@spartan-ng/helm/checkbox';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { Timestamp } from '@bufbuild/protobuf';
import { ConnectError } from '@connectrpc/connect';
import { lucideMoreVertical, lucidePencil, lucideTrash2 } from '@ng-icons/lucide';
import { injectWorktimeSerivce } from '@tierklinik-dobersberg/angular/connect';
import { DisplayNamePipe, ToDatePipe } from '@tierklinik-dobersberg/angular/pipes';
import { AnalyzeVacation, UserVacationSum, UserWorkTime, WorkTime } from '@tierklinik-dobersberg/apis/roster/v1';
import { Profile } from '@tierklinik-dobersberg/apis/idm/v1';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzTimelineModule } from 'ng-zorro-antd/timeline';
import { NzTooltipModule } from 'ng-zorro-antd/tooltip';
import { toast } from 'ngx-sonner';
import { filter } from 'rxjs';
import { sortProtoDuration, sortUserProfile } from '@tierklinik-dobersberg/angular/behaviors';
import { injectUserProfiles } from '@tierklinik-dobersberg/angular/behaviors';
import { injectContainerSize } from '@tierklinik-dobersberg/angular/container';
import { UserAvatarPipe, UserLetterPipe } from '@tierklinik-dobersberg/angular/pipes';
import { SortColumn, TkdTableSortColumnComponent } from '@tierklinik-dobersberg/angular/table-sort';
import { TkdRoster2Module } from '../roster2/roster2.module';
import { SetWorktimeDialogComponent } from './set-worktime-dialog';

enum Columns {
  User = 'user',
  Since = 'since',
  Current = 'current',
  TimeTracking = 'timeTracking',
  Vacation = 'vacation',
  EndsWith = 'endsWith',
  VacationLeft = 'vacationLeft',
  Overtime = 'overtime',
  Actions = 'actions',
}

interface Model {
  profile: Profile;
  current?: WorkTime;
  next?: WorkTime;
  credits?: UserVacationSum;
  currentIsNext: boolean;
  currentEnded: boolean;
}

type SortFunc = (a: Model, b: Model) => number;

const sortFns: { [key in Columns]?: SortFunc } = {
  [Columns.User]: (a, b) => {
    return sortUserProfile(a.profile, b.profile)
  },

  [Columns.Since]: (a, b) => {
    const ad = new Date(a.current?.applicableAfter || 0);
    const bd = new Date(b.current?.applicableAfter || 0);

    return bd.getTime() - ad.getTime();
  },

  [Columns.Current]: (a, b) => {
    return sortProtoDuration(a.current?.timePerWeek, b.current?.timePerWeek)
  },

  [Columns.VacationLeft]: (a, b) => {
    return sortProtoDuration(a.credits?.vacationCreditsLeft, b.credits?.vacationCreditsLeft)
  },

  [Columns.Overtime]: (a, b) => {
    return sortProtoDuration(a.credits?.timeOffCredits, b.credits?.timeOffCredits)
  }
}

@Component({
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    HlmCheckboxImports,
    HlmLabelImports,
    TkdRoster2Module,
    NzAvatarModule,
    NzModalModule,
    NzCheckboxModule,
    NzTimelineModule,
    NzTooltipModule,
    NgIcon,
    HlmDialogImports,
    HlmAvatarImports,
    TkdTableImports,
    HlmDropdownMenuImports,
    HlmAlertDialogImports,
    TkdTableSortColumnComponent,
    HlmButtonImports,
    HlmSpinnerImports,
    UserLetterPipe,
    DisplayNamePipe,
    ToDatePipe,
    HlmBadgeImports,
    UserAvatarPipe,
  ],
  templateUrl: './worktimes.component.html',
  providers: [
    ...provideIcons({
      lucideTrash2,
      lucidePencil,
      lucideMoreVertical,
    }),
  ],
  styles: [
    `
    @reference "../../styles.css";
    :host {
      @apply flex flex-col overflow-hidden flex-grow;
    }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WorktimesComponent implements OnInit {
  private readonly workTimeService = injectWorktimeSerivce();
  private readonly dialog = inject(HlmDialogService);

  protected readonly endOfYear = new Date((new Date()).getFullYear(), 11, 31, 23, 59, 59)
  protected readonly columns = Columns;
  protected readonly container = injectContainerSize();

  analyze: AnalyzeVacation | null = null;

  protected readonly _loading = signal<boolean>(false);
  protected readonly _profiles = injectUserProfiles();
  protected readonly _workTimes = signal<UserWorkTime[]>([]);
  protected readonly _credits = signal<UserVacationSum[]>([]);
  protected readonly _sort = model<SortColumn<typeof sortFns> | null>(null)

  /** Whether deleted users should be shown */
  protected readonly _showDeleted = model(false);

  protected readonly _computedModels = computed<Model[]>(() => {
    const showDeleted = this._showDeleted();
    const profiles = this._profiles()
      .filter(p => showDeleted || !p.user?.deleted);
    const workTimes = this._workTimes();
    const credits = this._credits();
    const sort = this._sort();

    const models = profiles
      .map(profile => {
        const wt = workTimes.find(wt => wt.userId === profile.user!.id);

        // FIXME(ppacher): there are some bugs below!

        // FIXME(ppacher): this actually needs to be sorted first
        const realNext = wt?.history.find(h => new Date(h.applicableAfter!).getTime() > new Date(wt.current?.applicableAfter || 0).getTime());

        let current = wt?.current;
        let ended = false;
        // FIXME(ppacher): make sure to check against mighnight in UTC here!
        if (current && current.endsWith && new Date(current.endsWith).getTime() < (new Date()).getTime()) {
          current = undefined;
          ended = true;
        }

        return {
          profile: profile,
          current: current || realNext,
          realNext,
          credits: credits.find(c => c.userId === profile.user!.id),
          currentIsNext: current !== undefined && realNext !== undefined && current.id === realNext.id,
          currentEnded: ended,
        }
      })
      .sort((a, b) => {
        if (b.profile.user!.username > a.profile.user!.username) {
          return -1
        }

        if (b.profile.user!.username < a.profile.user!.username) {
          return 1
        }

        return 0
      })

    if (!sort) {
      return models;
    }

    const fn = sortFns[sort.column];
    if (!fn) {
      return models;
    }

    return [...models]
      .sort((a, b) => {
        const result = fn(a, b);

        if (sort.direction === 'ASC') {
          return result * -1;
        }

        return result;
      });
  })

  protected readonly _displayedColumns = computed(() => {
    const lg = this.container.lg();
    const xl = this.container.xl();
    const width = this.container.width();

    const result: Columns[] = [
      Columns.User,
      Columns.VacationLeft,
      Columns.Overtime
    ]

    if (width >= 600) {
      result.push(Columns.Current)
    }

    if (width >= 900) {
      result.push(Columns.Since, Columns.EndsWith)
    }

    if (lg) {
      result.push(Columns.TimeTracking)
    }

    if (xl) {
      result.push(Columns.Vacation)
    }

    result.push(Columns.Actions)

    return result;
  })

  trackModel: TrackByFunction<Model> = (_, p) => p.profile.user!.id

  async ngOnInit() {
    this._loading.set(true);

    await this.loadWorkTimes()
  }

  async loadWorkTimes() {
    this._loading.set(true);

    const credits = this.workTimeService
      .getVacationCreditsLeft({ until: Timestamp.fromDate(this.endOfYear), forUsers: {} })
      .then(response => {
        this._credits.set(response.results);
      })
      .catch(err => toast.error("Resturlaub konnte nicht geladen werden", { description: ConnectError.from(err).message }));

    const worktime = this.workTimeService.getWorkTime({})
      .then(response => this._workTimes.set(response.results))
      .catch(err => {
        toast.error("Arbeitszeiten konnten nicht geladen werden", { description: ConnectError.from(err).message });
      });

    Promise.all([credits, worktime])
      .finally(() => {
        this._loading.set(false);
      });
  }

  async showHistory(profile: Profile) {
    const credits = await this.workTimeService.getVacationCreditsLeft({
      analyze: true,
      forUsers: {
        userIds: [profile.user!.id],
      },
      until: Timestamp.fromDate(this.endOfYear),
    })

    this.analyze = credits.results[0].analysis || null;
  }

  delete(id: string) {
    this.workTimeService.deleteWorkTime({
      ids: [id]
    })
      .then(() => this.loadWorkTimes())
      .catch(err => toast.error(`Eintrag konnte nicht gelöscht werden: ${ConnectError.from(err).message}`))
  }

  openModal(profile: Profile) {
    this.dialog.open(SetWorktimeDialogComponent, {
      contentClass: 'sm:max-w-lg',
      context: profile,
    })
      .closed$
      .pipe(
        filter(result => result === 'save')
      )
      .subscribe(() => this.loadWorkTimes())
  }
}
