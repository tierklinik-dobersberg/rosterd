import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCommandImports } from '@spartan-ng/helm/command';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmMenubarImports } from '@spartan-ng/helm/menubar';
import { HlmHoverCardImports } from '@spartan-ng/helm/hover-card';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { BrnSelectTrigger } from '@spartan-ng/brain/select';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmSheetImports } from '@spartan-ng/helm/sheet';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmSwitchImports } from '@spartan-ng/helm/switch';
import { TkdTableImports } from '../common/table/table';
import { HlmTooltipImports } from '@spartan-ng/helm/tooltip';
import { HlmH1, HlmH2, HlmH3 } from '@spartan-ng/helm/typography';
import { DragDropModule } from "@angular/cdk/drag-drop";
import { OverlayModule } from "@angular/cdk/overlay";
import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { RouterModule } from "@angular/router";
import { NgIconsModule } from "@ng-icons/core";
import { lucideAlertTriangle, lucideCalendar, lucideCheck, lucideCheckCircle, lucideCog, lucideDownload, lucideListPlus, lucideLoader2, lucidePencil, lucidePrinter, lucideRedo2, lucideSave, lucideSearch, lucideUndo2, lucideX } from '@ng-icons/lucide';
import { DisplayNamePipe, DurationPipe, TkdInListPipe, ToUserPipe, UserColorPipe, UserContrastColorPipe } from "@tierklinik-dobersberg/angular/pipes";
import { NzDatePickerModule } from "ng-zorro-antd/date-picker";
import { NZ_DATE_CONFIG } from "ng-zorro-antd/i18n";
import { NzTooltipModule } from "ng-zorro-antd/tooltip";
import { JoinListPipe, UserAvatarPipe, UserLetterPipe } from '@tierklinik-dobersberg/angular/pipes';
import { TkdInViewportDirective } from "../common/in-viewport";
import { TkdTableSortColumnComponent } from '@tierklinik-dobersberg/angular/table-sort';
import { AppHeaderOutletDirective } from "../header-outlet.directive";
import { ApprovalComponent } from './approval/approval.component';
import { TkdConstraintIsHardPipe, TkdConstraintViolationPipe } from "./constraint-violation-text.pipe";
import { TkdDebounceEventDirective } from "./debounce-event.directive";
import { GroupByISOWeekPipe } from "./group-by-isoweek.pipe";
import { TkdRosterOverviewComponent } from "./overview/overview.component";
import { TkdRosterPlannerComponent, TkdRosterPlannerDayComponent } from './planner';
import { TkdRosterPlannerSettingsComponent } from "./planner/settings";
import { TkdShiftSelectComponent } from "./planner/shift-select";
import { TkdRoster2Routing } from './roster2-routing.module';
import { RosterPlannerService } from "./planner/planner.service";
import { CdkDropList, CdkDrag } from '@angular/cdk/drag-drop';

@NgModule({
  imports: [
    TkdRoster2Routing,
    DragDropModule,
    OverlayModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    NzDatePickerModule,
    DurationPipe,
    ToUserPipe,
    DisplayNamePipe,
    UserColorPipe,
    UserContrastColorPipe,
    TkdInListPipe,
    NgIconsModule,
    UserLetterPipe,
    NzTooltipModule,
    ...HlmSkeletonImports,
    ...HlmSwitchImports,
    ...HlmButtonImports,
    NgIcon,
    ...HlmDropdownMenuImports,
    ...HlmMenubarImports,
    ...HlmAlertDialogImports,
    ...HlmDialogImports,
    ...HlmInputImports,
    ...HlmLabelImports,
    ...HlmSelectImports,
    BrnSelectTrigger,
    ...TkdTableImports,
    ...HlmAvatarImports,
    HlmH1,
    HlmH2,
    HlmH3,
    ...HlmBadgeImports,
    ...HlmSpinnerImports,
    ...HlmSheetImports,
    ...HlmCommandImports,
    ...HlmSeparatorImports,
    ...HlmHoverCardImports,
    TkdInViewportDirective,
    ...HlmTooltipImports,
    TkdTableSortColumnComponent,
    GroupByISOWeekPipe,
    JoinListPipe,
    AppHeaderOutletDirective,
    UserAvatarPipe,
    CdkDropList,
    CdkDrag,
  ],
  declarations: [
    TkdRosterPlannerComponent,
    TkdRosterPlannerDayComponent,
    TkdConstraintViolationPipe,
    TkdDebounceEventDirective,
    TkdRosterOverviewComponent,
    TkdShiftSelectComponent,
    ApprovalComponent,
    TkdRosterPlannerSettingsComponent,
    TkdConstraintIsHardPipe,
  ],
  exports: [
    ToUserPipe,
    DisplayNamePipe,
    DurationPipe,
  ],
  providers: [
    { provide: NZ_DATE_CONFIG, useValue: { firstDayOfWeek: 1 } },
    ...provideIcons({
      lucideListPlus,
      lucideSearch,
      lucideCheck,
      lucideCog,
      lucideAlertTriangle,
      lucideCalendar,
      lucideCheckCircle,
      lucidePencil,
      lucideDownload,
      lucidePrinter,
      lucideSave,
      lucideUndo2,
      lucideRedo2,
      lucideX,
      lucideLoader2
    }),
    RosterPlannerService,
  ]
})
export class TkdRoster2Module { }
