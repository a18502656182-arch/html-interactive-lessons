# 载入搭建脚本（到“光、镜头”为止），按材质和用途分组
import sys,os,re
os.environ['VOL']='0';src=open('/tmp/claude-0/s/558936817104/scratchpad/eco/eco.py').read();src=src[:src.index('# ---------- 光、镜头')]
# 记录植物位置
src=src.replace("def put(me,x,y,z=None,s=1,r=0,tilt=0):\n","INST=[]\ndef put(me,x,y,z=None,s=1,r=0,tilt=0):\n    INST.append(((me[0] if isinstance(me,list) else me).name,x,y,gh(x,y) if z is None else z,s,r))\n")
sys.argv=['x','n.png','64','36','1'];exec(src)
DYN={'drp','rain','v','water','crop'}
