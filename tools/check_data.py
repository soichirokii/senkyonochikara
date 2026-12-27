#!/usr/bin/env python3
"""
データの点検。公開しているデータに、抜けやまちがいがないかを確かめる（GitHub Actions でも自動で動く）。

  python3 tools/check_data.py           … データの抜け・つながり・CSVとのずれを調べる
  python3 tools/check_data.py --links   … 選挙公報や選挙結果のリンクが、まだ開けるかも調べる

「まちがい」が1つでもあると終了コード1。「お知らせ」は、続けるために人がすることの一覧。
"""
import csv
import datetime
import json
import os
import subprocess
import sys
import urllib.error
import urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
INDICATORS = ["issue_bus", "issue_tsunami", "issue_shelter", "issue_school", "issue_childcare", "issue_medical", "issue_traffic"]
STALE_DAYS = 365
errors, notes = [], []


def load(path, name):
    with open(os.path.join(ROOT, path), encoding="utf-8") as f:
        code = f.read() + f"\nprocess.stdout.write(JSON.stringify({name}));"
    return json.loads(subprocess.run(["node"], input=code, capture_output=True, text=True, check=True).stdout)


def rows(path):
    full = os.path.join(ROOT, path)
    if not os.path.exists(full):
        errors.append(f"{path} がない（tools/export_opendata.py で作る）")
        return []
    with open(full, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def check_city(city):
    data = load(f"cities/{city['code']}/opendata.js", "OPEN_DATA")
    skip = city.get("skip", [])
    for key in INDICATORS:
        if key in skip:
            continue
        missing = [a["name"] for a in data["areas"] if a.get("metrics", {}).get(key, {}).get("value") is None]
        if key not in data["indicators"] or missing:
            errors.append(f"{city['name']}：{key} の値がない町が {len(missing)} ある")
    if len(rows(f"opendata/{city['code']}_areas.csv")) != len(data["areas"]):
        errors.append(f"{city['name']}：CSV と町の数が合わない（tools/export_opendata.py を動かす）")
    made = datetime.date.fromisoformat(data["generatedAt"])
    if (datetime.date.today() - made).days > STALE_DAYS:
        notes.append(f"{city['name']}：町のデータを作ってから1年以上たった（{made}）。バスの時刻表などを取り直す")
    return data


def check_election(city):
    if not city.get("election"):
        errors.append(f"{city['name']}：選挙のデータがない")
        return None
    el = load(f"elections/{city['election']}.js", "ELECTION")
    bosses = [b["id"] for b in el.get("bosses") or []]
    pledges = {}
    for cand in el["candidates"]:
        if not cand["pledges"]:
            errors.append(f"{el['title']}：{cand['name']} さんの公約がない")
        for p in cand["pledges"]:
            if p["id"] in pledges:
                errors.append(f"{el['title']}：公約ID {p['id']} が重なっている")
            pledges[p["id"]] = p
            if not el["sources"].get(p["src"], {}).get("url"):
                errors.append(f"{el['title']}：{p['id']} の出典のURLがない")
            if not p.get("title") or not p.get("plain"):
                errors.append(f"{el['title']}：{p['id']} の原文かやさしい言葉がない")
    for key in [k for k in INDICATORS if k not in city.get("skip", [])] + bosses:
        if key not in el["answers"]:
            errors.append(f"{el['title']}：{key} の分類がない（公約がないときは [] と書く）")
    for key, hits in el["answers"].items():
        for h in hits:
            if h["pledge"] not in pledges or h["relation"] not in ("direct", "related"):
                errors.append(f"{el['title']}：{key} の分類 {h} がおかしい")
    table = rows(f"opendata/{el['id']}_pledges.csv")
    pairs = {(r["悩みID"], r["公約ID"], r["関係"]) for r in table if r["公約ID"]}
    label = {"direct": "直接関係", "related": "少し関係"}
    if pairs != {(k, h["pledge"], label[h["relation"]]) for k, hits in el["answers"].items() for h in hits}:
        errors.append(f"{el['title']}：CSV と分類が合わない（tools/export_opendata.py を動かす）")
    total = len(el["answers"]) * len(el["candidates"])
    done = len((el.get("humanCheck") or {}).get("checked", []))
    if done < total:
        notes.append(f"{el['title']}：人がまだ確かめていない分類が {total - done} 件（{total} 件中）")
    return el


def check_links(el):
    for src in el["sources"].values():
        req = urllib.request.Request(src["url"], headers={"User-Agent": "Mozilla/5.0 (link check)", "Range": "bytes=0-0"})
        try:
            urllib.request.urlopen(req, timeout=20).close()
        except urllib.error.HTTPError as e:
            if e.code in (404, 410):
                errors.append(f"{el['title']}：リンクが消えている {src['label']} {src['url']}")
            else:
                notes.append(f"{el['title']}：リンクを確かめられない（{e.code}） {src['url']}")
        except OSError as e:
            notes.append(f"{el['title']}：リンクを確かめられない（{e}） {src['url']}")


def main():
    cities = load("cities.js", "CITIES")
    areas = 0
    for city in cities:
        areas += len(check_city(city)["areas"])
        el = check_election(city)
        if el and "--links" in sys.argv:
            check_links(el)
    print(f"{len(cities)}市・{areas}町丁目を点検しました。")
    for title, items in (("まちがい", errors), ("お知らせ（続けるためにすること）", notes)):
        print(f"\n■ {title}：{len(items)}件")
        for x in items:
            print("  -", x)
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
