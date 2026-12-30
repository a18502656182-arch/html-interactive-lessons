import json,urllib.request,os,sys,concurrent.futures as cf
H={'User-Agent':'blender-tool'}
def g(u):
    return urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=60).read()
def files(a): return json.loads(g('https://api.polyhaven.com/files/'+a))
def model(a,res='1k'):
    d=f'ph/{a}';os.makedirs(d,exist_ok=True);f=files(a)['gltf'][res]['gltf'];L=[(f['url'],f'{d}/{a}.gltf')]+[(v['url'],f'{d}/{k}') for k,v in f['include'].items()]
    for u,p in L:
        os.makedirs(os.path.dirname(p),exist_ok=True)
        if not os.path.exists(p): open(p,'wb').write(g(u))
    return a,sum(os.path.getsize(p) for _,p in L)//1024
def tex(a,res='1k',maps=('Diffuse','Rough','nor_gl')):
    d='ph/tex';os.makedirs(d,exist_ok=True);f=files(a)
    for m in maps:
        if m in f: 
            p=f'{d}/{a}_{m}.jpg'
            if not os.path.exists(p): open(p,'wb').write(g(f[m][res]['jpg']['url']))
        else: print(a,'no',m,list(f))
    return a
def hdri(a,res='2k'):
    os.makedirs('ph/hdri',exist_ok=True);p=f'ph/hdri/{a}.hdr'
    if not os.path.exists(p): open(p,'wb').write(g(files(a)['hdri'][res]['hdr']['url']))
    return a,os.path.getsize(p)//1024
