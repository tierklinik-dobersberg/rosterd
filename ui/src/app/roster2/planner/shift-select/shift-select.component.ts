import { HlmSheet } from '@spartan-ng/helm/sheet';
import { ChangeDetectionStrategy, Component, HostListener, ViewChild, computed, inject, input } from "@angular/core";
import { LayoutService } from "@tierklinik-dobersberg/angular/layout";
import { toDateString } from "../../../../utils";
import { RosterPlannerService, ShiftState } from "../planner.service";
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';

@Component({
  standalone: false,
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'tkd-shift-select',
  host: {
    // block element so w-full/padding apply when used as the select trigger content
    class: 'block',
  },
  templateUrl: './shift-select.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TkdShiftSelectComponent {
  private readonly _planningService = inject(RosterPlannerService);
  private readonly _layout = inject(LayoutService);

  @ViewChild(HlmSheet)
  protected _sheet!: HlmSheet;

  protected drop(dropEvent: CdkDragDrop<string>) {
    const shift = this.shift();
    const values = [...this.value()]

    moveItemInArray(values, dropEvent.previousIndex, dropEvent.currentIndex)

    this._planningService.setShiftAssignments(toDateString(shift.from), shift.uniqueId, values)
  }

  @HostListener('click', ['$event'])
  protected onHostClick(event: MouseEvent) {
    const user = this._planningService.selectedUser();

    if (user) {
      // a user is selected in the planner: toggle the assignment directly
      // and prevent the surrounding select (if any) from opening.
      event.preventDefault();
      event.stopImmediatePropagation();
      event.stopPropagation();

      this._planningService.toggleUserAssignment(user, toDateString(this.shift().from), this.shift().uniqueId);
    } else {
      if (!this._layout.lg() && !this._planningService.sessionState().readonly) {
        this._sheet.sideState.set('bottom');
        this._sheet.open();
      }
    }
  }

  protected onSheetUserClick(user: string) {
    this._planningService.toggleUserAssignment(user, toDateString(this.shift().from), this.shift().uniqueId);
  }

  public readonly shift = input.required<ShiftState>();

  protected readonly value = computed(() => this.shift().assignedUsers);

  protected readonly _color = computed(() => this.shift().color)
  protected readonly _displayName = computed(() => this.shift().displayName)
  protected readonly _name = computed(() => this.shift().name)
  protected readonly _staffCount = computed(() => this.shift().staffCount)
  protected readonly _profiles = computed(() => this._planningService.profiles());
  protected readonly _selectedUserConstraints = computed(() => {
    const user = this._planningService.selectedUser();
    const shift = this.shift();

    if (!user) {
      return [];
    }

    return shift.violations[user]?.violations || [];
  })
}
