#!/usr/bin/env python3
"""Local Studio cover builder. Requires Python 3 + Pillow, ffprobe and ffmpeg."""
import argparse
import io
import json
import math
import os
from pathlib import Path
import shutil
import statistics
import subprocess
import tempfile

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageStat

ROOT = Path(__file__).resolve().parents[1]
STUDIO = ROOT / 'public/textures/studio'
NAMES = [f'video-{i:02}' for i in range(1, 21)]
LOCAL = ['-protocol_whitelist', 'file', '-format_whitelist', 'mov']


def run(*args):
    result = subprocess.run(args, stdin=subprocess.DEVNULL, capture_output=True)
    if result.returncode:
        raise ValueError(result.stderr.decode(errors='replace').strip() or 'media command failed')
    return result.stdout


def probe(path):
    data = json.loads(run('ffprobe', '-v', 'error', *LOCAL, '-select_streams', 'V:0',
                          '-show_entries', 'stream=index,duration:format=duration', '-of', 'json', str(path)))
    if not data.get('streams'):
        raise ValueError('no video stream')
    s = data['streams'][0]
    duration = float(s.get('duration') or data['format']['duration'])
    if not math.isfinite(duration) or duration <= 0:
        raise ValueError('no usable duration')
    return duration, s['index']


def frame(path, stream, t, limit):
    # Default FFmpeg autorotation precedes this filter. Convert display aspect
    # ratio (including non-square pixels) to a square-pixel raster without crop.
    scale = (f"scale=w='max(1,round(min(min(ih,{limit}),{limit}/dar)*dar))':"
             f"h='max(1,round(min(min(ih,{limit}),{limit}/dar)))',setsar=1")
    raw = run('ffmpeg', '-v', 'error', '-nostdin', *LOCAL, '-ss', f'{t:.6f}', '-i', str(path),
              '-map', f'0:{stream}', '-frames:v', '1', '-vf', scale, '-c:v', 'png',
              '-f', 'image2pipe', 'pipe:1')
    if not raw:
        raise ValueError('no decoded frame')
    with Image.open(io.BytesIO(raw)) as image:
        return image.convert('RGB')


def rank(before, center, after):
    gray = center.convert('L')
    hist = gray.histogram()
    if sum(hist[:21]) / sum(hist) > .87 or ImageStat.Stat(gray).stddev[0] < 8:
        return None
    edges = gray.filter(ImageFilter.FIND_EDGES)
    if min(edges.size) > 2:
        edges = edges.crop((1, 1, edges.width - 1, edges.height - 1))
    # Compare the same region in adjacent moments; abrupt changes and fades
    # are worse cover candidates. Refuse rather than substitute a black frame.
    changes = [ImageStat.Stat(ImageChops.difference(center, other)).mean for other in (before, after)]
    jump = max(statistics.mean(channels) for channels in changes)
    if jump > 34:
        return None
    return ImageStat.Stat(edges).mean[0] - .7 * jump


def choose(path, duration, stream):
    offset = min(.15, duration * .015)
    candidates = []
    for pct in range(20, 71, 5):
        t = duration * pct / 100
        samples = [frame(path, stream, moment, 256) for moment in (t-offset, t, t+offset)]
        score = rank(*samples)
        if score is not None:
            candidates.append((score, t))
    if not candidates:
        raise ValueError('all candidate frames rejected; review original manually')
    return max(candidates)[1]


def build(folder):
    missing = [f'{name}.mp4' for name in NAMES if not (folder / f'{name}.mp4').is_file()]
    tools = [name for name in ('ffmpeg', 'ffprobe') if not shutil.which(name)]
    problems = []
    if missing:
        problems.append('Missing local originals: ' + ', '.join(missing))
    if tools:
        problems.append('Missing on PATH: ' + ', '.join(tools))
    if problems:
        raise ValueError('\n'.join(problems))
    for name in ('ffmpeg', 'ffprobe'):
        run(name, '-version')
    paths = [(folder / f'{name}.mp4').resolve(strict=True) for name in NAMES]
    if len({(p.stat().st_dev, p.stat().st_ino) for p in paths}) != len(paths):
        raise ValueError('two numbers point to the same original; check assignment')
    sheet = Image.new('RGB', (4 * 240, 5 * 166), '#202020')
    draw = ImageDraw.Draw(sheet)
    with tempfile.TemporaryDirectory(prefix='.studio-frames-', dir=STUDIO) as tmp:
        stage = Path(tmp)
        for i, (name, path) in enumerate(zip(NAMES, paths)):
            try:
                duration, stream = probe(path)
                t = choose(path, duration, stream)
                cover = frame(path, stream, t, 1600)
                cover.save(stage / f'{name}.jpg', quality=90, optimize=True)
                cover.thumbnail((232, 136), Image.Resampling.LANCZOS)
                x, y = (i % 4) * 240, (i // 4) * 166
                sheet.paste(cover, (x + (240-cover.width)//2, y + (136-cover.height)//2))
                draw.text((x + 6, y + 142), f'{name}  {t:.2f}s', fill='white')
            except (ValueError, OSError, KeyError) as error:
                raise ValueError(f'{name}: {error}') from error
        sheet.save(stage / 'contact-sheet.jpg', quality=92)
        dest = STUDIO / 'covers'
        dest.mkdir(exist_ok=True)
        for p in stage.iterdir():
            os.replace(p, dest / p.name)
        print(f'20 covers + contact-sheet.jpg: {dest}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path, help='local folder containing verified video-01.mp4 through video-20.mp4')
    try:
        build(parser.parse_args().source.expanduser().resolve())
    except (OSError, ValueError) as error:
        parser.exit(1, f'{error}\n')
