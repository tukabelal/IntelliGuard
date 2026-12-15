// Every cache key the app uses, in one place.
//
// `suspects` is the list key, and a single record lives under it, so
// invalidating `suspects` refreshes both the table and any open detail.

export const queryKeys = {
  suspects: ["suspects"],
  suspect: (id) => ["suspects", String(id)],
  officers: ["officers"],
  officer: (id) => ["officers", String(id)],
};
