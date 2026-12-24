// Polska typografia: jednoliterowe słowa („i”, „w”, „z”, „o”, „u”, „a”) nie zostają same na końcu wiersza,
// a liczba nie odrywa się od miesiąca ani od „proc.”, „mln”, „zł” i podobnych. Robi to twarda spacja wstawiana przy budowaniu strony,
// więc w plikach wpisów piszesz zwykłe spacje.

const TWARDA = '\u00a0';

/** Wstawia twarde spacje po jednoliterowych słowach i przed jednostkami po liczbie. */
export function twardeSpacje(tekst) {
	return tekst
		.replace(/(?<=^|[\s(„«"\u00a0])([aiouwz]) (?=\S)/gi, `$1${TWARDA}`)
		.replace(/(?<![\d,.])\d{1,3}(?: \d{3})+(?!\d)/g, (liczba) => liczba.replaceAll(' ', TWARDA))
		.replace(/(?<!\d)(\d{1,2}) (?=(?:stycznia|lutego|marca|kwietnia|maja|czerwca|lipca|sierpnia|września|października|listopada|grudnia)(?!\p{L}))/gu, `$1${TWARDA}`)
		.replace(/(\d) (?=(?:proc\.|tys\.|mln|mld|zł|euro|MWh|km|r\.)(?![\p{L}\d]))/gu, `$1${TWARDA}`)
		.replace(/(?<=\d\u00a0(?:tys\.|mln|mld)) (?=(?:zł|euro)(?!\p{L}))/gu, TWARDA);
}

/** Wtyczka dla procesora Markdown: to samo w treści wpisów i stron. */
export const wtyczkaTypografia = {
	name: 'typografia',
	text(wezel) {
		const value = twardeSpacje(wezel.value);
		if (value !== wezel.value) return { type: 'text', value };
	},
};
