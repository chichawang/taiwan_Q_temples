"""Build normalized JSON datasets for the Taiwan Q-Version Temple GIS Map.

Parses:
  - temple.xml
  - Ancestral.xml
  - Festival.xml
  - data/famous_temples_raw.json (optional until researcher completes it)

Generates:
  - data/featured.json
  - data/temples_all.json
  - data/ancestral.json
  - data/festivals.json
  - data/stats.json
"""

from __future__ import annotations

import json
import math
import re
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"

TEMPLE_XML = ROOT / "temple.xml"
ANCESTRAL_XML = ROOT / "Ancestral.xml"
FESTIVAL_XML = ROOT / "Festival.xml"
FAMOUS_RAW_JSON = DATA_DIR / "famous_temples_raw.json"

CANONICAL_CATS = (
    "mazu",
    "tudigong",
    "guandi",
    "guanyin",
    "buddha",
    "xuantian",
    "nezha",
    "baosheng",
    "wangye",
    "chenghuang",
    "yuelao",
    "wenchang",
    "qingshui",
    "pioneer",
    "shennong",
    "yuhuang",
    "folk",
    "ancestral",
)

# All 22 Taiwan counties/cities in North -> Central -> South -> East -> Offshore order
COUNTY_META: list[tuple[str, list[float], int]] = [
    ("基隆市", [25.1294, 121.7383], 13),
    ("臺北市", [25.0590, 121.5288], 12),
    ("新北市", [25.0334, 121.4952], 11),
    ("桃園市", [24.9684, 121.2590], 11),
    ("新竹市", [24.8008, 120.9640], 13),
    ("新竹縣", [24.7755, 121.0572], 11),
    ("苗栗縣", [24.5724, 120.8317], 11),
    ("臺中市", [24.2030, 120.6808], 11),
    ("彰化縣", [23.9827, 120.5226], 11),
    ("南投縣", [23.9093, 120.7716], 11),
    ("雲林縣", [23.6987, 120.4215], 11),
    ("嘉義市", [23.4792, 120.4515], 13),
    ("嘉義縣", [23.4723, 120.3872], 11),
    ("臺南市", [23.0992, 120.2602], 11),
    ("高雄市", [22.7454, 120.3606], 11),
    ("屏東縣", [22.5539, 120.5289], 10),
    ("宜蘭縣", [24.6849, 121.7713], 11),
    ("花蓮縣", [23.9072, 121.5285], 10),
    ("臺東縣", [22.7797, 121.1431], 10),
    ("澎湖縣", [23.5699, 119.5864], 11),
    ("金門縣", [24.4400, 118.3400], 12),
    ("連江縣", [26.1800, 119.9500], 11),
]

COMPOUND_SURNAMES = ("陳胡姚", "張廖", "柯蔡")
SINGLE_SURNAMES = (
    "陳", "林", "黃", "張", "李", "王", "吳", "劉", "蔡", "楊",
    "許", "鄭", "謝", "郭", "洪", "邱", "曾", "廖", "賴", "徐",
    "周", "葉", "蘇", "莊", "呂", "江", "何", "蕭", "羅", "高",
    "潘", "簡", "朱", "鍾", "彭", "游", "詹", "胡", "施", "沈",
    "余", "盧", "梁", "趙", "顏", "柯", "翁", "魏", "孫", "戴",
    "范", "方", "宋", "鄧", "杜", "傅", "侯", "曹", "溫", "薛",
    "丁", "馬", "蔣", "唐", "卓", "藍", "馮", "姚", "石", "董",
    "紀", "歐", "程", "連", "古", "汪", "湯", "姜", "田", "康",
    "鄒", "白", "涂", "尤", "巫", "韓", "龔", "嚴", "袁", "鐘",
    "黎", "金", "阮", "陸", "倪", "夏", "童", "邵", "辛",
)


def is_valid_tw_coord(lng: float | None, lat: float | None) -> bool:
    if lng is None or lat is None:
        return False
    if math.isnan(lng) or math.isnan(lat):
        return False
    return 118.0 <= lng <= 122.5 and 21.5 <= lat <= 26.5


def parse_coord(lng_raw: str, lat_raw: str) -> tuple[float, float] | None:
    try:
        lng = float(lng_raw.strip())
        lat = float(lat_raw.strip())
    except (ValueError, AttributeError):
        return None
    if is_valid_tw_coord(lng, lat):
        return round(lng, 6), round(lat, 6)
    return None


def norm_text(s: str) -> str:
    if not s:
        return ""
    out: list[str] = []
    for ch in s.strip():
        code = ord(ch)
        if 0xFF01 <= code <= 0xFF5E:
            out.append(chr(code - 0xFEE0))
        elif code == 0x3000:
            out.append(" ")
        else:
            out.append(ch)
    return "".join(out).replace(" ", "").replace("台", "臺")


def norm_county(s: str) -> str:
    return (s or "").strip().replace("台", "臺")


def normalize_deity_cat(deity_raw: str) -> str:
    """Normalize Taiwanese temple main deity strings into the 18 canonical deityCat IDs."""
    s = (deity_raw or "").strip()
    if not s:
        return "folk"

    # Explicit non-canonical / I-Kuan Tao / multi-syncretic lead check
    if "明明上帝" in s:
        return "folk"

    # 1. Guanyin (check before generic buddha/佛祖)
    if any(k in s for k in ("觀音", "觀世音", "準提", "圓通自在", "千手千眼", "白衣大士", "南海古佛", "南海佛祖", "大悲")):
        return "guanyin"

    # 2. Mazu (exclude 順天聖母=陳靖姑, 西王聖母/太元聖母=王母娘娘)
    if any(k in s for k in ("天上聖母", "媽祖", "媽袓", "湄洲聖母", "聖母娘娘", "天上三聖母", "六房聖母")):
        return "mazu"
    if "聖母" in s and not any(ex in s for ex in ("順天聖母", "西王聖母", "太元聖母", "王母", "金母")):
        return "mazu"

    # 3. Tudigong
    if any(k in s for k in ("福德正神", "土地公", "福德爺", "伯公", "土地爺", "大伯公", "福德伯公", "福德")):
        return "tudigong"

    # 4. Guandi (check 文衡聖帝 before wenchang)
    if any(k in s for k in ("關聖帝君", "關公", "文衡聖帝", "文衡帝君", "協天大帝", "恩主公", "關帝", "山西夫子", "關夫子", "武聖", "伽藍")):
        return "guandi"

    # 5. Xuantian
    if any(k in s for k in ("玄天上帝", "北極玄天", "真武大帝", "真武上帝", "上帝公", "北極大帝", "北極上帝", "玄天")):
        return "xuantian"

    # 6. Nezha
    if any(k in s for k in ("中壇元帥", "哪吒", "三太子", "太子爺", "太子元帥", "李哪吒", "中壇")):
        return "nezha"

    # 7. Baosheng
    if any(k in s for k in ("保生大帝", "大道公", "吳真人", "吳本", "保生")):
        return "baosheng"

    # 8. Yuhuang
    if any(k in s for k in ("玉皇大帝", "玉皇上帝", "玉皇", "天公", "玉帝", "玄穹高上帝")):
        return "yuhuang"

    # 9. Shennong
    if any(k in s for k in ("神農", "五穀先帝", "五谷先帝", "五穀大帝", "五谷大帝", "五穀王", "五谷王", "先農", "炎帝", "藥王")):
        return "shennong"

    # 10. Chenghuang
    if "城隍" in s:
        return "chenghuang"

    # 11. Yuelao
    if any(k in s for k in ("月老", "月下老人")):
        return "yuelao"

    # 12. Wenchang
    if any(k in s for k in ("文昌", "孚佑", "魁星", "至聖先師", "大成至聖", "孔子", "梓潼", "倉頡", "朱衣")):
        return "wenchang"

    # 13. Pioneer / Regional Patron Saints (check before wangye so 三山國王/尊王/聖王 don't clash)
    if any(
        k in s
        for k in (
            "三山國王",
            "開漳聖王",
            "廣澤尊王",
            "義民",
            "延平郡王",
            "開臺聖王",
            "開台聖王",
            "鄭成功",
            "國姓爺",
            "古公三王",
            "保儀尊王",
            "保儀大夫",
            "雙忠",
            "輔順將軍",
            "開山聖王",
            "郭聖王",
            "靈安尊王",
            "忠順聖王",
            "惠澤尊王",
        )
    ):
        return "pioneer"

    # 14. Qingshui & local祖師
    if any(k in s for k in ("清水祖師", "祖師公", "落鼻祖師", "顯應祖師", "普庵祖師", "普庵佛祖", "普唵佛祖", "慚愧祖師", "三坪祖師", "三代祖師")):
        return "qingshui"

    # 15. Wangye (千歲 / 王爺 / 代天巡狩)
    if any(
        k in s
        for k in (
            "千歲",
            "王爺",
            "代天巡狩",
            "府王",
            "五府",
            "溫府",
            "池府",
            "李府",
            "吳府",
            "朱府",
            "蘇府",
            "范府",
            "蕭府",
            "邢府",
            "包府",
            "金府",
            "雷府",
            "林府",
            "王公",
        )
    ):
        return "wangye"

    # 16. Buddha (non-Guanyin Buddhist deities)
    if any(
        k in s
        for k in (
            "釋迦",
            "阿彌陀",
            "藥師佛",
            "藥師如來",
            "三寶佛",
            "如來",
            "西方三聖",
            "華嚴三聖",
            "彌勒",
            "燃燈",
            "毗盧遮那",
            "盧舍那",
            "地藏王",
            "地藏菩薩",
            "達摩",
            "本師",
            "世尊",
        )
    ):
        return "buddha"
    if "佛祖" in s and not any(ex in s for ex in ("濟公", "三媽")):
        return "buddha"

    return "folk"


def extract_lunar_month(date_str: str) -> int | None:
    if not date_str:
        return None
    m = re.match(r"^(?:\d{4}/)?(\d{1,2})/(\d{1,2})$", date_str.strip())
    if not m:
        return None
    month = int(m.group(1))
    if 1 <= month <= 12:
        return month
    return None


def extract_surname(name: str, leader: str) -> str:
    for comp in COMPOUND_SURNAMES:
        if comp in name:
            return comp
    # Strip prefixes, places, and hall-origin names (堂號/郡望) before regex matching
    cleaned = name
    for noise in (
        "財團法人", "台灣省", "臺灣省", "台北市", "臺北市", "新北市", "桃園市", "桃園縣",
        "基隆市", "宜蘭縣", "臺中市", "台中市", "台南市", "臺南市", "台南縣", "臺南縣",
        "高雄市", "高雄縣", "台灣", "臺灣", "全台", "全國", "台北", "臺北", "大安", "士林",
        "石牌", "松山", "西屯", "佳里興", "西港鄉後營", "二重港", "竹塹", "小港區大林蒲",
        "學甲中洲", "羅東鎮", "崙前", "霞里", "白奇", "琅玕", "惠安錦田", "江夏", "穎川",
        "濟陽", "九牧", "蘭陽", "鏡江", "蕉嶺", "廣東高雷", "下文山", "光覽祖系", "紀念館",
        "會館", "清水祖師", "義和堂", "文宗社", "金得利團", "車層", "德門", "文進",
        "錦繡堂", "讓德堂", "德星堂", "種德堂", "集英堂", "四知堂", "東山堂", "有天堂",
        "(99.6.3改隸臺北縣政府)",
    ):
        cleaned = cleaned.replace(noise, "")

    m = re.search(r"([\u4e00-\u9fff])(?:姓|氏|公廳|家廟)", cleaned)
    if m and m.group(1) in SINGLE_SURNAMES:
        return m.group(1)
    m2 = re.search(r"([\u4e00-\u9fff])(?:[^宗祠]{0,4})?(?:宗祠|大宗祠|宗廟|祖廟|公宗祠|祖祠)", cleaned)
    if m2 and m2.group(1) in SINGLE_SURNAMES:
        return m2.group(1)
    for ch in cleaned:
        if ch in SINGLE_SURNAMES:
            return ch
    if leader and leader[0] in SINGLE_SURNAMES:
        return leader[0]
    return "宗族"


def clean_phone(phone: str) -> str:
    p = (phone or "").strip()
    if not p or p in ("-", "0", "無") or re.fullmatch(r"0{2,3}-?0{6,8}", p):
        return ""
    return p


def parse_temples() -> tuple[list[dict[str, Any]], dict[str, dict[str, Any]]]:
    root = ET.parse(TEMPLE_XML).getroot()
    all_rows: list[dict[str, Any]] = []
    by_id: dict[str, dict[str, Any]] = {}

    for el in root:
        d = {c.tag: (c.text.strip() if c.text else "") for c in el}
        tid = d.get("編號", "")
        name = d.get("寺廟名稱", "")
        deity = d.get("主祀神祇", "")
        county = norm_county(d.get("行政區", ""))
        addr = d.get("地址", "")
        religion = d.get("教別", "")
        reg_type = d.get("登記別", "")
        phone = clean_phone(d.get("電話", ""))
        leader = d.get("負責人", "")
        tax_id = d.get("統一編號", "")
        coords = parse_coord(d.get("WGS84X", ""), d.get("WGS84Y", ""))

        rec = {
            "id": tid,
            "name": name,
            "deity": deity,
            "cat": normalize_deity_cat(deity),
            "county": county,
            "addr": addr,
            "normAddr": norm_text(addr),
            "religion": religion,
            "regType": reg_type,
            "phone": phone,
            "leader": leader,
            "taxId": tax_id,
            "lng": coords[0] if coords else None,
            "lat": coords[1] if coords else None,
            "tier": 4,
            "festCount": 0,
        }
        all_rows.append(rec)
        if tid:
            by_id[tid] = rec

    return all_rows, by_id


def parse_ancestral() -> list[dict[str, Any]]:
    root = ET.parse(ANCESTRAL_XML).getroot()
    records: list[dict[str, Any]] = []
    idx = 0
    for el in root:
        d = {c.tag: (c.text.strip() if c.text else "") for c in el}
        coords = parse_coord(d.get("WGS84X", ""), d.get("WGS84Y", ""))
        if not coords:
            continue
        idx += 1
        name = d.get("宗祠名稱", "")
        leader = d.get("負責人", "")
        records.append(
            {
                "id": f"anc_{idx:02d}",
                "name": name,
                "county": norm_county(d.get("行政區", "")),
                "addr": d.get("地址", ""),
                "phone": d.get("電話", ""),
                "leader": leader,
                "lng": coords[0],
                "lat": coords[1],
                "surname": extract_surname(name, leader),
                "cat": "ancestral",
            }
        )
    return records


def join_festivals(
    temples: list[dict[str, Any]],
) -> tuple[dict[str, list[dict[str, Any]]], int]:
    """Join Festival.xml records to temples by (宗教團體, norm_addr) then (宗教團體, 行政區)."""
    by_name_addr: dict[tuple[str, str], list[dict[str, Any]]] = defaultdict(list)
    by_name_county: dict[tuple[str, str], list[dict[str, Any]]] = defaultdict(list)

    for t in temples:
        name = t["name"].strip()
        if not name:
            continue
        if t["normAddr"]:
            by_name_addr[(name, t["normAddr"])].append(t)
        if t["county"]:
            by_name_county[(name, t["county"])].append(t)

    f_root = ET.parse(FESTIVAL_XML).getroot()
    by_temple_id: dict[str, list[dict[str, Any]]] = defaultdict(list)
    total_festivals = len(f_root)

    for el in f_root:
        d = {c.tag: (c.text.strip() if c.text else "") for c in el}
        org = d.get("宗教團體", "").strip()
        n_addr = norm_text(d.get("地址", ""))
        dist = norm_county(d.get("區別", ""))
        county = dist[:3] if len(dist) >= 3 else dist

        candidates = by_name_addr.get((org, n_addr)) or by_name_county.get((org, county))
        if not candidates:
            continue
        # Prefer candidate with valid coordinates
        target = next((c for c in candidates if c["lng"] is not None), candidates[0])

        fest_name = d.get("慶祭典名稱", "")
        date_str = d.get("日期", "")
        month = extract_lunar_month(date_str)
        desc = d.get("說明", "")
        by_temple_id[target["id"]].append(
            {
                "name": fest_name,
                "date": date_str,
                "month": month,
                "desc": desc,
            }
        )

    for t in temples:
        fests = by_temple_id.get(t["id"], [])
        t["festCount"] = len(fests)
        if fests and t["tier"] > 3:
            t["tier"] = 3

    return dict(by_temple_id), total_festivals


def integrate_famous(
    temples: list[dict[str, Any]],
    by_id: dict[str, dict[str, Any]],
    by_temple_id: dict[str, list[dict[str, Any]]],
) -> list[dict[str, Any]]:
    if not FAMOUS_RAW_JSON.exists():
        return []

    raw_list = json.loads(FAMOUS_RAW_JSON.read_text(encoding="utf-8"))
    featured: list[dict[str, Any]] = []
    custom_seq = 0

    for item in raw_list:
        xml_id = item.get("xmlId")
        xml_id_str = str(xml_id).strip() if xml_id not in (None, "") else ""
        rec = by_id.get(xml_id_str) if xml_id_str else None

        tier = int(item.get("tier", 2))
        cat = item.get("deityCat") or (rec["cat"] if rec else "folk")
        if cat not in CANONICAL_CATS:
            cat = "folk"

        fb_lng = item.get("fallbackLng")
        fb_lat = item.get("fallbackLat")
        fb_coords = (
            (round(float(fb_lng), 6), round(float(fb_lat), 6))
            if is_valid_tw_coord(
                float(fb_lng) if fb_lng is not None else None,
                float(fb_lat) if fb_lat is not None else None,
            )
            else None
        )

        if rec is not None:
            if rec["lng"] is None and fb_coords is not None:
                rec["lng"], rec["lat"] = fb_coords
            rec["tier"] = min(rec["tier"], tier)
            rec["cat"] = cat
            tid = rec["id"]
            fests = by_temple_id.get(tid, [])
            merged = {
                "id": tid,
                "xmlId": xml_id_str,
                "name": rec["name"],
                "displayName": item.get("displayName") or rec["name"],
                "deity": rec["deity"],
                "cat": cat,
                "deityCat": cat,
                "county": rec["county"] or norm_county(item.get("county", "")),
                "addr": rec["addr"],
                "religion": rec["religion"],
                "regType": rec["regType"],
                "phone": rec["phone"],
                "leader": rec["leader"],
                "taxId": rec["taxId"],
                "lng": rec["lng"],
                "lat": rec["lat"],
                "tier": tier,
                "festCount": len(fests),
                "festivals": fests,
                "foundedYear": item.get("foundedYear"),
                "foundedLabel": item.get("foundedLabel", ""),
                "heritageLevel": item.get("heritageLevel", ""),
                "kidStory": item.get("kidStory", ""),
                "funFact": item.get("funFact", ""),
                "quiz": item.get("quiz"),
                "adultHistory": item.get("adultHistory", ""),
                "officialUrl": item.get("officialUrl", ""),
                "wikiUrl": item.get("wikiUrl", ""),
            }
            if merged["lng"] is None or merged["lat"] is None:
                raise ValueError(f"Featured temple {tid} ({merged['displayName']}) has no valid coords!")
            featured.append(merged)
        else:
            if fb_coords is None:
                raise ValueError(f"Custom featured temple {item.get('displayName')} lacks valid fallback coords!")
            custom_seq += 1
            tid = f"custom_{custom_seq:03d}"
            county = norm_county(item.get("county", ""))
            new_rec = {
                "id": tid,
                "name": item.get("displayName", ""),
                "deity": "",
                "cat": cat,
                "county": county,
                "addr": county,
                "normAddr": "",
                "religion": "道教",
                "regType": "特色補充資料",
                "phone": "",
                "leader": "",
                "taxId": "",
                "lng": fb_coords[0],
                "lat": fb_coords[1],
                "tier": tier,
                "festCount": 0,
            }
            temples.append(new_rec)
            by_id[tid] = new_rec
            merged = {
                "id": tid,
                "xmlId": None,
                "name": new_rec["name"],
                "displayName": new_rec["name"],
                "deity": "",
                "cat": cat,
                "deityCat": cat,
                "county": county,
                "addr": county,
                "religion": new_rec["religion"],
                "regType": new_rec["regType"],
                "phone": "",
                "leader": "",
                "taxId": "",
                "lng": fb_coords[0],
                "lat": fb_coords[1],
                "tier": tier,
                "festCount": 0,
                "festivals": [],
                "foundedYear": item.get("foundedYear"),
                "foundedLabel": item.get("foundedLabel", ""),
                "heritageLevel": item.get("heritageLevel", ""),
                "kidStory": item.get("kidStory", ""),
                "funFact": item.get("funFact", ""),
                "quiz": item.get("quiz"),
                "adultHistory": item.get("adultHistory", ""),
                "officialUrl": item.get("officialUrl", ""),
                "wikiUrl": item.get("wikiUrl", ""),
            }
            featured.append(merged)

    return featured


def build_festivals_output(
    by_temple_id: dict[str, list[dict[str, Any]]],
    by_id: dict[str, dict[str, Any]],
) -> tuple[dict[str, Any], int]:
    """Build data/festivals.json only for mappable temples (valid coords)."""
    clean_by_tid: dict[str, list[dict[str, Any]]] = {}
    by_month: dict[str, list[list[Any]]] = {str(m): [] for m in range(1, 13)}
    highlights: list[dict[str, Any]] = []

    for tid, fests in by_temple_id.items():
        t = by_id.get(tid)
        if not t or t["lng"] is None or t["lat"] is None:
            continue

        seen_f: set[tuple[str, str]] = set()
        deduped: list[dict[str, Any]] = []
        for f in fests:
            key = (f["name"], f["date"])
            if key in seen_f:
                continue
            seen_f.add(key)

            raw_desc = f["desc"]
            short_desc = raw_desc if len(raw_desc) <= 60 else (raw_desc[:59] + "…")
            entry: dict[str, Any] = {
                "name": f["name"],
                "date": f["date"],
                "month": f["month"],
            }
            if short_desc:
                entry["desc"] = short_desc
            if len(deduped) < 12:
                deduped.append(entry)

            m = f["month"]
            if m is not None and 1 <= m <= 12:
                by_month[str(m)].append(
                    [
                        tid,
                        t["name"],
                        f["name"],
                        f["date"],
                        t["county"],
                        round(t["lng"], 4),
                        round(t["lat"], 4),
                        t["cat"],
                    ]
                )
                if t["tier"] <= 2 or len(raw_desc) >= 25:
                    highlights.append(
                        {
                            "templeId": tid,
                            "templeName": t["name"],
                            "festName": f["name"],
                            "date": f["date"],
                            "month": m,
                            "county": t["county"],
                            "lng": round(t["lng"], 4),
                            "lat": round(t["lat"], 4),
                            "cat": t["cat"],
                            "tier": t["tier"],
                            "desc": short_desc,
                        }
                    )

        if deduped:
            clean_by_tid[tid] = deduped

    # Sort monthly entries so Tier 1/2 temples come first
    for m_str, entries in by_month.items():
        entries.sort(key=lambda row: (by_id[row[0]]["tier"], row[4], row[3]))

    # Deduplicate and cap highlights to 24 representative entries across months
    highlights.sort(key=lambda h: (h["tier"], h["month"], -len(h["desc"])))
    picked: list[dict[str, Any]] = []
    seen_pairs: set[tuple[str, str]] = set()
    per_month_count: Counter[int] = Counter()
    for h in highlights:
        key = (h["templeId"], h["festName"])
        if key in seen_pairs:
            continue
        if per_month_count[h["month"]] >= 2:
            continue
        seen_pairs.add(key)
        per_month_count[h["month"]] += 1
        picked.append(h)
        if len(picked) >= 24:
            break

    return {
        "byTempleId": clean_by_tid,
        "byMonth": by_month,
        "highlights": picked,
    }, len(clean_by_tid)


def write_json(path: Path, data: Any, compact: bool = False) -> int:
    path.parent.mkdir(parents=True, exist_ok=True)
    if compact:
        text = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    else:
        text = json.dumps(data, ensure_ascii=False, indent=2)
    path.write_text(text, encoding="utf-8")
    return path.stat().st_size


def main() -> None:
    temples, by_id = parse_temples()
    total_xml_temples = len(temples)
    ancestral = parse_ancestral()
    by_temple_id, total_festivals = join_festivals(temples)
    featured = integrate_famous(temples, by_id, by_temple_id)

    mappable_temples = [t for t in temples if t["lng"] is not None and t["lat"] is not None]

    # Build temples_all.json compact schema
    fields = [
        "id", "name", "deity", "cat", "county", "addr", "religion",
        "regType", "phone", "leader", "taxId", "lng", "lat", "tier", "festCount",
    ]
    rows = [
        [
            t["id"],
            t["name"],
            t["deity"],
            t["cat"],
            t["county"],
            t["addr"],
            t["religion"],
            t["regType"],
            t["phone"],
            t["leader"],
            t["taxId"],
            round(t["lng"], 4),
            round(t["lat"], 4),
            t["tier"],
            t["festCount"],
        ]
        for t in mappable_temples
    ]
    temples_all_obj = {"fields": fields, "rows": rows}

    festivals_obj, matched_festival_temples = build_festivals_output(by_temple_id, by_id)

    # Stats
    county_counts = Counter(t["county"] for t in mappable_temples)
    deity_counts: Counter[str] = Counter(t["cat"] for t in mappable_temples)
    deity_counts["ancestral"] = len(ancestral)
    # Ensure all 18 canonical cats exist in deityCounts
    deity_counts_full = {cat: deity_counts.get(cat, 0) for cat in CANONICAL_CATS}

    counties_stats = [
        {
            "name": cname,
            "count": county_counts.get(cname, 0),
            "center": center,
            "zoom": zoom,
        }
        for cname, center, zoom in COUNTY_META
    ]

    stats_obj = {
        "totalTemples": total_xml_temples,
        "mappableTemples": len(mappable_temples),
        "totalAncestral": len(ancestral),
        "totalFestivals": total_festivals,
        "matchedFestivalTemples": matched_festival_temples,
        "counties": counties_stats,
        "deityCounts": deity_counts_full,
    }

    sizes = {
        "featured.json": write_json(DATA_DIR / "featured.json", featured, compact=True),
        "temples_all.json": write_json(DATA_DIR / "temples_all.json", temples_all_obj, compact=True),
        "ancestral.json": write_json(DATA_DIR / "ancestral.json", ancestral, compact=True),
        "festivals.json": write_json(DATA_DIR / "festivals.json", festivals_obj, compact=True),
        "stats.json": write_json(DATA_DIR / "stats.json", stats_obj, compact=True),
    }

    total_data_bytes = sum(p.stat().st_size for p in DATA_DIR.glob("*.json"))
    print(f"XML temples: {total_xml_temples}, mappable: {len(mappable_temples)}")
    print(f"Ancestral mappable: {len(ancestral)}")
    print(f"Featured (Tier 1+2): {len(featured)} (raw present: {FAMOUS_RAW_JSON.exists()})")
    print(f"Festivals total: {total_festivals}, matched mappable temples: {matched_festival_temples}")
    print("Deity counts:", deity_counts_full)
    print("Generated file sizes:")
    for fname, sz in sizes.items():
        print(f"  data/{fname}: {sz:,} bytes ({sz/1024:.1f} KB)")
    print(f"Total data/*.json size: {total_data_bytes:,} bytes ({total_data_bytes/(1024*1024):.2f} MB)")


if __name__ == "__main__":
    main()
