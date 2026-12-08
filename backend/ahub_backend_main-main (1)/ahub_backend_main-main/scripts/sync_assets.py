"""Copy all missing images from nexus frontend assets to backend uploads directory."""

import os
import re
import shutil
import sys
from pathlib import Path
from difflib import SequenceMatcher

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

NEXUS_ASSETS = Path(r"C:\project\ahub-nexus-main\src\assets")
BACKEND_UPLOADS = Path("uploads")

CATEGORY_MAP = {
    "board": "board",
    "mentors": "mentors",
    "team": "team",
    "companies": "portfolio",
    "startups": "startups",
    "infrastructure": "infastructure",
    "case-studies": "case studies",
    "vision-mission": "vision and roadmap",
    "hero": None,
    "events": "events",
    "incubators": "incubators",
}


def load_db_image_urls():
    try:
        import pymysql
        conn = pymysql.connect(host='localhost', user='root', password='root123', database='ahub_db')
        cursor = conn.cursor()
        entries = []

        for table, col in [("mentors", "image_url"), ("team_members", "image_url"),
                           ("board_members", "image_url"), ("case_studies", "image_url")]:
            cursor.execute(f"SELECT id, {col} FROM {table} WHERE {col} IS NOT NULL")
            for row in cursor.fetchall():
                entries.append(parse_url(row[1], row[0], table))

        cursor.execute("SELECT id, logo_url FROM startups WHERE logo_url IS NOT NULL")
        for row in cursor.fetchall():
            entries.append(parse_url(row[1], row[0], "startups_logo"))

        cursor.execute("SELECT id, image_url FROM vision_mission WHERE image_url IS NOT NULL")
        for row in cursor.fetchall():
            entries.append(parse_url(row[1], row[0], "vision_mission"))

        cursor.execute("SELECT id, image_url FROM infrastructure_items WHERE image_url IS NOT NULL")
        for row in cursor.fetchall():
            entries.append(parse_url(row[1], row[0], "infrastructure"))

        conn.close()
        return entries
    except Exception as e:
        print(f"  [ERROR] DB query failed: {e}")
        return []


def parse_url(url, record_id, table):
    clean = url.lstrip("/")
    m = re.match(r'^api/public/media/(.+?)/(.+)$', clean)
    if m:
        subdir, filename = m.group(1), m.group(2)
    else:
        subdir, filename = "unknown", clean
    return {"subdir": subdir, "filename": filename, "full_url": url, "table": table, "record_id": record_id}


def find_nexus_file_by_name(db_filename, nexus_subdir_str):
    if nexus_subdir_str is None:
        return None
    nexus_dir = NEXUS_ASSETS / nexus_subdir_str
    if not nexus_dir.exists():
        for d in NEXUS_ASSETS.iterdir():
            if d.is_dir() and d.name.lower() == nexus_subdir_str.lower():
                nexus_dir = d
                break
    if not nexus_dir.exists():
        return None

    name_no_ext = os.path.splitext(db_filename)[0]
    name_clean = re.sub(r'_[a-f0-9]{8,}$', '', name_no_ext).replace('_', ' ').lower().strip()
    name_plain = re.sub(r'[^a-z0-9\s]', '', name_clean)

    best = (None, 0)
    for f in nexus_dir.iterdir():
        if not f.is_file():
            continue
        fn = f.stem.lower().strip()
        fn_plain = re.sub(r'[^a-z0-9\s]', '', fn)
        if name_plain == fn_plain:
            return f
        score = SequenceMatcher(None, name_plain, fn_plain).ratio()
        if score > best[1]:
            best = (f, score)
    return best[0] if best[1] > 0.5 else None


def copy_db_mapped_assets(entries):
    success = 0
    failed = 0
    for entry in entries:
        subdir = entry["subdir"]
        filename = entry["filename"]
        target_dir = BACKEND_UPLOADS / subdir
        target = target_dir / filename

        if target.exists():
            print(f"  [OK] Already exists: {subdir}/{filename}")
            success += 1
            continue

        nexus_subdir = CATEGORY_MAP.get(subdir)
        src = find_nexus_file_by_name(filename, nexus_subdir)
        if src is None and nexus_subdir:
            for ns in set(v for v in CATEGORY_MAP.values() if v):
                src = find_nexus_file_by_name(filename, ns)
                if src:
                    break

        if src is None:
            print(f"  [!!] NOT FOUND in nexus: {subdir}/{filename}")
            failed += 1
            continue

        target_dir.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, target)
        print(f"  [OK] Copied: {src.name} -> {subdir}/{filename}")
        success += 1

    return success, failed


def bulk_copy_category(upload_subdir, nexus_subdir):
    if nexus_subdir is None:
        return 0
    src_dir = NEXUS_ASSETS / nexus_subdir
    dst_dir = BACKEND_UPLOADS / upload_subdir
    if not src_dir.exists():
        return 0
    dst_dir.mkdir(parents=True, exist_ok=True)
    count = 0
    for f in src_dir.iterdir():
        if f.is_file():
            dst = dst_dir / f.name
            if not dst.exists():
                shutil.copy2(f, dst)
                count += 1
    return count


def main():
    print("\n=== Sync Assets: Nexus -> Backend Uploads ===")
    print("Step 1: Query database for image URLs...")
    entries = load_db_image_urls()
    print(f"  Found {len(entries)} DB image references")

    if entries:
        print("\nStep 2: Copy DB-referenced assets...")
        s, f = copy_db_mapped_assets(entries)
        print(f"  DB assets: {s} copied, {f} not found")
    else:
        print("  (no DB entries - skipping DB mapping)")

    if not entries or f > 0:
        print("\nStep 3: Bulk copy all assets from nexus categories...")
        total = 0
        for upload_subdir, nexus_subdir in CATEGORY_MAP.items():
            c = bulk_copy_category(upload_subdir, nexus_subdir)
            if c > 0:
                print(f"  Copied {c} files: {nexus_subdir} -> {upload_subdir}")
                total += c

        hero_dir = BACKEND_UPLOADS / "hero"
        hero_dir.mkdir(parents=True, exist_ok=True)
        hero_count = 0
        for f in NEXUS_ASSETS.iterdir():
            if f.is_file() and f.suffix.lower() in ('.jpg', '.jpeg', '.png', '.gif', '.webp', '.avif', '.mp4'):
                dst = hero_dir / f.name
                if not dst.exists():
                    shutil.copy2(f, dst)
                    hero_count += 1
        if hero_count:
            print(f"  Copied {hero_count} root assets -> hero")

        total += hero_count
        print(f"  Bulk total: {total} files copied")

    print("\n=== Sync Complete ===")


if __name__ == "__main__":
    main()
