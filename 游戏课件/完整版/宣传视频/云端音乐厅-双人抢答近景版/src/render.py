from pathlib import Path
import os
import shutil
import cv2 as c
import numpy as np

# OpenCV reads ASCII filenames from the scratch directory even on Windows.
root = Path(__file__).resolve().parents[1]
temp = root / "src" / ".work"
temp.mkdir(exist_ok=True)
os.chdir(temp)
if not Path("game/f0551.jpg").exists() or not Path("match.json").exists():
    raise SystemExit("Run node record.cjs first")
shutil.copyfile(root / "assets" / "bare.png", "bare.png")
for original, target in [("live.png", "lower.png"), ("idle.png", "sides.png")]:
    image = c.imdecode(
        np.frombuffer((root / "assets" / original).read_bytes(), np.uint8),
        c.IMREAD_COLOR,
    )
    assert image.shape == (1024, 1536, 3)
    pair = np.hstack([image[576:, 144:656], image[576:, 928:1440]])
    if not c.imwrite(target, pair):
        raise OSError(target)
from reach2 import *
import subprocess as sp

rng = np.random.default_rng(2865)
for ev in events:
    i, j = ev["i"], ev["team"]
    t = motion2(i, j)[3][2:]
    assert np.linalg.norm(contact[i] - t) < 0.01
    print("touch", i, j, t)
for j in range(2):
    trajectories = np.array([motion2(i, j)[3] for i in range(466)])
    print(
        "movement",
        j,
        "max px/frame",
        np.max(np.abs(np.diff(trajectories, axis=0)), axis=0),
    )


# Low frequency, damped handheld movement.
def jitter(a):
    return gaussian_filter1d(rng.normal(size=(552, 4)), a, axis=0) * a**0.5 * 1.86


cam = (
    jitter(25) * [4, 2, 0.21, 2.4]
    + jitter(5) * [1.38, 1.03, 0.044, 0.95]
    + jitter(1.48) * [0.36, 0.31, 0.012, 0.08]
)
yy, xx = np.mgrid[0:1024, 0:1536].astype("f")
mask = (
    0.982
    - 0.053 * ((xx - 771) ** 2 / 768**2 + (yy - 510) ** 2 / 580**2)
    + 0.029 * np.exp(-((xx - 142) ** 2 + (yy - 106) ** 2) / 216000)
)
grade = np.float32(mask[:, :, None] * [0.968, 0.998, 1.022])


def frame(i):
    f, br = scene(i)
    z = render(i, br)
    # Temporal integration of moving subjects over approximately half an exposure
    dt = 0.235 if i < 468 else 0.31
    a = render(i - dt, br)
    b = render(i + dt, br)
    z[550:] = c.addWeighted(
        c.addWeighted(a[550:], 0.5, b[550:], 0.5, 0), 0.578, z[550:], 0.422, 0
    )
    res = mix(f, z)
    res = c.multiply(res, grade, dtype=c.CV_8U)
    # Lens response, slightly warm daylight
    res = c.addWeighted(res, 0.85, c.GaussianBlur(res, (7, 7), 1.25), 0.15, 2.0)
    x, y, r, zoom = cam[i]
    width = 1471 - 18 * S((i - 31) / 208) + 12 * S((i - 449) / 90) + zoom
    centre = (768 + x + 3.8 * math.sin(i * 0.024), 472 + y + 2.4 * math.sin(0.045 * i))
    M = c.getRotationMatrix2D(centre, -0.21 + r, 1728 / width)
    M[:, 2] += np.array([864, 540]) - centre
    return c.warpAffine(res, M, (1728, 1080), flags=c.INTER_CUBIC)


if __name__ == "__main__":
    P = sp.Popen(
        [
            "ffmpeg",
            "-hide_banner",
            "-loglevel",
            "error",
            "-y",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "bgr24",
            "-s",
            "1728x1080",
            "-r",
            "30",
            "-i",
            "-",
            "-an",
            "-c:v",
            "libx264",
            "-crf",
            "15",
            "-preset",
            "fast",
            "-threads",
            "7",
            "-vf",
            "scale=out_color_matrix=bt709,format=yuv420p",
            "-colorspace",
            "bt709",
            "-color_primaries",
            "bt709",
            "-color_trc",
            "bt709",
            "-movflags",
            "+faststart",
            "-metadata",
            "title=云端音乐厅 · 课间双人抢答",
            "-metadata",
            "comment=合成课堂演示 · 无声",
            "newround.mp4",
        ],
        stdin=sp.PIPE,
    )
    for i in range(552):
        img = frame(i)
        P.stdin.write(img.data)
        if i in [36, 115, 187, 205, 289, 364, 438, 457, 495, 527]:
            c.imwrite(
                "check%d.jpg" % i, c.resize(img, (960, 600), interpolation=3), [1, 96]
            )
        if i % 80 == 0:
            print(i, flush=True)
    P.stdin.close()
    assert P.wait() == 0
