"""为每篇文章生成 AI 配音（edge-tts，走 HTTP，不依赖本机 TTS 引擎）。

用法：在 server 目录下
    python3 scripts/make-tts.py            # 只补缺失的
    python3 scripts/make-tts.py --force    # 全部重生成

产物：uploads/audio/audio-XX.mp3（XX 为文章 id，两位）
"""
import asyncio
import json
import os
import sys

import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INPUT = os.path.join(ROOT, 'data', '_tts-input.json')
OUTDIR = os.path.join(ROOT, 'uploads', 'audio')

# 男女声交替，避免所有文章一个音色
VOICES = ['zh-CN-XiaoxiaoNeural', 'zh-CN-YunxiNeural', 'zh-CN-XiaoyiNeural', 'zh-CN-YunjianNeural']
DISCLAIMER = '本文为健康科普内容，不能替代医生的诊断与治疗建议。'


def build_text(item: dict) -> str:
    parts = [item['title'], item.get('summary') or '']
    parts.extend(item.get('paras') or [])
    text = '。'.join(p.strip('。') for p in parts if p and p.strip())
    return f"{text}。{DISCLAIMER}"


async def make_one(item: dict, force: bool) -> str:
    aid = item['id']
    name = f'audio-{aid:02d}.mp3'
    path = os.path.join(OUTDIR, name)
    if os.path.exists(path) and os.path.getsize(path) > 20000 and not force:
        return f'跳过 {name}（已存在 {os.path.getsize(path)//1024} KB）'

    voice = VOICES[(aid - 1) % len(VOICES)]
    text = build_text(item)
    comm = edge_tts.Communicate(text, voice, rate='-4%')
    await comm.save(path)
    size = os.path.getsize(path)
    return f'生成 {name}  voice={voice}  {len(text)} 字  {size//1024} KB'


async def main():
    force = '--force' in sys.argv
    with open(INPUT, encoding='utf-8') as f:
        items = json.load(f)
    os.makedirs(OUTDIR, exist_ok=True)

    for item in items:
        try:
            print(await make_one(item, force), flush=True)
        except Exception as e:  # 单篇失败不影响其余
            print(f'失败 audio-{item["id"]:02d}.mp3: {e}', flush=True)

    print('全部完成', flush=True)


if __name__ == '__main__':
    asyncio.run(main())
