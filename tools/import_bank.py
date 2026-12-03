"""Build and verify the Kelas 1–12 TXT collection using the Python standard library.

python tools/import_bank.py
python tools/import_bank.py --check
python tools/import_bank.py --source-dir PATH --output PATH

Each JSON row has ID, type, difficulty, topic, prompt, key and explanation.
An integer indexes one string; an integer list indexes lines joined with LF.
"""

import argparse
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
import re
import tempfile
from zipfile import ZipFile


ARCHIVE = re.compile(r"Bank_Soal_Lengkap_Kelas_1-12_TXT(?: \(\d+\))?\.zip")
SUBJECT = re.compile(r"Kelas_(0[1-9]|1[0-2])/([a-z_]+)_1000_soal\.txt")
EXCLUDED = {"christian", "catholic", "hindu", "buddha", "confucian"}
NOTES = {"00_BACA_DULU.txt", "INDEKS_PAKET.txt", "HASIL_VALIDASI.txt"}
RECORD = re.compile(
    r"^\[SOAL (\d{4})\]\nID: ([^\n]+)\nTipe: ([^\n]+)\n"
    r"Kesulitan rancangan: ([^\n]+)\nTopik: ([^\n]+)\n"
    r"SOAL:\n(.+?)\nJAWABAN:\n(.+?)\nPEMBAHASAN:\n(.+?)\n\[AKHIR SOAL\]$",
    re.MULTILINE | re.DOTALL,
)


def encoded_json(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).encode("utf-8")


def archive_digest(path):
    digest = sha256()
    with path.open("rb") as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def read_source(archive, name, grade, slug):
    source = archive.read(name).decode("utf-8-sig")
    title = re.search(r"^Mata pelajaran: ([^\n]+)$", source, re.MULTILINE)
    if not title or "\r" in source:
        raise ValueError(f"Unrecognized source header or line endings in {name}")
    if source.count("\n[SOAL ") != 1000 or source.count("\n[AKHIR SOAL]") != 1000:
        raise ValueError(f"Invalid record framing in {name}")
    rows = []
    for index, match in enumerate(RECORD.finditer(source), start=1):
        number, *row = match.groups()
        if number != f"{index:04d}" or row[0] != f"K{grade:02d}-{slug.upper()}-{number}":
            raise ValueError(f"Unrecognized source ID {row[0]} in {name}")
        # Never allow a missing section/marker to consume the next source record.
        if any("\n[SOAL " in field or "\n[AKHIR SOAL]" in field for field in row):
            raise ValueError(f"Unbalanced record in {row[0]}")
        rows.append(row)
    types = Counter(row[1] for row in rows)
    if len(rows) != 1000 or len(types) != 10 or set(types.values()) != {100}:
        raise ValueError(f"Invalid row or question-type count in {name}")
    return title.group(1), rows


def dictionary_encode(rows):
    indices = {}
    strings = []

    def intern(line):
        if line not in indices:
            indices[line] = len(strings)
            strings.append(line)
        return indices[line]

    def field(text):
        return [intern(line) for line in text.split("\n")] if "\n" in text else intern(text)

    encoded = [[field(value) for value in row] for row in rows]
    return {"strings": strings, "rows": encoded}


def verify_rows(payload, rows):
    data = json.loads(payload)
    strings = data["strings"]
    if len(rows) != len(data["rows"]) or len(strings) != len(set(strings)):
        raise ValueError("Invalid dictionary or row count")
    for encoded, original in zip(data["rows"], rows):
        restored = ["\n".join(strings[i] for i in token) if isinstance(token, list)
                    else strings[token] for token in encoded]
        if restored != original:
            raise ValueError(f"Source text did not round-trip for {original[0]}")


def build(source_dir, output, check):
    paths = sorted(p for p in source_dir.iterdir() if p.is_file() and ARCHIVE.fullmatch(p.name))
    if not paths:
        raise ValueError(f"No matching archives in {source_dir}")
    hashes = {archive_digest(path) for path in paths}
    if len(hashes) != 1:
        raise ValueError("Archive contents differ. Review source revisions before merging.")
    manifest = []
    excluded = Counter()
    total_bytes = 0
    output.mkdir(parents=True, exist_ok=True)
    with ZipFile(paths[0]) as archive, tempfile.TemporaryDirectory(dir=output.parent) as temporary:
        if len(set(archive.namelist())) != len(archive.namelist()):
            raise ValueError("Duplicate member names in ZIP")
        # All input archives have the same full-file digest; CRC checks include the excluded members.
        damaged = archive.testzip()
        if damaged is not None:
            raise ValueError(f"Damaged ZIP member: {damaged}")
        stage = Path(temporary)
        for name in sorted(archive.namelist()):
            if name in NOTES:
                continue
            match = SUBJECT.fullmatch(name)
            if not match:
                raise ValueError(f"Unexpected ZIP member: {name}")
            grade, slug = int(match[1]), match[2]
            if slug in EXCLUDED:
                excluded[slug] += 1
                continue
            title, rows = read_source(archive, name, grade, slug)
            payload = encoded_json(dictionary_encode(rows))
            version = sha256(payload).hexdigest()[:16]
            filename = f"k{grade:02d}-{slug}.{version}.json"
            url = f"bank-data/{filename}"
            if check:
                actual = (output / url).read_bytes()
                if actual != payload:
                    raise ValueError(f"Asset differs from source: {url}")
            else:
                target = stage / filename
                target.write_bytes(payload)
                actual = target.read_bytes()
            verify_rows(actual, rows)
            manifest.append(dict(grade=grade, slug=slug, title=title, url=url, count=len(rows)))
            total_bytes += len(payload)
        if len(manifest) != 219 or excluded != Counter({slug: 12 for slug in EXCLUDED}):
            raise ValueError(f"Unexpected corpus coverage: {len(manifest)} included, {dict(excluded)} excluded")
        manifest_bytes = b"globalThis.BANK_PACKS=" + encoded_json(manifest) + b";\n"
        manifest_file = output / "bank-manifest.js"
        if check:
            if manifest_file.read_bytes() != manifest_bytes:
                raise ValueError("Manifest differs from verified source")
        else:
            (output / "bank-data").mkdir(exist_ok=True)
            for pack in manifest:
                destination = output / pack["url"]
                (stage / destination.name).replace(destination)
            staged_manifest = stage / manifest_file.name
            staged_manifest.write_bytes(manifest_bytes)
            staged_manifest.replace(manifest_file)
    print(f"{len(paths)} archive(s), SHA-256 {next(iter(hashes))}")
    print(f"{len(manifest)} packs, {sum(p['count'] for p in manifest):,} records, "
          f"{total_bytes:,} JSON bytes, {sum(excluded.values())} excluded packs; all 7 fields verified.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-dir", type=Path, default=Path.home() / "Downloads")
    parser.add_argument("--output", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument("--check", action="store_true", help="Verify existing output without modifying it")
    args = parser.parse_args()
    build(args.source_dir, args.output.resolve(), args.check)
