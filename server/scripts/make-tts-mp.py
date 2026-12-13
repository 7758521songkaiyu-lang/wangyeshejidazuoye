"""生成小程序随包的轻量配音（标题 + 摘要，约 25 秒），控制主包体积。

服务端 uploads/audio/ 保留完整版（H5 端播放）；
小程序 src/static/uploads/audio/ 放摘要版（受主包 2MB 限制）。

用法：python3 scripts/make-tts-mp.py
"""
import asyncio
import json
import os
import subprocess
import sys

import edge_tts
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INPUT = os.path.join(ROOT, 'data', '_tts-input.json')
OUTDIR = os.path.join(ROOT, '..', 'mobile', 'src', 'static', 'uploads', 'audio')
TMP = os.path.join(ROOT, 'data', '_tmp-tts')

VOICES = ['zh-CN-XiaoxiaoNeural', 'zh-CN-YunxiNeural', 'zh-CN-XiaoyiNeural', 'zh-CN-YunjianNeural']


def build_text(item: dict) -> str:
    title = item['title'].rstrip('。')
    summary = (item.get('summary') or '').rstrip('。')
    return f"{title}。{summary}。完整内容请阅读正文。"


async def make(item: dict, ffmpeg: str) -> str:
    aid = item['id']
    name = f'audio-{aid:02d}.mp3'
    raw = os.path.join(TMP, name)
    final = os.path.join(OUTDIR, name)

    await edge_tts.Communicate(build_text(item), VOICES[(aid - 1) % len(VOICES)], rate='-2%').save(raw)

    # 转 24kbps / 22050Hz 单声道，体积压到原来的三分之一
    subprocess.run(
        [ffmpeg, '-v', 'error', '-y', '-i', raw, '-ac', '1', '-ar', '22050', '-b:a', '24k', final],
        check=True,
    )
    return f'{name}  {os.path.getsize(final)//1024} KB'


async def main():
    os.makedirs(OUTDIR, exist_ok=True)
    os.makedirs(TMP, exist_ok=True)
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()

    with open(INPUT, encoding='utf-8') as f:
        items = json.load(f)

    total = 0
    for item in items:
        try:
            line = await make(item, ffmpeg)
            print('生成', line, flush=True)
            total += int(line.split()[-2])
        except Exception as e:
            print(f'失败 audio-{item["id"]:02d}: {e}', flush=True)

    print(f'合计约 {total} KB', flush=True)


if __name__ == '__main__':
    asyncio.run(main())
