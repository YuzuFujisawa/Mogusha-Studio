"""Read V11.1 handoff archives as binary STL. Output *outside* the checkout."""
from pathlib import Path
import hashlib, json, struct, sys, zipfile


def check(root, dest):
    hand = root / 'handoff/v11.1'
    for line in (hand / 'SHA256SUMS').read_text(encoding='utf-8').splitlines():
        digest, name = line.split(maxsplit=1)
        src = root / name if (root / name).is_file() else hand / name
        if hashlib.sha256(src.read_bytes()).hexdigest() != digest:
            raise ValueError(f'Manifest mismatch: {name}')
        print('OK', name)
    for item in json.loads((hand / 'samples.json').read_text(encoding='utf-8')):
        archive = hand / item['file']
        if hashlib.sha256(archive.read_bytes()).hexdigest() != item['sha256']:
            raise ValueError(archive)
        folder = dest / str(item['case_id'])
        folder.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(archive) as pack:
            if pack.testzip() is not None:
                raise ValueError(archive)
            for key in ['front', 'back']:
                data = pack.read(key + '.stl')
                rec = item['parts'][key]
                n = struct.unpack_from('<I', data, 80)[0]
                if n != rec['triangles'] or len(data) != 84 + 50*n or hashlib.sha256(data).hexdigest() != rec['stlSha256']:
                    raise ValueError((archive, key))
                (folder / (key+'.stl')).write_bytes(data)
                print(item['case_id'], key, n, rec['stlSha256'])
            for name in ['print-settings.json','DJ054.json','Ashe-interface.json','preflight.json']:
                data = pack.read(name)
                obj = json.loads(data)
                if name in ('print-settings.json','DJ054.json') and obj != item['settings' if name.startswith('print') else 'draft']:
                    raise ValueError((archive, name))
                (folder / name).write_bytes(data)


if __name__ == '__main__':
    check(Path.cwd(), Path(sys.argv[1]))
