import rss from '@astrojs/rss';
import { pobierzWpisy } from '../lib/wpisy';
import { NAZWA, OPIS } from '../ustawienia';

export async function GET(context) {
	const wpisy = await pobierzWpisy();
	return rss({
		title: NAZWA,
		description: OPIS,
		site: context.site,
		customData: '<language>pl-pl</language>',
		items: wpisy.map((w) => ({
			title: w.data.tytul,
			description: w.data.zajawka,
			pubDate: w.data.data,
			link: `/wpisy/${w.id}/`,
		})),
	});
}
