"""EXR → 压缩编码的 webp（x/(1+x)）。python pack.py <EXR目录>"""
import bpy, numpy as np, os, sys; from PIL import Image, ImageFilter
I, A = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'assets')
def load(f): i = bpy.data.images.load(os.path.join(I, f)); i.colorspace_settings.name = 'Non-Color'; w, h = i.size; a = np.empty(w * h * 4, 'f4'); i.pixels.foreach_get(a); return a.reshape(h, w, 4)[::-1, :, :3]
def enc(a): y = np.clip(a, 0, None); y = y / (1 + y); return np.where(y < .0031308, y * 12.92, 1.055 * y ** (1 / 2.4) - .055)
for f, n, q, b in (('pano.exr', 'pano', 90, 2.2), ('light_pink.exr', 'light_pink', 90, 0)):
    if not os.path.exists(os.path.join(I, f)): print('缺', f); continue
    a = load(f); print(f, a.shape, 'median', np.median(a), 'max', a.max()); i = Image.fromarray((enc(a) * 255 + np.random.rand(*a.shape) * .99).astype('u1')); i = i.filter(ImageFilter.GaussianBlur(b)) if b else i; i.save(f'{A}/{n}.webp', quality=q, method=6); print(n, os.path.getsize(f'{A}/{n}.webp') // 1024, 'KB')
