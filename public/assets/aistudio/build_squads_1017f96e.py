"""Build squads.json and squads.js from the 2026/27 Teams, Players & Coaches workbook.

Run: python build_squads.py
Source: C:\\Users\\Admin\\Downloads\\Botola_Pro_2026-2027_Teams_Players_Coaches.xlsx
"""
import json
import re
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parent
SOURCE = Path(r"C:\Users\Admin\Downloads\Botola_Pro_2026-2027_Teams_Players_Coaches.xlsx")
SNAPSHOT = "26 December 2026"

# Codes in the squad workbook differ from the 2027/28 fixture planner for two clubs.
CODE_MAP = {"FAR": "AS FAR", "CRKZ": "RCAZ"}

FORMATIONS = {
    "4-3-3": [
        ("GK", 8, 50),
        ("DEF", 27, 16), ("DEF", 23, 38), ("DEF", 23, 62), ("DEF", 27, 84),
        ("MID", 48, 24), ("MID", 43, 50), ("MID", 48, 76),
        ("FWD", 74, 18), ("FWD", 81, 50), ("FWD", 74, 82),
    ],
    "4-2-3-1": [
        ("GK", 8, 50),
        ("DEF", 27, 16), ("DEF", 23, 38), ("DEF", 23, 62), ("DEF", 27, 84),
        ("MID", 43, 37), ("MID", 43, 63),
        ("MID", 64, 20), ("MID", 66, 50), ("MID", 64, 80),
        ("FWD", 84, 50),
    ],
    "4-4-2": [
        ("GK", 8, 50),
        ("DEF", 27, 16), ("DEF", 23, 38), ("DEF", 23, 62), ("DEF", 27, 84),
        ("MID", 50, 15), ("MID", 46, 38), ("MID", 46, 62), ("MID", 50, 85),
        ("FWD", 78, 36), ("FWD", 78, 64),
    ],
    "3-5-2": [
        ("GK", 8, 50),
        ("DEF", 25, 26), ("DEF", 22, 50), ("DEF", 25, 74),
        ("MID", 46, 12), ("MID", 44, 32), ("MID", 41, 50), ("MID", 44, 68), ("MID", 46, 88),
        ("FWD", 78, 36), ("FWD", 78, 64),
    ],
    "3-4-3": [
        ("GK", 8, 50),
        ("DEF", 25, 26), ("DEF", 22, 50), ("DEF", 25, 74),
        ("MID", 48, 16), ("MID", 44, 38), ("MID", 44, 62), ("MID", 48, 84),
        ("FWD", 76, 20), ("FWD", 82, 50), ("FWD", 76, 80),
    ],
}


def shirt_num(value):
    digits = re.sub(r"\D", "", str(value or ""))
    return int(digits) if digits else 999


def pick_formation(players):
    verified = [p for p in players if p["verified"]]
    codes = [p["pos"] for p in verified]
    roles = {}
    for p in players:
        roles[p["role"]] = roles.get(p["role"], 0) + 1

    if codes.count("ST") >= 2 and (codes.count("LW") + codes.count("RW")) >= 1:
        return "4-3-3"
    if codes.count("MDF") >= 2 and codes.count("ST") >= 1:
        return "4-2-3-1"
    if roles.get("Attacker", 0) >= 10 and roles.get("Attacker", 0) > roles.get("Midfielder", 0):
        return "4-3-3"
    if roles.get("Defender", 0) <= 7:
        return "3-5-2"
    return "4-4-2"


def ranked_line(players, line, verified_codes):
    role = {"GK": "Goalkeeper", "DEF": "Defender", "MID": "Midfielder", "FWD": "Attacker"}[line]
    pool = [p for p in players if p["role"] == role]
    verified = sorted([p for p in pool if p["verified"] and p["pos"] in verified_codes],
                      key=lambda p: (verified_codes.index(p["pos"]), shirt_num(p["no"])))
    other = sorted([p for p in pool if p not in verified], key=lambda p: shirt_num(p["no"]))
    return verified + other


def build_xi(players, formation):
    slots = FORMATIONS[formation]
    counts = {line: sum(1 for s in slots if s[0] == line) for line in ("GK", "DEF", "MID", "FWD")}
    ranked = {
        "GK": ranked_line(players, "GK", ["GK"]),
        "DEF": ranked_line(players, "DEF", ["CB", "RB", "LB"]),
        "MID": ranked_line(players, "MID", ["MDF"]),
        "FWD": ranked_line(players, "FWD", ["ST", "LW", "RW"]),
    }
    used = set()
    xi = []

    def add(p, line, x, y, off_role=False):
        used.add((p["no"], p["name"]))
        xi.append({
            "no": p["no"], "name": p["name"], "role": p["role"],
            "pos": p["pos"], "verified": p["verified"],
            "line": line, "x": x, "y": y, "offRole": off_role,
        })

    for line, x, y in slots:
        for p in ranked[line]:
            if (p["no"], p["name"]) not in used:
                add(p, line, x, y)
                break
    filled = len(xi)
    if filled < len(slots):
        leftovers = sorted([p for p in players if (p["no"], p["name"]) not in used],
                           key=lambda p: shirt_num(p["no"]))
        for i in range(filled, len(slots)):
            if not leftovers:
                break
            line, x, y = slots[i]
            add(leftovers.pop(0), line, x, y, off_role=True)
    return xi


def main():
    wb = openpyxl.load_workbook(SOURCE, data_only=True)
    overview = wb["Team Overview"]
    players_ws = wb["Players"]
    guide_ws = wb["Position Guide"]

    guide = [
        {"code": row[0], "position": row[1], "usage": row[2]}
        for row in guide_ws.iter_rows(min_row=5, values_only=True)
        if row and row[0]
    ]

    by_code = {}
    for row in players_ws.iter_rows(min_row=5, values_only=True):
        if not row or not row[1] or not row[3]:
            continue
        no, name, club, code, coach, role, pos = row[:7]
        fid = CODE_MAP.get(str(code).strip(), str(code).strip())
        by_code.setdefault(fid, []).append({
            "no": "" if no is None else str(no).strip(),
            "name": str(name).strip(),
            "role": str(role or "").strip(),
            "pos": str(pos or "TBD").strip(),
            "verified": str(pos or "TBD").strip() != "TBD",
        })

    teams = {}
    for row in overview.iter_rows(min_row=9, values_only=True):
        if not row or not row[1]:
            continue
        club, code, coach, count, squad_src, coach_src, notes = row[:7]
        fid = CODE_MAP.get(str(code).strip(), str(code).strip())
        players = sorted(by_code.get(fid, []), key=lambda p: (p["role"], shirt_num(p["no"]), p["name"]))
        formation = pick_formation(players)
        teams[fid] = {
            "club": str(club).strip(),
            "code": str(code).strip(),
            "coach": str(coach or "").strip(),
            "playerCount": len(players),
            "squadSource": str(squad_src or "").strip(),
            "coachSource": str(coach_src or "").strip(),
            "notes": str(notes or "").strip(),
            "formation": formation,
            "xi": build_xi(players, formation),
            "players": players,
        }

    data = {
        "meta": {
            "season": "2026/27",
            "snapshot": SNAPSHOT,
            "sourceFile": SOURCE.name,
            "clubs": len(teams),
            "players": sum(len(t["players"]) for t in teams.values()),
            "verifiedPositions": sum(sum(1 for p in t["players"] if p["verified"]) for t in teams.values()),
            "note": "Coaches and squads are 2026/27 public snapshots; projected XI and formations are illustrative planning views, not official 2027/28 match sheets.",
        },
        "codeMap": CODE_MAP,
        "positionGuide": guide,
        "teams": teams,
    }

    (ROOT / "squads.json").write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (ROOT / "squads.js").write_text(
        "/* Generated by build_squads.py — 2026/27 squad, coach & projected XI snapshot */\n"
        "window.BOTOLA_SQUADS = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n",
        encoding="utf-8",
    )
    print(f"Wrote squads.json & squads.js: {len(teams)} clubs, {data['meta']['players']} players, "
          f"{data['meta']['verifiedPositions']} verified positions")


if __name__ == "__main__":
    main()
