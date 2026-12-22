import sys,glob,os
R='/home/user/a18502656182-arch/html-interactive-lessons/小学科学3D课件'; D=os.path.dirname(os.path.abspath(__file__))
js='\n'.join(open(f).read() for f in [R+'/engine/core.js',R+'/engine/vendor/three-pro.min.js',R+'/engine/render3d.js',R+'/engine/glass.js',D+'/base.js'])+'\nconst STY={};\n'+'\n'.join(open(f).read() for f in sorted(glob.glob(D+'/[A-F].js')))
open(D+'/s.html','w').write('<!doctype html><meta charset=utf-8><style>html,body{margin:0;height:100%;overflow:hidden;background:#000}#h{position:fixed;inset:0}</style><div id=h></div><script>'+js.replace('</script','<\\/script')+'</script>')
