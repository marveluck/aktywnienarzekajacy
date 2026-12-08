# Pobiera prognozę dla /pogoda/ z otwartych danych ECMWF (CC BY 4.0, użycie komercyjne dozwolone z podpisem:
# https://apps.ecmwf.int/datasets/licences/general/) i zapisuje ją do repozytorium:
#   src/dane/pogoda-prognoza.json  dzisiejsza prognoza na 15 dni (51 wariantów ENS, punkty 10 miast)
#   src/dane/pogoda-pomiary.json   co wyszło: najwyższa i najniższa temperatura minionych dób (do rozliczenia)
# Strona przy budowaniu czyta tylko te pliki i z niczym się nie łączy.
#
# Uruchomienie: python3 narzedzia/pogoda-ecmwf.py (codziennie robi to .github/workflows/pogoda.yml).
# Wymaga: pip install -r narzedzia/pogoda-wymagania.txt (eccodes czyta pliki GRIB).
#
# Jak to działa: pliki ECMWF mają po kilka GB na krok prognozy, więc z pliku .index bierzemy położenie
# tylko potrzebnych pól i pobieramy je zakresami bajtów (HTTP Range). Jeden przebieg to ok. 13 200 pól,
# razem ok. 5 GB. Pola czytamy w pamięci, zostawiamy wartości dla 10 punktów i od razu wyrzucamy.
# Gdy coś się nie uda, skrypt kończy się błędem i niczego nie zapisuje: strona zostaje przy wczorajszych danych.
from __future__ import annotations

import http.client
import json
import os
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlsplit

import eccodes
import numpy as np

REPO = Path(__file__).resolve().parent.parent
# POGODA_KATALOG, POGODA_DNI i POGODA_WARIANTY służą tylko do małej próby (inny katalog, mniej dni i wariantów).
KATALOG = Path(os.environ.get('POGODA_KATALOG', REPO / 'src/dane'))
PLIK_PROGNOZY = KATALOG / 'pogoda-prognoza.json'
PLIK_POMIAROW = KATALOG / 'pogoda-pomiary.json'

# Główny serwer ECMWF i jego oficjalna kopia na AWS (te same pliki i ścieżki).
BAZY = ['https://data.ecmwf.int/forecasts', 'https://ecmwf-forecasts.s3.eu-central-1.amazonaws.com']
WATKI = int(os.environ.get('POGODA_WATKI', '32'))

# Te same miasta co w src/lib/pogoda.ts. Wysokość: przybliżona wysokość centrum miasta (m n.p.m.),
# potrzebna do poprawki temperatury o różnicę wysokości między kratką modelu a miastem.
MIASTA = {
    'warszawa': (52.23, 21.01, 100),
    'krakow': (50.06, 19.94, 220),
    'lodz': (51.76, 19.46, 210),
    'wroclaw': (51.11, 17.04, 120),
    'poznan': (52.41, 16.93, 75),
    'gdansk': (54.35, 18.65, 10),
    'szczecin': (53.43, 14.55, 25),
    'bialystok': (53.13, 23.16, 140),
    'lublin': (51.25, 22.57, 200),
    'katowice': (50.26, 19.02, 280),
}
GRADIENT = 0.0065  # °C na metr: standardowy spadek temperatury z wysokością
DNI = int(os.environ.get('POGODA_DNI', '15'))
WARIANTY_PROBY = int(os.environ.get('POGODA_WARIANTY', '0'))  # 0 = wszystkie 50 zaburzonych
PROG_OPADU_MM = 1.0
# Śnieg w cm ≈ woda w mm × 0,7 (ta sama zasada co wcześniej), więc 1 cm śniegu ≈ 1,43 mm wody.
PROG_SNIEGU_MM = 1.0 / 0.7
NAJMNIEJ_WARIANTOW = min(45, WARIANTY_PROBY + 1) if WARIANTY_PROBY else 45


def log(*a):
    print(*a, file=sys.stderr, flush=True)


# ---------- Pobieranie: trwałe połączenia, po jednym na wątek ----------

_lokalne = threading.local()


def _polaczenie(host: str) -> http.client.HTTPSConnection:
    pol = getattr(_lokalne, 'pol', {})
    _lokalne.pol = pol
    if host not in pol:
        pol[host] = http.client.HTTPSConnection(host, timeout=60)
    return pol[host]


def pobierz(url: str, zakres: tuple[int, int] | None = None, prob: int = 4) -> bytes | None:
    """Zwraca treść albo None przy 404. Inne błędy ponawia, a po ostatniej próbie rzuca wyjątek."""
    u = urlsplit(url)
    naglowki = {'User-Agent': 'pogoda-aktywnienarzekajacy/1.0'}
    if zakres:
        naglowki['Range'] = f'bytes={zakres[0]}-{zakres[0] + zakres[1] - 1}'
    for proba in range(1, prob + 1):
        pol = _polaczenie(u.netloc)
        try:
            pol.request('GET', u.path, headers=naglowki)
            r = pol.getresponse()
            tresc = r.read()
            # Brak pliku: 404, a na kopii w AWS 403 (publiczny zasobnik nie zdradza, czego w nim nie ma).
            if r.status == 404 or (r.status == 403 and 'amazonaws' in u.netloc):
                return None
            if r.status not in (200, 206):
                raise OSError(f'HTTP {r.status}')
            if zakres and len(tresc) != zakres[1]:
                raise OSError(f'niepełny fragment: {len(tresc)} z {zakres[1]} B')
            return tresc
        except Exception as e:
            pol.close()
            _lokalne.pol.pop(u.netloc, None)
            if proba == prob:
                raise
            log(f'  ponawiam ({proba}): {u.path[-60:]}: {e}')
            time.sleep(2 * proba)
    return None


def adres(baza: str, run: datetime, strumien: str, krok: int) -> str:
    typ = 'ef' if strumien == 'enfo' else 'fc'
    d, h = run.strftime('%Y%m%d'), run.strftime('%H')
    return f'{baza}/{d}/{h}z/ifs/0p25/{strumien}/{d}{h}0000-{krok}h-{strumien}-{typ}'


def indeks(baza: str, run: datetime, strumien: str, krok: int) -> list[dict] | None:
    tresc = pobierz(adres(baza, run, strumien, krok) + '.index')
    if tresc is None:
        return None
    return [json.loads(l) for l in tresc.decode().splitlines() if l.strip()]


# ---------- Siatka i punkty ----------

_punkty: dict[str, int] | None = None


def punkty_miast(h) -> dict[str, int]:
    """Numer najbliższego punktu siatki dla każdego miasta (siatka 0,25° od 90°N i 0°E, rzędami na południe)."""
    global _punkty
    if _punkty is None:
        ni = eccodes.codes_get(h, 'Ni')
        la0 = eccodes.codes_get(h, 'latitudeOfFirstGridPointInDegrees')
        lo0 = eccodes.codes_get(h, 'longitudeOfFirstGridPointInDegrees')
        dx = eccodes.codes_get(h, 'iDirectionIncrementInDegrees')
        if eccodes.codes_get(h, 'jScansPositively') != 0 or eccodes.codes_get(h, 'iScansNegatively') != 0:
            raise RuntimeError('nieoczekiwany układ siatki')
        _punkty = {
            m: round((la0 - lat) / dx) * ni + round(((lon - lo0) % 360) / dx) for m, (lat, lon, _) in MIASTA.items()
        }
    return _punkty


def wartosci(grib: bytes) -> dict[str, float]:
    h = eccodes.codes_new_from_message(grib)
    try:
        v = eccodes.codes_get_values(h)
        return {m: float(v[i]) for m, i in punkty_miast(h).items()}
    finally:
        eccodes.codes_release(h)


def pobierz_pola(zadania: list[tuple[str, dict, tuple]]) -> dict[tuple, dict[str, float]]:
    """zadania: (adres .grib2, rekord z .index, klucz). Wynik: klucz -> {miasto: wartość}."""
    wynik: dict[tuple, dict[str, float]] = {}
    bajty = 0
    t0 = time.time()
    with ThreadPoolExecutor(WATKI) as pula:
        przyszle = {
            pula.submit(pobierz, url, (r['_offset'], r['_length'])): klucz for url, r, klucz in zadania
        }
        for n, p in enumerate(as_completed(przyszle), 1):
            tresc = p.result()
            if tresc is None:
                raise RuntimeError(f'brak pola {przyszle[p]}')
            bajty += len(tresc)
            wynik[przyszle[p]] = wartosci(tresc)
            if n % 1000 == 0 or n == len(zadania):
                log(f'  {n}/{len(zadania)} pól, {bajty / 1e9:.2f} GB, {time.time() - t0:.0f} s')
    return wynik


# ---------- Który przebieg ----------

def najnowszy_run(teraz: datetime) -> tuple[str, datetime]:
    """Najświeższy przebieg 00 albo 12 UTC, który ma już komplet (ostatni krok 360 h)."""
    start = teraz.replace(minute=0, second=0, microsecond=0, hour=12 if teraz.hour >= 12 else 0)
    for i in range(6):
        run = start - timedelta(hours=12 * i)
        for baza in BAZY:
            if pobierz(adres(baza, run, 'enfo', 360) + '.index') and pobierz(adres(baza, run, 'oper', 360) + '.index'):
                return baza, run
    raise RuntimeError('brak kompletnego przebiegu z ostatnich 3 dni')


# ---------- Prognoza ----------

def kroki_temperatury(od: int) -> list[tuple[int, str]]:
    """Kroki i pola, które razem pokrywają dobę od kroku `od` do `od + 24` (3-godzinne do 144 h, potem 6-godzinne)."""
    kroki = []
    s = od
    while s < od + 24:
        if s + 3 <= 144:
            s += 3
            kroki.append((s, '3'))
        else:
            s += 6
            kroki.append((s, '6'))
    return kroki


def percentyl(v: list[float], p: float) -> float:
    return float(np.percentile(v, p * 100))  # liniowo, jak percentyl() w src/lib/pogoda.ts


def widelki(v: list[float]) -> dict:
    return {
        'min': round(min(v), 1),
        'p10': round(percentyl(v, 0.1), 1),
        'srodek': round(percentyl(v, 0.5), 1),
        'p90': round(percentyl(v, 0.9), 1),
        'max': round(max(v), 1),
    }


def prognoza(baza: str, run: datetime) -> dict:
    # Pełne doby UTC od pierwszej północy po starcie przebiegu.
    przesuniecie = (24 - run.hour) % 24
    doby = [przesuniecie + 24 * k for k in range(DNI) if przesuniecie + 24 * k + 24 <= 360]

    potrzebne: dict[int, set[str]] = {}

    def chce(krok: int, pole: str):
        potrzebne.setdefault(krok, set()).add(pole)

    for od in doby:
        for krok, okres in kroki_temperatury(od):
            chce(krok, f'mx2t{okres}')
            chce(krok, f'mn2t{okres}')
        for krok in (od, od + 24):
            if krok > 0:
                chce(krok, 'tp')
                chce(krok, 'sf')
        for krok in (od, od + 6, od + 12, od + 18):
            chce(krok, 'tcc')
    chce(0, 'z')  # wysokość terenu modelu (geopotencjał), tylko w przebiegu kontrolnym

    log(f'Przebieg {run:%Y-%m-%d %H} UTC, {len(potrzebne)} kroków: czytam pliki .index')
    zadania = []

    def z_indeksu(args):
        krok, strumien = args
        rek = indeks(baza, run, strumien, krok)
        if rek is None:
            raise RuntimeError(f'brak indeksu {strumien} {krok} h')
        url = adres(baza, run, strumien, krok) + '.grib2'
        typ = 'pf' if strumien == 'enfo' else 'fc'
        return [
            (url, r, (r['param'], krok, r.get('number', '0') if strumien == 'enfo' else 'k'))
            for r in rek
            if r['param'] in potrzebne[krok] and r['type'] == typ and r.get('levtype') == 'sfc'
            and not (WARIANTY_PROBY and strumien == 'enfo' and int(r.get('number', 0)) > WARIANTY_PROBY)
        ]

    with ThreadPoolExecutor(16) as pula:
        for lista in pula.map(z_indeksu, [(k, s) for k in potrzebne for s in ('enfo', 'oper')]):
            zadania.extend(lista)

    pola = pobierz_pola(zadania)
    wysokosc_modelu = {m: round(v / 9.80665) for m, v in pola[('z', 0, 'k')].items()}
    poprawka = {m: GRADIENT * (wysokosc_modelu[m] - MIASTA[m][2]) for m in MIASTA}
    warianty = sorted({w for (_, _, w) in pola if w != 'k'}) + ['k']

    def pole(param, krok, w, m):
        if param in ('tp', 'sf') and krok == 0:
            return 0.0
        x = pola.get((param, krok, w))
        return None if x is None else x[m]

    dni: dict[str, list] = {m: [] for m in MIASTA}
    for od in doby:
        data = (run + timedelta(hours=od)).strftime('%Y-%m-%d')
        for m in MIASTA:
            maks, mini, opad, snieg, chmury = [], [], [], [], []
            for w in warianty:
                kroki = kroki_temperatury(od)
                mx = [pole(f'mx2t{o}', k, w, m) for k, o in kroki]
                mn = [pole(f'mn2t{o}', k, w, m) for k, o in kroki]
                if None in mx or None in mn:
                    continue
                maks.append(max(mx) - 273.15 + poprawka[m])
                mini.append(min(mn) - 273.15 + poprawka[m])
                tp = [pole('tp', k, w, m) for k in (od, od + 24)]
                sf = [pole('sf', k, w, m) for k in (od, od + 24)]
                if None not in tp:
                    opad.append((tp[1] - tp[0]) * 1000)
                if None not in sf:
                    snieg.append((sf[1] - sf[0]) * 1000)
                tcc = [pole('tcc', k, w, m) for k in (od, od + 6, od + 12, od + 18)]
                if None not in tcc:
                    sr = sum(tcc) / len(tcc)
                    chmury.append(sr * 100 if sr <= 1.0001 else sr)
            if len(maks) < NAJMNIEJ_WARIANTOW:
                raise RuntimeError(f'{m} {data}: tylko {len(maks)} wariantów temperatury')
            udzial = lambda v, prog: round(sum(x >= prog for x in v) / len(v) * 100) if len(v) >= NAJMNIEJ_WARIANTOW else None
            dni[m].append({
                'data': data,
                'dzien': widelki(maks),
                'noc': widelki(mini),
                'opad': udzial(opad, PROG_OPADU_MM),
                'snieg': udzial(snieg, PROG_SNIEGU_MM),
                'chmury': round(percentyl(chmury, 0.5)) if len(chmury) >= NAJMNIEJ_WARIANTOW else None,
            })
    return {
        'przebieg': run.strftime('%Y-%m-%dT%H:%MZ'),
        'warianty': len(warianty),
        'wysokosc_kratki': wysokosc_modelu,
        'dni': dni,
    }


# ---------- Pomiary: co wyszło ----------

def pomiar_doby(baza: str, doba: datetime, z_kratki: dict[str, float]) -> dict[str, list[float]] | None:
    """Najwyższa i najniższa temperatura doby UTC z pierwszych 6 godzin przebiegów 00, 06, 12 i 18 UTC
    (najbliższe pomiarom, co daje model). None, gdy któregoś przebiegu już albo jeszcze nie ma."""
    zadania = []
    for godz in (0, 6, 12, 18):
        run = doba + timedelta(hours=godz)
        for krok in (3, 6):
            rek = indeks(baza, run, 'oper', krok)
            if rek is None:
                return None
            url = adres(baza, run, 'oper', krok) + '.grib2'
            zadania += [(url, r, (r['param'], godz, krok)) for r in rek if r['param'] in ('mx2t3', 'mn2t3') and r['type'] == 'fc']
    if len(zadania) != 16:
        return None
    pola = pobierz_pola(zadania)
    wynik = {}
    for m in MIASTA:
        poprawka = GRADIENT * (z_kratki[m] - MIASTA[m][2])
        mx = max(v[m] for (p, _, _), v in pola.items() if p == 'mx2t3')
        mn = min(v[m] for (p, _, _), v in pola.items() if p == 'mn2t3')
        wynik[m] = [round(mx - 273.15 + poprawka, 1), round(mn - 273.15 + poprawka, 1)]
    return wynik


def _obiekt_liniami(dane: dict, glebiej: tuple = ()) -> str:
    """Każdy klucz w osobnej linii; klucze z `glebiej` rozpisane tak samo o poziom niżej."""
    zwarty = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
    linie = [
        f'{zwarty(k)}:{_obiekt_liniami(v) if k in glebiej and isinstance(v, dict) else zwarty(v)}' for k, v in dane.items()
    ]
    return '{\n' + ',\n'.join(linie) + '\n}'


def zapisz_json_liniami(plik: Path, dane: dict, glebiej: tuple = ()):
    """Mały plik i czytelna historia zmian: jedna doba albo jedno miasto w jednej linii."""
    tymczasowy = plik.with_suffix('.tmp')
    tymczasowy.write_text(_obiekt_liniami(dane, glebiej) + '\n', encoding='utf-8')
    json.loads(tymczasowy.read_text(encoding='utf-8'))  # zapisany plik musi się dać przeczytać
    tymczasowy.replace(plik)


def main():
    teraz = datetime.now(timezone.utc)
    baza, run = najnowszy_run(teraz)
    t0 = time.time()
    # Gdy główny serwer zawiedzie w trakcie, jeszcze raz z kopii (i odwrotnie).
    kolejnosc = [baza] + [b for b in BAZY if b != baza]
    for nr, b in enumerate(kolejnosc):
        try:
            p = prognoza(b, run)
            baza = b
            break
        except Exception as e:
            if nr == len(kolejnosc) - 1:
                raise
            log(f'{urlsplit(b).netloc} zawiódł ({e}), próbuję kopii')
    z_kratki = p['wysokosc_kratki']
    wynik = {
        'zrodlo': 'Based on data and products of the European Centre for Medium-Range Weather Forecasts (ECMWF), '
        'CC BY 4.0, https://www.ecmwf.int. Przetworzone: punkty 10 miast, poprawka na wysokość, widełki i szanse z wariantów.',
        'pobrano': teraz.strftime('%Y-%m-%dT%H:%M:%SZ'),
        **p,
    }
    PLIK_PROGNOZY.parent.mkdir(parents=True, exist_ok=True)
    zapisz_json_liniami(PLIK_PROGNOZY, wynik, glebiej=('dni',))
    log(f'Zapisano prognozę z przebiegu {p["przebieg"]} ({p["warianty"]} wariantów) w {time.time() - t0:.0f} s')

    # Pomiary dla minionych dób, których jeszcze nie ma (serwer trzyma tylko ok. 3 ostatnie doby).
    try:
        pomiary = json.loads(PLIK_POMIAROW.read_text(encoding='utf-8'))
    except FileNotFoundError:
        pomiary = {}
    dzis = teraz.replace(hour=0, minute=0, second=0, microsecond=0)
    for ile in (3, 2, 1):
        doba = dzis - timedelta(days=ile)
        klucz = doba.strftime('%Y-%m-%d')
        if klucz in pomiary:
            continue
        try:
            wynik_doby = pomiar_doby(baza, doba, z_kratki)
        except Exception as e:
            log(f'Pomiar {klucz}: {e}')
            wynik_doby = None
        if wynik_doby:
            pomiary[klucz] = wynik_doby
            log(f'Zapisano pomiar doby {klucz}')
        else:
            log(f'Pomiar {klucz}: brak kompletu przebiegów, pomijam')
    zapisz_json_liniami(PLIK_POMIAROW, dict(sorted(pomiary.items())))


if __name__ == '__main__':
    main()
