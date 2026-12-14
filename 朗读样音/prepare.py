"""Optional one-time download. Run in an empty working directory, outside the source tree."""
import hashlib
import shutil
import tarfile
from pathlib import Path
from urllib.request import urlopen

base = 'https://github.com/k2-fsa/sherpa-onnx/releases/download/'
models = [
    ('tts-models', 'kokoro-multi-lang-v1_1',
     'b78e1ac42b852e839cceaafbe88f66806bf5860992d1d7b9a3f2ad1198427aed'),
    ('asr-models', 'sherpa-onnx-paraformer-zh-2023-09-14',
     '9c49fd9c6fb63de8e18c1054cf3d100f804741b7e608e187923cd8ff09fa9f03')
]


def prepare(group, name, expected):
    path = Path(name + '.tar.bz2')
    if not path.exists():
        with urlopen(base + group + '/' + path.name, timeout=120) as src:
            with path.open('xb') as dest:
                shutil.copyfileobj(src, dest)
    digest = hashlib.sha256()
    with path.open('rb') as f:
        for chunk in iter(lambda: f.read(1024*1024), b''):
            digest.update(chunk)
    if digest.hexdigest() != expected:
        raise RuntimeError(f'Unexpected SHA256 for {path}: {digest.hexdigest()}')
    print('SHA256 OK', path)
    if Path(name).exists():
        raise FileExistsError(f'Please extract in a fresh working directory: {name}')
    with tarfile.open(path, 'r:bz2') as tar:
        for entry in tar:
            target = Path(entry.name).resolve()
            if Path(name).resolve() not in (target, *target.parents):
                raise ValueError(entry.name)
            if entry.isdir():
                target.mkdir(exist_ok=True, parents=True)
            elif entry.isfile():
                target.parent.mkdir(exist_ok=True, parents=True)
                with tar.extractfile(entry) as src, target.open('xb') as dest:
                    shutil.copyfileobj(src, dest)
            else:
                raise ValueError(entry.name)


if __name__ == '__main__':
    for model in models:
        prepare(*model)
