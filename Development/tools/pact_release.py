"""Сборка архива для друзей: python Development/tools/pact_release.py 0.14.0
Берёт мод и редактор матча, кладёт в Releases/ проверенный ZIP. Старые файлы в сборку не попадают."""
import hashlib, re, subprocess, sys, zipfile
from pathlib import Path

DEV = Path(__file__).resolve().parents[1]
MOD, BASE, OVER = 'pact_pavlodar_mp', DEV/'campaign-user/mod/pact_nations', DEV/'network-editor-overlay'
ver, NAME = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else "Lobby-Closed")
subprocess.run([sys.executable, str(DEV/'tools/pact_check.py')], check=True, stdout=subprocess.DEVNULL, cwd=DEV.parent)
subprocess.run([sys.executable, str(DEV/'tools/pact_map_check.py')], check=True, stdout=subprocess.DEVNULL, cwd=DEV.parent)
subprocess.run(['node', str(DEV/'build-dev-editor.cjs'), '--network'], check=True)

files = {}
for root in (BASE, OVER):
    for f in sorted(root.rglob('*')):
        if f.is_file():
            rel = f.relative_to(root).as_posix()
            assert rel not in files, f'два файла на одном месте: {rel}'
            files[rel] = f.read_bytes()
guard = files['common/scripted_triggers/pact_director_access.txt'].decode()
rules = files['common/game_rules/pact_director_access.txt'].decode()
assert 'tag = QDV' in guard and 'is_ai = no' in guard and 'option = PACT_DIRECTOR_QDV' in guard, 'редактор открыт не только Давиду'
assert 'default = { name = PACT_DIRECTOR_OFF' in rules, 'редактор должен быть выключен по умолчанию'

d = files['descriptor.mod'].decode('utf-8')
d = re.sub(r'(?m)^name="[^"]+"', 'name="PACT OF PAVLODAR - Match Director"', d)
d = re.sub(r'(?m)^version="[^"]+"', f'version="{ver}"', d).rstrip() + '\n'
files['descriptor.mod'] = d.encode('utf-8')
pack = {f'mod/{MOD}/{k}': v for k, v in files.items()}
pack[f'mod/{MOD}.mod'] = (d + f'path="mod/{MOD}"\n').encode('utf-8')
pack['УСТАНОВКА.txt'] = b'\xef\xbb\xbf' + (DEV/'УСТАНОВКА.txt').read_text(encoding='utf-8').replace('\r\n', '\n').replace('\n', '\r\n').encode('utf-8')

out = DEV.parent/'Releases'/f'PACT-OF-PAVLODAR-v{ver}-{NAME}.zip'
out.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as z:
    for k, v in pack.items():
        z.writestr(zipfile.ZipInfo(k, (2026, 12, 25, 0, 0, 0)), v, zipfile.ZIP_DEFLATED, 6)
with zipfile.ZipFile(out) as z:
    assert set(z.namelist()) == set(pack), 'в архиве не те файлы'
    assert all(z.read(k) == v for k, v in pack.items()), 'архив повреждён'
print(f'{len(files)} файлов мода, {out.stat().st_size/2**20:.1f} МБ, sha256 {hashlib.sha256(out.read_bytes()).hexdigest()[:16]}\n{out}')
