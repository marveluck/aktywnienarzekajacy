// Krótkie nazwy stron sprawy: do uwag „Zyskać mogą …” na listach wpisów.
import type { Wpis } from './wpisy';

/** „Rząd (Ministerstwo Zdrowia)” → „Rząd” */
export const krotko = (kto: string) => kto.replace(/\s*\([^)]*\)/g, '').trim();

/** Kto w tej sprawie ma interes: gracze z pola `gracze`, a bez nich krótkie nazwy stron. */
export const ktoMaInteres = (w: Wpis) => [
	...new Set(w.data.interesy.flatMap((s) => (s.gracze?.length ? s.gracze : [krotko(s.kto)]))),
];
