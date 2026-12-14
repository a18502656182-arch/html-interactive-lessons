"""Export from a completed screen in the current working directory."""
import json
import shutil
import subprocess
from pathlib import Path
import numpy as np
import soundfile as sf
from render import normalized, encode, cut, soften
from voice import ROOT, P, SR, init, speak, level, gap, trim
import rank


def separated(tracks):
    seq = [gap(.09)]
    for j, track in enumerate(tracks):
        if j:
            seq.append(gap(1.5))
        seq.append(track)
    return np.concatenate(seq + [gap(.18)])


def verify(path, expected):
    cmd = ['ffprobe', '-v', 'error', '-show_streams', '-of', 'json', str(path)]
    stream, = json.loads(subprocess.check_output(cmd))['streams']
    assert (stream['codec_name'], int(stream['bit_rate']), stream['channels'],
            int(stream['sample_rate'])) == ('mp3', 96000, 1, SR), path
    x, sr = sf.read(path, dtype='float32')
    assert sr == SR and 0 <= len(x) - len(expected) < 576, (path, len(x), len(expected))
    assert np.isfinite(x).all() and np.max(np.abs(x)) < .999, path
    corr = np.corrcoef(expected, x[:len(expected)])[0, 1]
    assert corr > .98, (path, corr)
    print(path.name, f'{len(x)/sr:.3f}s', f'{corr:.4f}')


def main():
    good = rank.tables(ROOT)
    print(len(good), 'eligible')
    if len(good) < 3:
        raise RuntimeError('Fewer than three candidates meet the accuracy threshold')
    report = ROOT/'试听.html'
    left, right = report.read_text('utf8').split('/*BEGIN*/')
    payload = dict(poems=P, winners=[
        [r['sid'], f"{r['total']:.2f}", f"{r['acc']:.2f}", f"{r['speed']:.2f}"]
        for r in good[:3]])
    report.write_text(left + '/*BEGIN*/' + json.dumps(payload, ensure_ascii=False)
                      + '/*END*/' + right.split('/*END*/')[1], 'utf8')
    init()
    single, album = ROOT/'单首', ROOT/'合集'
    for d in single, album:
        d.mkdir(exist_ok=True)
    compare = []
    for n, row in enumerate(good[:3], 1):
        sid = row['sid']
        tag = f'{n}号_SID{sid:02d}'
        tracks = []
        for i, (title, _, _) in enumerate(P):
            p = single/f'{tag}_{title}.mp3'
            shutil.copyfile(Path('scored')/f'{sid:02d}-{i}.mp3', p)
            y, _ = normalized(sid, i)
            verify(p, separated([y]))
            tracks.append(y)
        joined = separated(tracks)
        p = album/f'{tag}_五首.mp3'
        encode(joined, p)
        verify(p, joined)
        cue = speak(good[0]['sid'], '一二三'[n-1]+'号，静夜思。')
        label = level(soften(trim(cue[:cut(cue, .40, .075)]), .070))
        compare.append(np.concatenate([label, gap(.8), tracks[0]]))
    p = ROOT/'静夜思_三声对比.mp3'
    joined = separated(compare)
    encode(joined, p)
    verify(p, joined)
    assert len(list(ROOT.rglob('*.mp3'))) == 19


if __name__ == '__main__':
    main()
