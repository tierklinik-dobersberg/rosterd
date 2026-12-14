import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { lucideAlertTriangle, lucideInbox } from '@ng-icons/lucide';
import { Component, input } from "@angular/core"

export interface Filter {
  reset(): void;
  open(): void;
}

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'tkd-empty-table',
  standalone: true,
  templateUrl: './empty-table.component.html',
  providers: provideIcons({lucideAlertTriangle, lucideInbox}),
  imports: [
    HlmAlertImports,
    HlmButtonImports,
    NgIcon,
  ],
})
export class TkdEmptyTableComponent {
  readonly loading = input(false);
  readonly totalCount = input.required<number>()
  readonly filteredCount = input.required<number>();
  readonly filter = input<Filter | null>(null);
}
