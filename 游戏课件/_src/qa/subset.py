# coding: utf-8
"""Optional type refresh: two unmodified Google Fonts in CLI argument folder as noto.ttf and kuai.ttf. Build uses committed OFL subsets."""
from fontTools.ttLib import TTFont
from fontTools.subset import Subsetter
from fontTools.varLib.instancer import instantiateVariableFont
from pathlib import Path
import sys,re
src=Path(__file__).resolve().parents[1]
text=''.join(p.read_text('utf-8') for p in [*src.glob('*.src.html'),*src.glob('art/*.*'),*src.glob('*.py'),*src.parent.glob('_design/*.md')] if p.is_file())
text+='''所有色板比例测试剪影标注稿主次面板卡片预览按下禁用常态选中侧背正星泉麦芽屏幕反馈长按锁定暂停设置打开关闭混合入门击中音符森林自选点击木槌准备开始计时对战挑战模式我的单词词表更换读题声音连对读音请选择高低谱号宝石音名拼读选择地鼠错题强化上课返回菜单停止战利品获胜全部答对暂无错题本轮未作答加油结束游戏再来一局自然课堂游戏音符精灵出没闯关冒险手动老师看金色连击恭喜正确答案错误太棒啦红蓝队得分倒计时剩余目标答题冷却胜负成绩题数星星落下触发位置第一二三四五六七八九十单人对战轮胜利奖励对了再想想锁定提示游戏方法看谱选出正确的音收集音符护住城堡：？！·，。，“”（）—、– ×％秒全屏退出好耶砰咚击中慢一步目标命中满分逃跑啦放大招最容易错答成谱号总题数平均反应返回设置需要再练的单词胡萝卜最多连对挑战完成星星冒险家重新继续字母连击魔法答题台森林农场冷却中再听一遍音频'''+''.join(chr(i) for i in range(32,127))
for source,name,chars in [('kuai','happy','识谱小勇士拼读打地鼠太棒了加油胜利挑战完成红队蓝获平局再来一玩次开始冒险游戏继续加油不错哦很棒真厉害完美通关星光花园砰咚好耶！命中'),('noto','noto',text)]:
    f=TTFont(Path(sys.argv[1])/(source+'.ttf'))
    s=Subsetter();s.populate(text=chars);s.subset(f)
    if name=='noto':f=instantiateVariableFont(f,{'wght':800})
    f.flavor='woff2';f.save(src/'fonts'/(name+'.woff2'))
    print(name,len(f.getBestCmap()),set(re.findall('[一-龥]',chars))-set(map(chr,f.getBestCmap())))
