"""Günlük veri güncelleme: sonuçları indirir, modeli eğitir, tahminleri
ve başarı istatistiklerini data/app.json dosyasına yazar.

Kaynak: football-data.co.uk (ücretsiz CSV dosyaları).
Yerel deneme için: python scripts/update.py --local test_data
"""
from __future__ import annotations

import argparse
import io
import json
import math
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

import numpy as np
import pandas as pd
import requests

sys.path.insert(0, str(Path(__file__).parent))
from model import fit, markets  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
BASE = "https://www.football-data.co.uk"
TR_TZ = timezone(timedelta(hours=3))
UK_OFFSET_NOTE = "Saatler İngiltere saatinden Türkiye saatine çevrilir"

LEAGUES = {
    "T1": {"name": "Süper Lig", "country": "Türkiye", "flag": "🇹🇷", "order": 1},
    "E0": {"name": "Premier Lig", "country": "İngiltere", "flag": "🏴", "order": 2},
    "SP1": {"name": "La Liga", "country": "İspanya", "flag": "🇪🇸", "order": 3},
    "I1": {"name": "Serie A", "country": "İtalya", "flag": "🇮🇹", "order": 4},
    "D1": {"name": "Bundesliga", "country": "Almanya", "flag": "🇩🇪", "order": 5},
    "F1": {"name": "Ligue 1", "country": "Fransa", "flag": "🇫🇷", "order": 6},
}

TR_NAMES = {
    "Fenerbahce": "Fenerbahçe", "Besiktas": "Beşiktaş", "Buyuksehyr": "Başakşehir",
    "Basaksehir": "Başakşehir", "Goztep": "Göztepe", "Goztepe": "Göztepe",
    "Kasimpasa": "Kasımpaşa", "Karagumruk": "Karagümrük", "Eyupspor": "Eyüpspor",
    "Genclerbirligi": "Gençlerbirliği", "Rizespor": "Çaykur Rizespor",
    "Ad. Demirspor": "Adana Demirspor", "Gaziantep": "Gaziantep FK",
    "Ankaragucu": "Ankaragücü", "Corum": "Çorum FK", "Bandirmaspor": "Bandırmaspor", "Istanbulspor": "İstanbulspor",
    "Erzurumspor": "Erzurumspor FK", "Umraniyespor": "Ümraniyespor",
    "Bodrumspor": "Bodrumspor", "Pendikspor": "Pendikspor",
}

HALF_LIFE_DAYS = 180  # Eski maçların ağırlığı her 180 günde yarıya iner


def season_codes(today: datetime) -> list[str]:
    y = today.year % 100
    start = y if today.month >= 7 else y - 1
    cur = f"{start:02d}{(start + 1) % 100:02d}"
    prev = f"{(start - 1) % 100:02d}{start:02d}"
    return [prev, cur]


def read_csv_bytes(raw: bytes) -> pd.DataFrame:
    for enc in ("utf-8-sig", "latin-1"):
        try:
            return pd.read_csv(io.BytesIO(raw), encoding=enc, on_bad_lines="skip")
        except UnicodeDecodeError:
            continue
    raise ValueError("CSV okunamadı")


def fetch(url: str, local: Path | None, name: str) -> pd.DataFrame | None:
    try:
        if local:
            p = local / name
            return read_csv_bytes(p.read_bytes()) if p.exists() else None
        r = requests.get(url, timeout=60, headers={"User-Agent": "mac-tahmin/1.0"})
        if r.status_code != 200 or len(r.content) < 50:
            return None
        return read_csv_bytes(r.content)
    except Exception as e:  # noqa: BLE001
        print(f"  ! {url}: {e}")
        return None


def parse_dates(df: pd.DataFrame) -> pd.Series:
    d = pd.to_datetime(df["Date"], format="%d/%m/%Y", errors="coerce")
    d2 = pd.to_datetime(df["Date"], format="%d/%m/%y", errors="coerce")
    return d.fillna(d2)


def tr_name(team: str) -> str:
    return TR_NAMES.get(team, team)


def kickoff_tr(date: pd.Timestamp, time_str) -> str:
    """football-data saatleri İngiltere saatidir; Türkiye saatine çevir."""
    hh, mm = 12, 0
    if isinstance(time_str, str) and ":" in time_str:
        hh, mm = (int(x) for x in time_str.split(":")[:2])
    # İngiltere: Mart sonu - Ekim sonu UTC+1, diğer zamanlar UTC+0
    y = date.year
    bst_start = max(pd.Timestamp(y, 3, d) for d in range(25, 32) if pd.Timestamp(y, 3, d).weekday() == 6)
    bst_end = max(pd.Timestamp(y, 10, d) for d in range(25, 32) if pd.Timestamp(y, 10, d).weekday() == 6)
    uk_off = 1 if bst_start <= date < bst_end else 0
    utc = datetime(date.year, date.month, date.day, hh, mm, tzinfo=timezone.utc) - timedelta(hours=uk_off)
    return utc.astimezone(TR_TZ).isoformat()


def form_and_stats(res: pd.DataFrame, team: str) -> dict:
    hm = res[res.HomeTeam == team]
    am = res[res.AwayTeam == team]
    games = pd.concat([
        pd.DataFrame({"date": hm.dt, "gf": hm.FTHG, "ga": hm.FTAG, "opp": hm.AwayTeam, "venue": "E"}),
        pd.DataFrame({"date": am.dt, "gf": am.FTAG, "ga": am.FTHG, "opp": am.HomeTeam, "venue": "D"}),
    ]).sort_values("date")
    last = games.tail(5)
    form = ["G" if r.gf > r.ga else "B" if r.gf == r.ga else "M" for r in last.itertuples()]
    last_matches = [
        {"date": r.date.strftime("%Y-%m-%d"), "opp": tr_name(r.opp), "venue": r.venue,
         "score": f"{int(r.gf)}-{int(r.ga)}"}
        for r in last.iloc[::-1].itertuples()
    ]
    n = len(games)
    return {
        "form": form,
        "lastMatches": last_matches,
        "played": n,
        "goalsForAvg": round(float(games.gf.mean()), 2) if n else 0,
        "goalsAgainstAvg": round(float(games.ga.mean()), 2) if n else 0,
        "homeGoalsAvg": round(float(hm.FTHG.mean()), 2) if len(hm) else 0,
        "awayGoalsAvg": round(float(am.FTAG.mean()), 2) if len(am) else 0,
        "cleanSheetPct": round(float((games.ga == 0).mean()) * 100) if n else 0,
        "over25Pct": round(float(((games.gf + games.ga) > 2.5).mean()) * 100) if n else 0,
        "bttsPct": round(float(((games.gf > 0) & (games.ga > 0)).mean()) * 100) if n else 0,
    }


def standings(res: pd.DataFrame) -> list[dict]:
    table: dict[str, dict] = {}
    for r in res.itertuples():
        for team, gf, ga in ((r.HomeTeam, r.FTHG, r.FTAG), (r.AwayTeam, r.FTAG, r.FTHG)):
            t = table.setdefault(team, {"team": tr_name(team), "key": team, "p": 0, "w": 0, "d": 0, "l": 0, "gf": 0, "ga": 0, "pts": 0})
            t["p"] += 1
            t["gf"] += int(gf)
            t["ga"] += int(ga)
            if gf > ga:
                t["w"] += 1
                t["pts"] += 3
            elif gf == ga:
                t["d"] += 1
                t["pts"] += 1
            else:
                t["l"] += 1
    rows = sorted(table.values(), key=lambda t: (-t["pts"], -(t["gf"] - t["ga"]), -t["gf"], t["team"]))
    for i, t in enumerate(rows, 1):
        t["pos"] = i
        t["gd"] = t["gf"] - t["ga"]
    return rows


def h2h(allres: pd.DataFrame, home: str, away: str) -> list[dict]:
    m = allres[((allres.HomeTeam == home) & (allres.AwayTeam == away)) |
               ((allres.HomeTeam == away) & (allres.AwayTeam == home))].sort_values("dt").tail(5)
    return [{"date": r.dt.strftime("%Y-%m-%d"), "home": tr_name(r.HomeTeam), "away": tr_name(r.AwayTeam),
             "score": f"{int(r.FTHG)}-{int(r.FTAG)}"} for r in m.iloc[::-1].itertuples()]


def pick_1x2(mk: dict) -> str:
    return max((("1", mk["pHome"]), ("X", mk["pDraw"]), ("2", mk["pAway"])), key=lambda x: x[1])[0]


def analysis_text(home: str, away: str, mk: dict, xg: tuple[float, float],
                  hs: dict, as_: dict, hpos, apos) -> list[str]:
    """Rakamlardan Türkçe yorum cümleleri üretir."""
    out = []
    pick = pick_1x2(mk)
    best = max(mk["pHome"], mk["pDraw"], mk["pAway"])
    if pick == "1":
        lead = f"Model, ev sahibi {home} takımını %{round(mk['pHome']*100)} ihtimalle favori görüyor."
    elif pick == "2":
        lead = f"Model, deplasmandaki {away} takımını %{round(mk['pAway']*100)} ihtimalle favori görüyor."
    else:
        lead = f"Model bu maçta beraberliği en olası sonuç olarak görüyor (%{round(mk['pDraw']*100)})."
    if best < 0.45:
        lead += " Ancak oranlar birbirine yakın, sürpriz ihtimali yüksek."
    out.append(lead)
    out.append(f"Beklenen gol: {home} {xg[0]:.2f} – {xg[1]:.2f} {away}. En olası skor {mk['topScores'][0]['score']}.")
    if hpos and apos:
        out.append(f"Puan durumunda {home} {hpos}., {away} {apos}. sırada.")
    hw = hs["form"].count("G")
    aw = as_["form"].count("G")
    if hs["form"] and as_["form"]:
        out.append(f"Son {len(hs['form'])} maçta {home} {hw} galibiyet, {away} son {len(as_['form'])} maçta {aw} galibiyet aldı.")
    if mk["over25"] >= 0.58:
        out.append(f"Gollü bir maç bekleniyor: 2.5 üst ihtimali %{round(mk['over25']*100)}.")
    elif mk["over25"] <= 0.42:
        out.append(f"Az gollü bir maç bekleniyor: 2.5 alt ihtimali %{round((1-mk['over25'])*100)}.")
    if mk["btts"] >= 0.58:
        out.append(f"İki takımın da gol atma ihtimali yüksek (%{round(mk['btts']*100)}).")
    if as_["cleanSheetPct"] >= 40:
        out.append(f"{away} gol yemeden bitirdiği maç oranı: %{as_['cleanSheetPct']}.")
    if hs["cleanSheetPct"] >= 40:
        out.append(f"{home} gol yemeden bitirdiği maç oranı: %{hs['cleanSheetPct']}.")
    return out


def confidence(mk: dict) -> int:
    """0-100 arası güven puanı: en yüksek 1X2 olasılığına göre."""
    best = max(mk["pHome"], mk["pDraw"], mk["pAway"])
    return int(round(min(max((best - 0.33) / (0.80 - 0.33), 0), 1) * 100))


def settle(history: dict, allres: dict[str, pd.DataFrame]) -> None:
    for mid, h in history.items():
        if h.get("result"):
            continue
        res = allres.get(h["league"])
        if res is None:
            continue
        d = pd.Timestamp(h["date"])
        m = res[(res.HomeTeam == h["homeKey"]) & (res.AwayTeam == h["awayKey"]) &
                ((res.dt - d).abs() <= pd.Timedelta(days=3))]
        if len(m):
            r = m.iloc[0]
            hg, ag = int(r.FTHG), int(r.FTAG)
            actual = "1" if hg > ag else "X" if hg == ag else "2"
            h["result"] = f"{hg}-{ag}"
            h["hit1x2"] = h["pick"] == actual
            h["hitOU"] = (h["over25"] >= 0.5) == (hg + ag > 2.5)
            h["hitBTTS"] = (h["btts"] >= 0.5) == (hg > 0 and ag > 0)


def accuracy(history: dict, now: datetime) -> dict:
    settled = [h for h in history.values() if h.get("result")]
    settled.sort(key=lambda h: h["date"], reverse=True)

    def rate(items, key):
        return round(100 * sum(1 for h in items if h[key]) / len(items)) if items else None

    cutoff = (now - timedelta(days=30)).strftime("%Y-%m-%d")
    last30 = [h for h in settled if h["date"] >= cutoff]
    hi_conf = [h for h in settled if h["confidence"] >= 50]
    by_league = {}
    for code in LEAGUES:
        items = [h for h in settled if h["league"] == code]
        if items:
            by_league[code] = {"n": len(items), "pct1x2": rate(items, "hit1x2")}
    return {
        "total": len(settled),
        "pct1x2": rate(settled, "hit1x2"),
        "pctOU": rate(settled, "hitOU"),
        "pctBTTS": rate(settled, "hitBTTS"),
        "last30": {"n": len(last30), "pct1x2": rate(last30, "hit1x2"), "pctOU": rate(last30, "hitOU")},
        "highConfidence": {"n": len(hi_conf), "pct1x2": rate(hi_conf, "hit1x2")},
        "byLeague": by_league,
        "recent": [
            {k: h[k] for k in ("league", "date", "home", "away", "pick", "result", "hit1x2", "hitOU", "over25", "confidence")}
            for h in settled[:60]
        ],
    }


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--local", type=Path, help="CSV dosyalarının olduğu klasör (deneme için)")
    ap.add_argument("--today", help="YYYY-MM-DD (deneme için)")
    args = ap.parse_args()

    now = datetime.now(TR_TZ)
    if args.today:
        now = datetime.fromisoformat(args.today).replace(tzinfo=TR_TZ)
    today = pd.Timestamp(now.date())
    DATA.mkdir(exist_ok=True)

    hist_path = DATA / "history.json"
    history = json.loads(hist_path.read_text()) if hist_path.exists() else {}

    fixtures = fetch(f"{BASE}/fixtures.csv", args.local, "fixtures.csv")
    if fixtures is not None and len(fixtures):
        fixtures["dt"] = parse_dates(fixtures)
    allres: dict[str, pd.DataFrame] = {}
    out_leagues, out_matches = {}, []
    debug: dict = {}

    for code, meta in LEAGUES.items():
        print(f"== {meta['name']}")
        frames = []
        seasons = season_codes(now)
        for i, s in enumerate(seasons):
            df = fetch(f"{BASE}/mmz4281/{s}/{code}.csv", args.local, f"{s}_{code}.csv")
            if df is None or "FTHG" not in df:
                print(f"  sezon {s}: veri yok")
                continue
            df = df.dropna(subset=["HomeTeam", "AwayTeam", "FTHG", "FTAG"]).copy()
            df["dt"] = parse_dates(df)
            df["season"] = s
            df["current"] = i == len(seasons) - 1
            frames.append(df)
            print(f"  sezon {s}: {len(df)} maç")
        if not frames:
            continue
        res = pd.concat(frames, ignore_index=True).dropna(subset=["dt"])
        res = res[res.dt <= today + pd.Timedelta(days=1)]
        res["FTHG"] = res.FTHG.astype(int)
        res["FTAG"] = res.FTAG.astype(int)
        allres[code] = res
        cur = res[res.current]
        if not len(cur):  # sezon başı: geçen sezonu göster
            cur = res[res.season == res.season.max()]

        teams = sorted(set(res.HomeTeam) | set(res.AwayTeam))
        idx = {t: i for i, t in enumerate(teams)}
        age = (today - res.dt).dt.days.clip(lower=0).to_numpy()
        w = np.power(0.5, age / HALF_LIFE_DAYS)
        model = fit(res.HomeTeam.map(idx), res.AwayTeam.map(idx), res.FTHG, res.FTAG, w, teams)

        debug[code] = {"home": model.home_adv, "rho": model.rho,
                       "teams": {t: [round(model.attack[t], 3), round(model.defence[t], 3)] for t in teams}}
        table = standings(cur)
        pos = {t["key"]: t["pos"] for t in table}
        out_leagues[code] = {**meta, "code": code, "standings": table,
                             "homeAdvantage": round(math.exp(model.home_adv), 2)}

        if fixtures is None or "Div" not in fixtures:
            continue
        fx = fixtures[(fixtures.Div == code) & (fixtures.dt >= today - pd.Timedelta(days=1))]
        played = set(zip(res.HomeTeam, res.AwayTeam, res.dt.dt.strftime("%Y-%m-%d")))
        for r in fx.itertuples():
            home, away = r.HomeTeam, r.AwayTeam
            if (home, away, r.dt.strftime("%Y-%m-%d")) in played:
                continue
            m = model.score_matrix(home, away)
            mk = markets(m)
            xg = model.expected_goals(home, away)
            hs = form_and_stats(cur[(cur.HomeTeam == home) | (cur.AwayTeam == home)], home)
            as_ = form_and_stats(cur[(cur.HomeTeam == away) | (cur.AwayTeam == away)], away)
            date = r.dt.strftime("%Y-%m-%d")
            mid = f"{code}-{date}-{home}-{away}".replace(" ", "_")
            conf = confidence(mk)
            match = {
                "id": mid, "league": code, "date": date,
                "kickoff": kickoff_tr(r.dt, getattr(r, "Time", None)),
                "home": tr_name(home), "away": tr_name(away),
                "homePos": pos.get(home), "awayPos": pos.get(away),
                "xgHome": round(xg[0], 2), "xgAway": round(xg[1], 2),
                "pick": pick_1x2(mk), "confidence": conf,
                **mk,
                "homeStats": hs, "awayStats": as_,
                "h2h": h2h(res, home, away),
                "analysis": analysis_text(tr_name(home), tr_name(away), mk, xg, hs, as_, pos.get(home), pos.get(away)),
                "newTeam": [tr_name(t) for t in (home, away) if t not in idx],
            }
            out_matches.append(match)
            # Maç başlamadan önceki son tahmini sakla
            if not history.get(mid, {}).get("result"):
                history[mid] = {
                    "league": code, "date": date, "homeKey": home, "awayKey": away,
                    "home": tr_name(home), "away": tr_name(away),
                    "pick": match["pick"], "over25": mk["over25"], "btts": mk["btts"],
                    "confidence": conf,
                }
        print(f"  {len(fx)} yaklaşan maç")

    settle(history, allres)
    out_matches.sort(key=lambda m: (m["kickoff"], LEAGUES[m["league"]]["order"]))
    app = {
        "version": 1,
        "updatedAt": now.isoformat(timespec="minutes"),
        "source": "football-data.co.uk",
        "leagues": dict(sorted(out_leagues.items(), key=lambda kv: kv[1]["order"])),
        "matches": out_matches,
        "accuracy": accuracy(history, now),
    }
    (DATA / "app.json").write_text(json.dumps(app, ensure_ascii=False, separators=(",", ":")))
    (DATA / "model.json").write_text(json.dumps(debug, ensure_ascii=False, indent=1))
    hist_path.write_text(json.dumps(history, ensure_ascii=False, indent=0))
    print(f"Tamam: {len(out_matches)} maç, {app['accuracy']['total']} sonuçlanmış tahmin")


if __name__ == "__main__":
    main()
