"""Extract the Botola Pro 2027/28 fixture planner workbook into web-ready JS/JSON data."""
import json
from pathlib import Path
import openpyxl

SRC = Path(r"C:\Users\Admin\Downloads\Botola_Pro_2027_2028_Fixture_Planner_Updated.xlsx")
OUT = Path(__file__).parent

wb = openpyxl.load_workbook(SRC, data_only=True)


def d(value):
    return value.strftime("%Y-%m-%d") if hasattr(value, "strftime") else (value or None)


def clean_rows(sheet, header_row):
    ws = wb[sheet]
    headers = list(next(ws.iter_rows(min_row=header_row, max_row=header_row, values_only=True)))
    out = []
    for row in ws.iter_rows(min_row=header_row + 1, values_only=True):
        if row[0] is None:
            continue
        out.append({h: d(v) if v is not None else None for h, v in zip(headers, row) if h})
    return out


teams_raw = clean_rows("Teams & Venues", 4)
team_by_name = {t["Club"]: t for t in teams_raw}

matches = []
for row in wb["Botola 30 Rounds"].iter_rows(min_row=5, values_only=True):
    if row[0] is None:
        continue
    home, away = row[5], row[6]
    h = team_by_name.get(home, {})
    a = team_by_name.get(away, {})
    matches.append({
        "round": int(row[0]),
        "anchor": d(row[1]),
        "date": d(row[2]),
        "day": row[3],
        "kickoff": row[4],
        "home": home,
        "away": away,
        "homeCode": h.get("Code"),
        "awayCode": a.get("Code"),
        "stadium": row[7],
        "city": row[8],
        "referee": row[9],
        "cafNote": row[12],
        "status": row[13],
    })

caf = []
for row in clean_rows("CAF-FIFA Calendar", 4):
    caf.append({
        "category": row.get("Category"),
        "event": row.get("Competition / Window"),
        "start": row.get("Start date"),
        "end": row.get("End date"),
        "matchDay": row.get("Proposed CAF match day (planning only)"),
        "teams": row.get("Teams concerned"),
        "note": row.get("Botola recovery / scheduling note"),
        "status": row.get("Date status"),
        "source": row.get("Source URL"),
    })

cup = []
for row in clean_rows("National Cup", 4):
    cup.append({
        "stage": row.get("Stage"),
        "date": row.get("Proposed date"),
        "day": row.get("Day"),
        "kickoff": row.get("Kick-off"),
        "status": row.get("Date status"),
        "note": row.get("Notes / scope"),
        "source": row.get("Source URL"),
    })

LOGO_FILES = {
    "AS FAR": "AS_FAR.png",
    "CODM": "CODM.png",
    "DHJ": "DHJ.png",
    "FUS": "FUS.png",
    "HUSA": "HUSA.png",
    "IRT": "IRT.png",
    "KACM": "KACM.png",
    "MAT": "MAT.png",
    "MAS": "MAS.png",
    "RCA": "RCA.png",
    "RCAZ": "RCAZ.png",
    "RSB": "RSB.png",
    "UTS": "UTS.png",
    "USAT": "USAT.png",
    "WST": "WST.png",
    "WAC": "WAC.png",
}

teams = [{
    "code": t["Code"],
    "name": t["Club"],
    "competition": t["Continental competition"],
    "stadium": t["Planning home stadium"],
    "city": t["City"],
    "note": t["Venue note / verification"],
    "source": t["Source URL"],
    "logo": "assets/logos/" + LOGO_FILES[t["Code"]],
} for t in teams_raw]

referees = [row["Moroccan referee"] for row in clean_rows("Referee Pool", 4)]

notes = [{"topic": row["Topic"], "details": row["Details"]}
         for row in clean_rows("Read Me", 4)]

data = {
    "meta": {
        "season": "2027/28",
        "title": "Botola Pro 2027/28",
        "sourceFile": SRC.name,
        "leagueLogo": "assets/logos/botola-pro.png",
        "status": "Proposed planning model — not an official FRMF / LNFP fixture announcement.",
        "opening": matches[0]["date"],
        "final": matches[-1]["date"],
        "clubs": len(teams),
        "rounds": 30,
        "fixtures": len(matches),
        "kickoffPattern": [
            {"day": "Friday", "time": "20:00", "use": "Opening match slot"},
            {"day": "Saturday", "time": "16:00 / 20:00", "use": "Afternoon and evening fixtures"},
            {"day": "Sunday", "time": "16:00 / 20:00", "use": "Afternoon and evening fixtures"},
            {"day": "Rounds 29–30", "time": "18:00", "use": "All 8 matches simultaneously"},
        ],
    },
    "teams": teams,
    "matches": matches,
    "cafCalendar": caf,
    "nationalCup": cup,
    "referees": referees,
    "notes": notes,
}

json_text = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
(OUT / "fixtures.json").write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
(OUT / "data.js").write_text("window.BOTOLA_DATA = " + json_text + ";\n", encoding="utf-8")
print(f"Wrote {len(matches)} fixtures, {len(teams)} clubs, {len(caf)} calendar rows, {len(cup)} cup rows, {len(referees)} referees, {len(notes)} notes")
