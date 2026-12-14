/* eslint-disable @angular-eslint/directive-selector, @angular-eslint/no-input-rename -- cdk table element selectors and the `class` input alias (as used by spartan-ng) are intended */
import { CdkTableModule } from '@angular/cdk/table';
import { Directive, computed, input } from '@angular/core';
import { hlm } from '@spartan-ng/helm/utils';
import type { ClassValue } from 'clsx';

/**
 * Flex based table styles for CDK tables (cdk-table, cdk-row, ...).
 *
 * spartan-ng removed its table brain (brn-table) which rendered a flex based
 * CDK table. The new helm table only styles native <table> elements, so these
 * directives keep the previous (flex based) look and the per column classes.
 */
export const tableClasses = 'flex flex-col text-sm [&_cdk-row:last-child]:border-0';

export const headerRowClasses =
  'flex min-w-[100%] w-fit border-b border-border [&.cdk-table-sticky]:bg-background ' +
  '[&.cdk-table-sticky>*]:z-[101] [&.cdk-table-sticky]:before:z-0 [&.cdk-table-sticky]:before:block [&.cdk-table-sticky]:hover:before:bg-muted/50 [&.cdk-table-sticky]:before:absolute [&.cdk-table-sticky]:before:inset-0';

export const bodyRowClasses =
  'flex min-w-[100%] w-fit border-b border-border transition-[background-color] hover:bg-muted/50 [&:has([role=checkbox][aria-checked=true])]:bg-muted';

const thClasses = 'flex flex-none h-12 px-4 text-sm items-center font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0';
const tdClasses = 'flex flex-none p-4 items-center [&:has([role=checkbox])]:pr-0';

@Directive({
  selector: 'cdk-table[tkdTable]',
  host: { '[class]': '_computedClass()' },
})
export class TkdTableDirective {
  public readonly userClass = input<ClassValue>('', { alias: 'class' });
  protected readonly _computedClass = computed(() => hlm(tableClasses, this.userClass()));
}

@Directive({
  selector: 'cdk-header-row[tkdHeaderRow]',
  host: { '[class]': '_computedClass()' },
})
export class TkdHeaderRowDirective {
  public readonly userClass = input<ClassValue>('', { alias: 'class' });
  protected readonly _computedClass = computed(() => hlm(headerRowClasses, this.userClass()));
}

@Directive({
  selector: 'cdk-row[tkdRow]',
  host: { '[class]': '_computedClass()' },
})
export class TkdRowDirective {
  public readonly userClass = input<ClassValue>('', { alias: 'class' });
  protected readonly _computedClass = computed(() => hlm(bodyRowClasses, this.userClass()));
}

/** Header cell, the directive value holds the classes shared by all cells of the column. */
@Directive({
  selector: 'cdk-header-cell[tkdTh]',
  host: { '[class]': '_computedClass()' },
})
export class TkdThDirective {
  public readonly columnClass = input<ClassValue>('', { alias: 'tkdTh' });
  public readonly userClass = input<ClassValue>('', { alias: 'class' });
  protected readonly _computedClass = computed(() => hlm(thClasses, this.columnClass(), this.userClass()));
}

/** Body cell, the directive value holds the classes shared by all cells of the column. */
@Directive({
  selector: 'cdk-cell[tkdTd]',
  host: { '[class]': '_computedClass()' },
})
export class TkdTdDirective {
  public readonly columnClass = input<ClassValue>('', { alias: 'tkdTd' });
  public readonly userClass = input<ClassValue>('', { alias: 'class' });
  protected readonly _computedClass = computed(() => hlm(tdClasses, this.columnClass(), this.userClass()));
}

export const TkdTableImports = [
  CdkTableModule,
  TkdTableDirective,
  TkdHeaderRowDirective,
  TkdRowDirective,
  TkdThDirective,
  TkdTdDirective,
] as const;
