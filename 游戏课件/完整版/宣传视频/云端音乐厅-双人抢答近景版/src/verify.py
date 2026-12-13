"""Check either the published MP4 (default) or a local render."""

from pathlib import Path
import hashlib
import json
import subprocess
import sys

root = Path(__file__).resolve().parents[1]
movie = (
    Path(sys.argv[1]) if len(sys.argv) > 1 else root / "云端音乐厅·双人抢答近景版.mp4"
)
probe = json.loads(
    subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_streams", "-of", "json", str(movie)]
    )
)
(video,) = probe["streams"]
assert (video["codec_type"], video["codec_name"], video["width"], video["height"]) == (
    "video",
    "h264",
    1728,
    1080,
)
assert (video["r_frame_rate"], int(video["nb_frames"])) == ("30/1", 552)
assert abs(float(video["duration"]) - 18.4) < 0.001
subprocess.run(
    ["ffmpeg", "-v", "error", "-xerror", "-i", str(movie), "-f", "null", "-"],
    check=True,
)
sha = hashlib.sha256(movie.read_bytes()).hexdigest()
if len(sys.argv) == 1:
    assert sha == "4264668cba1475579be524e52e22e3436ff38c9956669858914f32a83a62e322"
print("OK: 1728x1080, H.264, 30 fps, 552 frames, 18.4 seconds, no audio")
print("SHA-256", sha)
