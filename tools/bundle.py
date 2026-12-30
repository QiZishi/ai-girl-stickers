"""Build the two release ZIPs from the published images, without uploading them."""
import hashlib
import json
import re
import sys
import zipfile
from pathlib import Path

site = Path(__file__).resolve().parents[1] / 'docs'
out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
url = 'https://qizishi.github.io/ai-girl-stickers/'
data = (site / 'stickers.js').read_text(encoding='utf-8')
items = json.loads(data.split('const stickers = ', 1)[1].split('];', 1)[0] + ']')
assert [o['id'] for o in items] == list(range(1, 1025))
for o in items:
    o['file'] = f"{o['id']:03} {o['label']}.png"
    assert '/' not in o['file'] and chr(92) not in o['file']


def offline_page(a):
    h=(site/'index.html').read_text()
    h=re.sub(r' *<script defer .*?</script>\n','',h)
    h=re.sub(r'<a id="pack".*?</a>',f'<a class="action" href="{url}">在线版</a>',h,flags=re.S)
    h=h.split('  <dialog id="studio"')[0]
    h=h.replace('上方可直接下载整包或查看总览。','上方可以查看总览。').replace('overview.jpg?v=1024a','1024张总览.jpg')
    for n in [22,641]:h=h.replace(f'thumb/{n:03}.webp'+('?v=1' if n==641 else ''),'聊天表情/'+a[n-1]['file'])
    h=re.sub(r'<link rel="stylesheet" href="style\.css[^"]*">', lambda _: '<style>\n'+(site/'style.css').read_text()+'</style>',h)
    js=(site/'app.js').read_text()
    js=re.sub(r'  o\.(?:png|thumb|raw) = `.*?`;\n','',js)
    js=js.replace('  const related =',"  o.png = o.thumb = '聊天表情/' + o.file;\n  const related =")
    js+="\nbyId('edit').onclick=()=>window.open('"+url+"?edit='+visible[current].id,'_blank','noopener');\nbyId('create').onclick=()=>window.open('"+url+"?edit=blank','_blank','noopener');\n"
    h=h.replace('改字 / 加角色','在线改字').replace('>做表情</button>','>在线制作</button>')+'<script>\n'+(site/'stickers.js').read_text()+js+'</script>\n</body></html>\n'
    assert not re.search(r'/Users/|file://|\.env\b|token=|<script defer|<link rel="stylesheet"|thumb/|png/|raw/',h)
    return h


credits="""AI 娘表情包 · https://qizishi.github.io/ai-girl-stickers/
角色参考　EDMOK 整理的蓝色大肥鱼档案馆 https://fisharchive.cc/characters
鲸鱼娘原作　上善无形 https://space.bilibili.com/4456176
DeepSeek 元素二次设计　ZipZipPipe https://space.bilibili.com/4168597
MiniMax 小导演参考　小中大老师 https://www.bilibili.com/video/BV1kK1aztE2u/ 和小海螺同人 https://www.bilibili.com/video/BV1eFus6QEdG/
本套为非官方同人二创，重新绘制动作、表情和道具并另配台词。
场景与梗来源　https://github.com/QiZishi/ai-girl-stickers#角色和灵感
使用说明　https://fisharchive.cc/about#license
本套角色二创采用 CC BY-NC-SA 4.0（署名、非商业性使用、相同方式共享）。
https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans
请保留署名、来源与协议链接。改编时请注明修改，按相同协议分享。
"""
note='解压后打开「点这里选图.html」可离线搜索、预览和选图。「聊天表情」里是 1024 张 512 × 512 透明 PNG。\n做表情或改字需要联网打开网站。选中喜欢的图片后点击「改字 / 加角色」，也可以在首页点「做表情」，在制作台中点「选表情」，输入配文、编号或角色找图。\n\n'+credits

def add(z, name, content):
    # Fixed timestamps and stored PNGs make the release byte-identical across hosts.
    info = zipfile.ZipInfo(name)
    info.create_system = 3
    info.external_attr = 0o100644 << 16
    z.writestr(info, content)


def build(subset):
    name = 'Claude-DeepSeek-108' if subset else 'AI-stickers-1024'
    root = '偏心小鲸鱼108/' if subset else 'AI娘表情包1024/'
    chosen = [o for o in items if not subset or o.get('style') == '偏心小鲸鱼']
    assert len(chosen) == (108 if subset else 1024)
    dest = out / (name + '.zip')
    with zipfile.ZipFile(dest, 'w') as z:
        if subset:
            add(z, root+'使用说明.txt', '偏心小鲸鱼 · Claude 与 DeepSeek 互动专题，共 108 张。\n\n'+credits)
            add(z, root+'小鲸鱼预览.jpg', (site/'whale.jpg').read_bytes())
        else:
            add(z, root+'使用说明.txt', note)
            add(z, root+'1024张总览.jpg', (site/'overview.jpg').read_bytes())
            add(z, root+'精选预览.jpg', (site/'preview.jpg').read_bytes())
            add(z, root+'点这里选图.html', offline_page(items))
        for o in chosen:
            source = site / 'png' / f"{o['id']:03}.png"
            add(z, root+'聊天表情/'+o['file'], source.read_bytes())
    with zipfile.ZipFile(dest) as z:
        assert len(set(z.namelist())) == (110 if subset else 1028)
        assert z.testzip() is None
    with dest.open('rb') as f:
        print(name, dest.stat().st_size, hashlib.file_digest(f, 'sha256').hexdigest())


build(True)
build(False)
