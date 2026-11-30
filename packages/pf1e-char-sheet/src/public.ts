// The types other mods use with the sheet's API (USAGE.md). Type-only: at runtime the sheet is a mod of
// its own that PlanarAlly loads, reached through `api.getModApi`, so importing anything but types from
// this package fails to build.

export type { Pf1eSheetApi } from "./modapi";
export type { SheetNames } from "./customdata";
export type { RuleKind } from "./rules";
export type * from "./data";

/** The sheet's mod tag, for `api.getModApi<Pf1eSheetApi>(...)`. */
export type Pf1eSheetModTag = "pf1e-sheet";
