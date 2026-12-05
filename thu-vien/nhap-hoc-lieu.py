import argparse
import hashlib
import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SOURCES = {
    2: 'SPIKE Level 2-20261114T010406Z-1-001',
    3: 'SPIKE Level 3-20261121T013458Z-1-001',
    5: 'SPIKE Level 5-20261205T050833Z-1-001',
}
TYPES = {
    '.pdf': 'PDF', '.pptx': 'PowerPoint', '.docx': 'Word', '.xlsx': 'Excel',
    '.jpg': 'Ảnh', '.jpeg': 'Ảnh', '.png': 'Ảnh', '.webp': 'Ảnh',
    '.mp4': 'Video', '.mov': 'Video', '.heic': 'Ảnh', '.heif': 'Ảnh',
    '.llsp3': 'Dự án SPIKE', '.sb3': 'Dự án Scratch', '.txt': 'Văn bản',
}
parser = argparse.ArgumentParser(description='Nhập học liệu STEM từ thư mục nguồn')
parser.add_argument('source', type=Path, nargs='?', default=Path.home() / 'Downloads')
args = parser.parse_args()
media = ROOT / 'media'
media.mkdir(exist_ok=True)
courses = []

def ordered(paths):
    return sorted(paths, key=lambda path: [int(part) if part.isdigit() else part.casefold()
                                           for part in re.split(r'(\d+)', path.name)])

def resource(path, base):
    relative = path.relative_to(base).as_posix()
    extension = path.suffix.lower()
    if not re.fullmatch(r'\.[a-z0-9]{1,12}', extension):
        extension = '.bin'
    asset_id = hashlib.sha256(relative.encode()).hexdigest()[:24]
    filename = asset_id + extension
    dest = media / filename
    if not dest.exists() or dest.stat().st_size != path.stat().st_size or dest.stat().st_mtime_ns != path.stat().st_mtime_ns:
        shutil.copy2(path, dest)
        for suffix in ('.pdf', '.jpg', '.mp4'):
            (media / f'{asset_id}-preview{suffix}').unlink(missing_ok=True)
    label = TYPES.get(extension, 'Tệp gốc')
    kind = {'.pdf': 'pdf', '.mp4': 'video', '.mov': 'video', '.jpg': 'image',
            '.jpeg': 'image', '.png': 'image', '.webp': 'image'}.get(extension, 'file')
    preview = f'{asset_id}-preview.pdf'
    result = dict(name=path.name, folder=path.parent.relative_to(base).as_posix(),
                  url=f'media/{filename}', label=label, kind=kind,
                  preview=f'media/{preview}' if (media / preview).is_file() else None)
    for suffix, browser_kind, browser_label in (('.jpg', 'image', 'Ảnh'), ('.mp4', 'video', 'Video')):
        browser_preview = f'{asset_id}-preview{suffix}'
        if (media / browser_preview).is_file():
            result.update(browserPreview=f'media/{browser_preview}', kind=browser_kind, label=browser_label)
            break
    return result

def files(folder):
    return ordered(p for p in folder.rglob('*') if p.is_file() and not p.name.startswith('~$'))

def lesson(key, title, paths, legacy=False):
    return dict(id=key, title=title, resources=paths, legacy=legacy)

for level, outer in SOURCES.items():
    base = args.source / outer / f'SPIKE Level {level}'
    if not base.is_dir():
        parser.error(f'Thiếu thư mục {base}')
    teaching = base / 'BaiGiang' if (base / 'BaiGiang').is_dir() else base
    lessons = []
    for folder in ordered(p for p in teaching.iterdir() if p.is_dir()):
        match = re.match(r'^B(?:ai|ài)?\s*(\d+)\s*[.\-_: ]*', folder.name, re.I)
        title = f'Bài {int(match[1])} · {folder.name[match.end():].strip()}' if match else folder.name
        key = f'bai-{int(match[1])}' if match else folder.name
        lessons.append(lesson(key, title, [resource(p, base) for p in files(folder)], level == 3 and key == 'bai-5'))
    extra = [p for p in files(base) if not any(folder in p.parents for folder in teaching.iterdir() if folder.is_dir())]
    if extra:
        lessons.append(lesson('tai-lieu', 'Tài liệu của Level', [resource(p, base) for p in extra]))
    courses.append(dict(id=f'spike-{level}', track='SPIKE', title=f'Level {level}', lessons=lessons))

scratch = args.source / 'SCRATCH-20261205T050926Z-1-001' / 'SCRATCH'
if not scratch.is_dir():
    parser.error(f'Thiếu thư mục {scratch}')
for folder in ordered(p for p in scratch.iterdir() if p.is_dir()):
    level = re.search(r'LEVEL\s*(\d+)', folder.name, re.I)
    key = f'scratch-{level[1]}' if level else ('scratch-bootcamp' if 'BOOTCAMP' in folder.name else 'scratch-de-thi')
    title = f'Level {level[1]}' if level else ('Bootcamp' if key.endswith('bootcamp') else 'Đề thi Tin học trẻ')
    groups = {}
    for file in files(folder):
        stem = re.sub(r'\.pptx$', '', file.stem, flags=re.I)
        teaching = file.parent == folder or file.parent.name == 'BÀI GIẢNG'
        number = re.match(r'^(?:L\d+\.(?:THT-)?\s*)?B(?:ài|ai)?\s*(\d+)\b[ ._-]*', stem, re.I) if teaching else None
        if level and level[1] == '4' and not number and teaching:
            number = re.match(r'^(\d+)\.\s*', stem)
        if number and level:
            lesson_id = f'bai-{int(number[1])}'
            topic = stem[number.end():].strip()
            if not topic or re.match(r'B[aà]i t[aậ]p', topic, re.I):
                topic = ''
            label = f'Bài {int(number[1])}' + (f' · {topic}' if topic else '')
        elif not level and key.endswith('bootcamp'):
            lesson_id, label = stem.casefold(), stem
        else:
            label = file.relative_to(folder).parts[0] if file.parent != folder else 'Tài liệu chung'
            lesson_id = label.casefold()
        group = groups.setdefault(lesson_id, lesson(lesson_id, label, []))
        if ' · ' in label and ' · ' not in group['title']:
            group['title'] = label
        group['resources'].append(resource(file, scratch))
    lessons = [groups[k] for k in sorted(groups, key=lambda k: (not k.startswith('bai-'), int(k[4:]) if k.startswith('bai-') else k))]
    courses.append(dict(id=key, track='Scratch', title=title, lessons=lessons))
temp = ROOT / 'catalog.tmp'
temp.write_text(json.dumps(courses, ensure_ascii=False, indent=2), encoding='utf-8')
temp.replace(ROOT / 'catalog.json')
print(f'{len(courses)} groups, {sum(len(c["lessons"]) for c in courses)} entries, {sum(len(l["resources"]) for c in courses for l in c["lessons"])} files')
