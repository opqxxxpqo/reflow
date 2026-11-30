"""Rebuild the Chinese UX diagrams using Pillow and a CJK font.

Run: python scripts/render_ux_diagrams.py --font <CJK-font-path>
Pillow 13.0.0 was used for the published images.
"""

import argparse
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

parser = argparse.ArgumentParser()
parser.add_argument('--font', default='C:/Windows/Fonts/msyh.ttc')
args = parser.parse_args()
OUT = Path(__file__).resolve().parents[1] / 'docs' / 'images'
OUT.mkdir(parents=True, exist_ok=True)
INK, MUTED, PAPER, LINE = '#203e34', '#53695f', '#f6f5ed', '#cdd6c7'
GREEN, LIME, WHITE, AMBER = '#254b3d', '#deedb1', '#fffef9', '#f4e6cd'


class Canvas:
    def __init__(self, height, title, subtitle):
        self.image = Image.new('RGB', (1800, height), PAPER)
        self.draw = ImageDraw.Draw(self.image)
        self.text(64, 35, 'REFLOW  /  UX DESIGN', 22, MUTED)
        self.text(64, 82, title, 52)
        self.text(64, 160, subtitle, 25, MUTED)
        self.height = height

    def text(self, x, y, text, size=28, color=INK):
        font = ImageFont.truetype(args.font, size)
        self.draw.multiline_text((x, y), text, font=font, fill=color, spacing=14)

    def box(self, xy, fill=WHITE, outline=LINE, radius=22):
        self.draw.rounded_rectangle(xy, radius=radius, fill=fill, outline=outline, width=2)

    def arrow(self, points, color=MUTED):
        self.draw.line(points, fill=color, width=4, joint='curve')
        (x0, y0), (x, y) = points[-2:]
        if x != x0:
            d = 1 if x > x0 else -1
            tri = [(x, y), (x-d*13, y-8), (x-d*13, y+8)]
        else:
            d = 1 if y > y0 else -1
            tri = [(x, y), (x-8, y-d*13), (x+8, y-d*13)]
        self.draw.polygon(tri, fill=color)

    def save(self, name):
        self.text(64, self.height-57, 'v0.1 · 基于当前实现的设计说明 · 手机触摸与系统分享待实测', 21, MUTED)
        self.image.save(OUT / name)


c = Canvas(1100, '用起来，调一调，再带回代码', '用户流程 · 从一次使用中的不顺手，到可审阅的默认布局变更')
cards = [
    (64, 250, '发现问题', '正常创建会话、发送和收藏\n察觉入口的位置不顺手', '用户在使用中形成调整意图'),
    (654, 250, '进入整理', '设置 → 整理布局 → 开始整理\n也可长按设置进入确认', '主动进入，减少模式误切换'),
    (1244, 250, '表达调整', '拖动或用移动按钮\n切换尺寸、隐藏和恢复', '合法区域与固定组件提供边界'),
    (1244, 620, '完成并继续体验', '点完成保存本地布局草稿\n回到 App，继续操作真实功能', '重开后恢复同基准的草稿'),
    (654, 620, '导出确认后的布局', '再次进入整理 → 导出\n通过系统分享把 JSON 交给 Agent', '手动传递完整布局与净变更'),
    (64, 620, '确认源码回写', '预览差异 → 应用 → 测试 → 重建\n正式配置使用新的默认布局', '基准冲突需审阅或重新导出'),
]
for x,y,title,body,note in cards:
    c.box((x,y,x+490,y+260))
    c.text(x+26,y+23,title,34)
    c.text(x+26,y+87,body,25)
    c.text(x+26,y+211,note,21,MUTED)
c.arrow([(554,380),(654,380)])
c.arrow([(1144,380),(1244,380)])
c.arrow([(1489,510),(1489,620)])
c.arrow([(1244,750),(1144,750)])
c.arrow([(654,750),(554,750)])
c.box((64,940,1734,1006),LIME)
c.text(90,953,'体验循环    完成 → 使用 → 再次整理    ｜    退出与恢复    取消本轮调整 / 撤销 / 重做 / 重置源码布局',24)
c.save('user-flow.png')

c = Canvas(1420, '一次布局调整，如何被服务系统接住', '服务蓝图 · 同一位独立开发者同时扮演使用者与源码维护者')
left, top, label_w, col_w = 64, 246, 210, 244
stages = ['接入测试版','真实使用','整理与保存','继续验证','导出与交接','回写与重建']
rows = [
    ('用户行动', ['选择页面和组件\n提出接入要求','创建会话、研究\n发现布局问题','选择组件并调整\n完成或取消','继续点击与输入\n判断是否保留','确认调整意图\n手动传递文件','审阅变更范围\n体验新的默认布局']),
    ('前台触点', ['Agent 对话\n内部测试 APK','研究手记界面\n设置入口','手柄、移动按钮\n尺寸、隐藏仓库','调整后的业务界面\n再次整理入口','导出按钮\n系统分享窗口','Agent 差异说明\n重建后的 App']),
    ('后台处理', ['登记稳定 ID\n定义区域和约束','业务状态持久化\n按当前布局呈现','校验合法性\n完成时写入草稿','读取同基准草稿\n保持业务可操作','生成完整布局 JSON\n包含映射与净差异','检查项目与基准\n更新默认布局文件']),
    ('支持流程', ['Agent / 开发环境\nExpo 构建工具','本地业务存储\n移动系统','纯函数布局引擎\n本地草稿存储','用户手动体验\n自动化回归测试','文件系统与分享\n用户选择传递渠道','受信的本地仓库\nCLI、Git 与构建工具']),
    ('可见证据', ['组件登记表\n可安装测试包','会话、收藏\n待调整的位置','变化后的排列\n提示和可撤销状态','功能操作结果\n重开后的布局','JSON 回传文件\n导出或失败提示','布局 Git diff\n测试结果与新构建']),
]
for i,stage in enumerate(stages):
    x = left+label_w+i*col_w
    c.box((x,top,x+col_w-8,top+70),GREEN,GREEN,14)
    c.text(x+19,top+18,stage,27,WHITE)
row_tops=[340,530,720,910,1100]
for r,((label,values),y) in enumerate(zip(rows,row_tops)):
    c.box((left,y,left+label_w-16,y+150),LIME if r<2 else '#e6eade')
    c.text(left+20,y+48,label,29)
    for i,body in enumerate(values):
        x=left+label_w+i*col_w
        c.box((x,y,x+col_w-8,y+150))
        c.text(x+15,y+32,body,24)
for y,label in [(506,'交互线'),(696,'可见性线'),(886,'内部协作线')]:
    c.text(72,y-8,label,19,MUTED)
    for x in range(280,1740,22):
        c.draw.line((x,y+7,x+11,y+7),fill=MUTED,width=2)
c.text(64,1290,'交接关注点    非法目标即时拒绝 · 保存失败可重试 · 旧基准草稿可导出审阅 · 回写冲突先解决基准差异',24)
c.save('service-blueprint.png')

c = Canvas(1180, '把每一步操作，连到清楚的结果', '交互说明 · 使用模式、编辑会话与源码默认布局的关系')
columns=[(64,'正常使用',GREEN,WHITE),(654,'整理布局',LIME,INK),(1244,'完成后的体验',GREEN,WHITE)]
for x,title,fill,fg in columns:
    c.box((x,246,x+490,610))
    c.box((x+20,266,x+470,336),fill,fill,14)
    c.text(x+43,282,title,31,fg)
c.text(90,370,'点击入口执行真实业务\n输入问题、发送、收藏\n设置中主动进入整理',28)
c.text(680,370,'预览真实业务组件\n用手柄或按钮调整布局\n完成后继续业务操作',28)
c.text(1270,370,'新位置上的入口可用\n布局草稿与业务数据各自保存\n重开后恢复有效草稿',26)
c.arrow([(554,430),(654,430)])
c.arrow([(1144,430),(1244,430)])
notes=[
    (64,680,'完成 / 取消','完成保存本轮草稿并退出。\n取消或系统返回恢复进入前布局。'),
    (654,680,'撤销 / 重做 / 重置','撤销与重做作用于布局历史。\n重置经确认后恢复源码默认排列。'),
    (1244,680,'隐藏 / 恢复 / 固定','隐藏的组件可从仓库恢复。\n设置和消息输入保持固定。'),
]
for x,y,title,body in notes:
    c.box((x,y,x+490,y+192),AMBER)
    c.text(x+25,y+22,title,30)
    c.text(x+25,y+85,body,24)
c.box((64,940,1734,1066),GREEN,GREEN)
c.text(90,961,'带回源码',29,WHITE)
c.text(300,961,'导出当前整理结果 → Agent 预览净变更 → 校验基准与组件约束 → 应用 → 测试与重建',24,WHITE)
c.text(300,1006,'导出可在整理中执行；本机持久保存仍需点完成。正式配置呈现源码默认布局。',24,'#deedb1')
c.save('interaction-guide.png')
print('Rendered 3 UX diagrams in', OUT)
