#!/usr/bin/env python3
"""
アプリのデータを、だれでも使える CSV（オープンデータ, CC BY 4.0）に書き出す。
  opendata/<市町村コード>_areas.csv   … 町丁目ごとの悩み指標
  opendata/<選挙ID>_pledges.csv       … 悩み × 公約 の対応表
使い方: python3 tools/export_opendata.py
"""
import csv, json, os, re, subprocess, sys

ROOT = os.path.join(os.path.dirname(__file__), "..")
OUT = os.path.join(ROOT, "opendata")


def load_js_const(path, name):
    """`const NAME = {...};` の中身を JSON として読む（node で評価）"""
    code = open(path, encoding="utf-8").read() + f"\nprocess.stdout.write(JSON.stringify({name}));"
    return json.loads(subprocess.run(["node"], input=code, capture_output=True, text=True, check=True).stdout)


HOW = "AIが選挙公報を読んで分類した目安（関係の強さであり、効果や実現性の評価ではない）"


def main():
    os.makedirs(OUT, exist_ok=True)
    cities = load_js_const(os.path.join(ROOT, "cities.js"), "CITIES")
    monsters = {m["id"]: m for m in load_js_const(os.path.join(ROOT, "monsters.js"), "AREA_MONSTERS")}
    for c in cities:
        od = load_js_const(os.path.join(ROOT, "cities", c["code"], "opendata.js"), "OPEN_DATA")
        inds = [k for k in od["indicators"] if k not in c.get("skip", [])]  # データが足りない指標は出さない
        path = os.path.join(OUT, f"{c['code']}_areas.csv")
        with open(path, "w", newline="", encoding="utf-8-sig") as f:
            w = csv.writer(f)
            head = ["市町村コード", "市町村", "町丁目", "緯度", "経度", "人口", "15歳未満", "65歳以上", "高齢化率"]
            for k in inds:
                ind = od["indicators"][k]
                head += [f"{monsters.get(k, {}).get('worry', k)}：{ind['label']}（{ind['unit']}）", f"{monsters.get(k, {}).get('worry', k)}：強さ（1〜5）"]
            head += ["津波：浸水する割合", "津波：最大の深さ（m）"]
            w.writerow(head)
            for a in od["areas"]:
                row = [od["cityCode"], od["city"], a["name"], a["center"][0], a["center"][1], a["population"], a.get("kids"), a.get("elderly"), a.get("elderlyRate")]
                for k in inds:
                    m = a["metrics"][k]
                    st = 0 if (k in ("issue_tsunami", "issue_traffic") and not m["value"] > 0) else m["stars"]
                    row += [m["value"], st]
                row += [a.get("flood", {}).get("floodShare"), a.get("flood", {}).get("floodMax")]
                w.writerow(row)
        print("wrote", path, len(od["areas"]), file=sys.stderr)

        if not c.get("election"):
            continue
        el = load_js_const(os.path.join(ROOT, "elections", c["election"] + ".js"), "ELECTION")
        names = {k: v["worry"] for k, v in monsters.items()}
        names.update({b["id"]: b["worry"] for b in el.get("bosses", [])})
        path = os.path.join(OUT, f"{el['id']}_pledges.csv")
        with open(path, "w", newline="", encoding="utf-8-sig") as f:
            w = csv.writer(f)
            w.writerow(["選挙", "投票日", "悩みID", "悩み", "候補者", "公約ID", "公約（選挙公報の原文）", "やさしい言葉（AIの下書き）", "生活への効果", "関係", "分類のしかた", "人による確認", "出典", "出典URL"])
            hc = el.get("humanCheck") or {}
            def check(mid, cid):
                k = f"{mid}|{cid}"
                if k not in hc.get("checked", []):
                    return "未確認（AIの分類のまま）"
                return f"確認済み（{hc['date']}）・AIと一致" if k in hc.get("agreed", []) else f"確認済み（{hc['date']}）・AIと食い違い、基準で決め直した（{hc['rule']}）"
            for mid, worry in names.items():
                hits = el["answers"].get(mid, [])
                for cand in el["candidates"]:
                    mine = [h for h in hits if any(p["id"] == h["pledge"] for p in cand["pledges"])]
                    if not mine:
                        w.writerow([el["title"], el["date"], mid, worry, cand["name"], "", "", "", "", "公報に関係する記述が見つからない（空白）", HOW, check(mid, cand["id"]), "", ""])
                    for h in mine:
                        p = next(p for p in cand["pledges"] if p["id"] == h["pledge"])
                        s = el["sources"].get(p["src"], {})
                        w.writerow([el["title"], el["date"], mid, worry, cand["name"], p["id"], p["title"], p["plain"], p.get("effect") or "（公報に書かれていない）",
                                    "直接関係" if h["relation"] == "direct" else "少し関係", HOW, check(mid, cand["id"]), s.get("label", ""), s.get("url", "")])
        print("wrote", path, file=sys.stderr)


if __name__ == "__main__":
    main()
