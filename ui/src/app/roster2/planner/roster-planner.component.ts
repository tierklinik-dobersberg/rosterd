import { HlmDialogService } from '@spartan-ng/helm/dialog';
import { ChangeDetectionStrategy, Component, ElementRef, Injector, ViewChild, afterNextRender, computed, inject} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { ActivatedRoute, Router } from "@angular/router";
import { LayoutService } from "@tierklinik-dobersberg/angular/layout";
import { differenceInCalendarDays } from 'date-fns';
import { filter, map, take } from "rxjs";
import { toDateString } from "../../../utils";
import { ApprovalComponent } from "../approval/approval.component";
import { RosterPlannerService } from "./planner.service";
import { TkdRosterPlannerSettingsComponent } from "./settings";

@Component({
  standalone: false,
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'tkd-roster-planner',
  templateUrl: './roster-planner.html',
  styleUrls: ['./roster-planner.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TkdRosterPlannerComponent {
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly element: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly dialog = inject(HlmDialogService);

  protected readonly _service = inject(RosterPlannerService);
  protected readonly layout = inject(LayoutService);

  /** The current state */
  protected readonly _state = computed(() => this._service.sessionState());

  /** The start date of the roster */
  protected readonly _from = computed(() => this._state().from);

  /** The end date of the roster */
  protected readonly _to = computed(() => this._state().to);

  /** Whether or not we are in "readonly" mode. */
  protected readonly _readonly = computed(() => this._state().readonly);

  /** A list of eligible profiles */
  protected readonly _profiles = computed(() => {
    const showAll = this._service.showAllUsers()
    const eligible = this._service.eligibleProfiles()
    const all = this._service.profiles();

    // deleted users are never offered for planning
    if (showAll) {
      return all.filter(p => !p.user?.deleted)
    }

    return eligible.filter(p => !!p && !p.user?.deleted)
  });

  /** The currently selected user ID, if any */
  protected readonly _selectedUser = computed(() => this._service.selectedUser());

  /** The latest work-time calculations */
  protected readonly _workTimes = computed(() => this._service.workTimes());

  /** A list of date objects for the whole roster.
   * Used to render the day-cells in the mobile view */
  protected readonly _dates = computed(() => this._service.calendarDates());

  /** The star tof the calendar */
  protected readonly _calendarStart = computed(() => this._service.calendarStart());

  /** The end of the calendar */
  protected readonly _calendarEnd = computed(() => this._service.calendarEnd());

  /** Wether or not we are currently loading and preparing the session */
  protected readonly _loading = computed(() => this._service.loading());

  protected readonly _dirty = computed(() => this._service.savePending());

  protected readonly trackDate = (d: Date) => toDateString(d)

  @ViewChild(TkdRosterPlannerSettingsComponent, { static: false })
  protected settings?: TkdRosterPlannerSettingsComponent;

  protected print() {
    setTimeout(() => window.print(), 500);
  }

  protected close() {
    this.router.navigate(['/roster']);
  }

  protected toggleShowAll() {
    this._service.settings.update(current => {
      const copy = {...current};
      copy.showAllUsers = !copy.showAllUsers;

      return copy;
    })
  }

  protected approve() {
    if (this._dirty()) {
      return
    }

    this.dialog.open(ApprovalComponent, {
      // limit the height so the dialog can be scrolled if it's larger than
      // the screen (e.g. many employees)
      contentClass: 'w-fit max-w-[90vw] sm:max-w-[90vw] max-h-[90vh] overflow-y-auto',
      context: {
        id: this._service.rosterId(),
      },
      closeOnOutsidePointerEvents: false,
    })
      .closed$
      .pipe(filter((v): v is 'approve' => v === 'approve'))
      .subscribe(() => {
        this._service.reload();
      })
  }

  constructor() {
    const injector = inject(Injector);

    this.activatedRoute
      .paramMap
      .pipe(
        takeUntilDestroyed(),
        map(params => params.get('id')),
        filter(params => !!params && !!params[1]),
        take(1),
      )
      .subscribe((id) => {
        if (!id) {
          this.router.navigate(['../'])
          return
        }

        if (this._service.rosterId() === id) {
          return;
        }

        console.log("loading planning session", id, this._service.rosterId())

        this._service.startSession(id, this.activatedRoute.snapshot.data?.readonly)
          .then(() => {
            if (!this.layout.lg()) {
              const today = toDateString(new Date());
              afterNextRender({
                read: () => this.scrollToDate(today),
              }, {
                injector,
              })
            }
            console.log("session ready", this._service.rosterId())
          })
      })
  }

  protected scrollToDate(date: Date | string) {
    if (date instanceof Date) {
      date = toDateString(date);
    }

    this.element.nativeElement
      .querySelector(`#date-${date} `)
      ?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
        inline: 'nearest'
      })
  }

  dateDisabled = (d: Date | undefined) => {
    if (!d) {
      return false
    }

    const isBefore = differenceInCalendarDays(d, this._from()) < 0;
    const isAfter = differenceInCalendarDays(d, this._to()) > 0;

    return isBefore || isAfter;
  }
}
