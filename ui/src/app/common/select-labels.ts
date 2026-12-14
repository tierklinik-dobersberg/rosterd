import { Profile } from '@tierklinik-dobersberg/apis/idm/v1';

/**
 * Creates an `itemToString` function for hlm-select / hlm-select-multiple.
 *
 * The spartan-ng select only renders the stringified value of the selection
 * (it does not use the content of the selected item anymore) so we need to map
 * values (like user IDs) back to a human readable label.
 * For hlm-select-multiple the function receives the whole array of values.
 */
export function selectLabels<T>(lookup: (value: T) => string | null | undefined): (value: T | T[]) => string {
  return (value: T | T[]) =>
    (Array.isArray(value) ? value : [value])
      .map(item => lookup(item) ?? String(item))
      .join(', ');
}

/** Creates an `itemToString` function that displays user IDs using the profile display name. */
export function profileSelectLabels(profiles: () => Profile[] | null | undefined) {
  return selectLabels<string>(id => {
    const profile = (profiles() || []).find(p => p.user?.id === id);

    return profile?.user?.displayName || profile?.user?.username || id;
  });
}
