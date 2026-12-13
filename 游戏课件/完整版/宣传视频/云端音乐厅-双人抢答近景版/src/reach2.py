from poses import *

idle = c.imread("sides.png")
ctx = gl.create_standalone_context()
ctx.enable(gl.BLEND)
ctx.blend_func = gl.ONE, gl.ONE_MINUS_SRC_ALPHA
fb = ctx.simple_framebuffer((1536, 1024), components=4)
vsh = """
#version 330
in vec2 p;
out vec2 uv;
out float shade;
uniform vec4 box;
uniform vec4 rest;
uniform vec4 start;
uniform vec4 endp;
uniform vec4 turn;
uniform vec4 pose;
uniform float mode;
uniform float side;
uniform float fade;
uniform float lum;
uniform vec4 flex;
mat2 rot(float t){return mat2(cos(t),sin(t),-sin(t),cos(t));}
vec2 bone(vec2 pt,vec2 s,vec2 t,vec2 a,vec2 b,float width){
 vec2 ax=normalize(t-s),ay=vec2(-ax.y,ax.x);
 vec2 bx=normalize(b-a),by=vec2(-bx.y,bx.x);
 float u=dot(pt-s,ax)/length(t-s);
 return mix(a,b,u)+by*dot(pt-s,ay)*width;
}
void main(){
 uv=(p-box.xy)/box.zw;
 float d=1.-2.*side;
 vec2 dest=p; shade=1.;
 if(mode<.5){
   vec2 hd=mix(vec2(256,243),vec2(795,248),side);
   vec2 v=p-hd;
   vec2 n=v/vec2(86.,93.);
   float z=78.*exp(-.94*dot(n,n));
   vec3 xyz=vec3(v.x,v.y-90.,z);
   xyz.yz=rot(turn.x)*xyz.yz;
   xyz.xz=rot(turn.y)*xyz.xz;
   xyz.xy=rot(turn.z)*xyz.xy;
   float head=1.-smoothstep(54.,114.,v.y);
   vec2 h=hd+xyz.xy+vec2(0.,90.);
   if(side>.5){
      float f=smoothstep(255.,331.,p.y)*smoothstep(778.,805.,p.x)*(1.-smoothstep(865.,900.,p.x));
      vec2 knot=vec2(823.,275.);
      vec3 k=vec3(knot.x-hd.x,knot.y-hd.y-90.,83.);
      k.yz=rot(turn.x)*k.yz;k.xz=rot(turn.y)*k.xz;k.xy=rot(turn.z)*k.xy;
      vec2 tail=hd+k.xy+vec2(0.,90.)+rot(turn.w)*(p-knot);
      h=mix(h,tail,f);head=max(head,f);
   }
   dest=mix(p,h,head);
   float neck=1.-smoothstep(320.,510.,p.y);
   dest=dest+pose.xy+pose.zw*(.42+.58*neck);
   float pull=smoothstep(18.,104.,v.x*d)*smoothstep(55.,146.,v.y);
   dest.y-=flex.w*pull;
   shade+=.12*turn.y*head-.065*turn.x*head+.015*flex.x;
 }else if(mode<1.5){
   vec2 root=rest.xy;vec2 el=rest.zw;
   vec2 hand=mix(vec2(392.,197.),vec2(631.,215.),side);
   vec2 up=bone(p,root,el,start.xy,start.zw,1.);
   float along=dot(p-root,normalize(el-root));
   vec2 attach=p+pose.xy+pose.zw*vec2(.82,.82)-vec2(0.,flex.w);
   up=mix(attach,up,smoothstep(-12.,64.,along));
   vec2 lo=bone(p,el,hand,start.zw,endp.xy,1.);
   vec2 u=normalize(hand-root);
   float f=smoothstep(-32.,35.,dot(p-el,u));
   dest=mix(up,lo,f);
   float r=dot(p-el,vec2(-u.y,u.x));
   float fabric=sin((p.y+1.4*r)*.14+flex.x)*sin(f*3.14159);
   dest+=u*1.7*fabric;
   shade+=.047*fabric+flex.z*.07-.09*f;
 }else{
   vec2 q=p;
   float ix=mix(394.,628.,side);
   float fingers=smoothstep(3.,13.,d*(p.x-ix))*(1.-smoothstep(147.,172.,p.y));
   float thumb=smoothstep(15.,34.,-d*(p.x-ix))*(1.-smoothstep(151.,192.,p.y));
   float pip=(1.-smoothstep(120.,150.,p.y))*(1.-smoothstep(3.,11.,abs(p.x-ix)));
   q.x+=d*(fingers*flex.y*2.9-thumb*flex.y*5.+pip*flex.x*2.3);
   q.y+=fingers*flex.x*4.5+thumb*flex.y*4.+pip*flex.x*2.;
   float rnd=smoothstep(5.,24.,abs(q.x-ix));
   float curl=(1.-smoothstep(132.,186.,p.y))*rnd;
   q.x+=flex.z*curl*4.;
   dest=bone(q,rest.xy,rest.zw,endp.xy,endp.zw,1.+.025*flex.x-.045*flex.y);
   shade+=.044*flex.y-.07*flex.x+.055*flex.z;
 }
 shade+=lum*(1.-smoothstep(642.,968.,dest.y));
 gl_Position=vec4(dest.x/768.-1.,dest.y/512.-1.,0.,1.);
}
"""
fsh = """
#version 330
uniform sampler2D tex;
in vec2 uv;
uniform float fade;
in float shade;
out vec4 color;
void main(){
 vec4 pix=texture(tex,uv);
 color=vec4(pix.rgb*shade,pix.a)*fade;
}
"""
pr = ctx.program(vertex_shader=vsh, fragment_shader=fsh)


def mesh(img, points, mode, side, anchor, softness=1.0):
    pts = np.array(points, "f")
    x, y, w, h = c.boundingRect(pts)
    l = max(x - 10, 0)
    r = min(x + w + 10, 1024)
    t = max(y - 10, 0)
    b = min(y + h + 10, 448)
    sub = img[t:b, l:r]
    pts = np.vstack([pts, pts[0]])
    s = np.cumsum(np.r_[0, np.linalg.norm(np.diff(pts, axis=0), axis=1) ** 0.54])
    pts = CubicSpline(s, pts, bc_type="periodic")(np.linspace(0, s[-1], len(s) * 14))
    mask = np.zeros((b - t, r - l), "uint8")
    c.fillPoly(mask, [np.int32((pts - [l, t]) * 16)], 255, c.LINE_AA, shift=4)
    a = c.GaussianBlur(mask, (0, 0), softness).astype("f") / 255
    yy, xx = np.mgrid[t:b, l:r]
    if mode == 0:
        bg = np.hstack([board[576:, 144:656], board[576:, 928:1440]])[t:b, l:r]
        ref = c.cvtColor(bg, c.COLOR_BGR2GRAY).astype("f")
        v = c.cvtColor(sub, c.COLOR_BGR2GRAY).astype("f")
        near = c.dilate(a, np.ones((11, 11), np.uint8))
        core = c.erode(a, np.ones((9, 9), np.uint8))
        a = np.where(
            (yy < 258)
            | ((xx > 847) & (yy < 364))
            | ((xx < 729) & (side == 1) & (yy < 327)),
            np.maximum(core, near * S((ref - v) / np.maximum(ref - 39, 10))),
            a,
        )
    if mode == 2:
        grey = c.cvtColor(sub, c.COLOR_BGR2GRAY).astype("f")
        a = np.where(
            yy < 161, c.dilate(a, np.ones((5, 5), np.uint8)) * S((grey - 68) / 124), a
        )
    if mode == 1:
        dark = c.cvtColor(sub, c.COLOR_BGR2GRAY).astype(float)
        trim = (dark > 123) & (np.abs(xx - [391, 639][side]) > 21)
        a = np.where(trim, c.erode(a, np.ones((7, 7), np.uint8)), a)
        a *= S((yy - [191, 212][side]) / 7)
    if mode == 0:
        grey = c.cvtColor(sub, c.COLOR_BGR2GRAY).astype(float)
        trim = (grey > 119) & (yy < 324) & (yy > 226)
        a = np.where(trim, c.erode(a, np.ones((5, 5), np.uint8)), a)
        if img is photo:
            # shade the edge of the jacket under the raised sleeve
            if side == 0:
                a *= 1 - S((xx - 363) / 22) * S((393 - yy) / 34)
            else:
                a *= 1 - S((714 - xx) / 26) * S((414 - yy) / 27)
    rgba = np.uint8(np.dstack([sub * a[:, :, None], a * 255]))
    tex = ctx.texture((r - l, b - t), 4, rgba.tobytes())
    tex.filter = (gl.LINEAR, gl.LINEAR)
    tex.repeat_x = False
    tex.repeat_y = False
    k = 1 if mode == 2 else 3
    Y, X = np.mgrid[t : b + k : k, l : r + k : k]
    ny, nx = Y.shape
    vb = ctx.buffer(np.stack([X, Y], axis=-1).astype("f").tobytes())
    ind = np.arange((ny - 1) * nx).reshape(-1, nx)[:, :-1].ravel()
    ids = np.uint32(ind[:, None] + np.array([0, nx, 1, 1, nx, nx + 1]))
    ib = ctx.buffer(ids.tobytes())
    vao = ctx.vertex_array(pr, [(vb, "2f", "p")], index_buffer=ib)

    def draw(alpha=1):
        pr["rest"].value = anchor
        pr["mode"].value = mode
        pr["side"].value = side
        pr["box"].value = (l, t, r - l, b - t)
        pr["fade"].value = alpha
        tex.use(0)
        vao.render()

    return draw


torso = [
    mesh(
        idle,
        [
            (117, 465),
            (130, 422),
            (151, 392),
            (176, 375),
            (201, 362),
            (220, 338),
            (227, 335),
            (204, 315),
            (178, 275),
            (174, 236),
            (188, 196),
            (218, 167),
            (259, 153),
            (295, 160),
            (314, 173),
            (329, 203),
            (337, 231),
            (335, 255),
            (340, 264),
            (338, 280),
            (337, 296),
            (331, 299),
            (324, 294),
            (312, 318),
            (310, 334),
            (322, 337),
            (333, 353),
            (343, 362),
            (379, 379),
            (398, 401),
            (418, 458),
            (314, 475),
        ],
        0,
        0,
        (0, 0, 0, 0),
        0.86,
    ),
    mesh(
        idle,
        [
            (645, 464),
            (663, 412),
            (680, 392),
            (703, 376),
            (731, 359),
            (743, 340),
            (754, 337),
            (742, 320),
            (725, 300),
            (720, 281),
            (718, 246),
            (720, 214),
            (735, 195),
            (763, 175),
            (800, 165),
            (830, 169),
            (850, 183),
            (866, 204),
            (868, 228),
            (866, 254),
            (866, 282),
            (872, 313),
            (872, 353),
            (891, 374),
            (918, 397),
            (940, 446),
            (925, 469),
            (727, 474),
        ],
        0,
        1,
        (0, 0, 0, 0),
        0.93,
    ),
]
relaxed = torso
torso = [
    mesh(
        photo,
        [
            (111, 466),
            (121, 426),
            (142, 393),
            (162, 381),
            (191, 364),
            (199, 348),
            (220, 334),
            (193, 306),
            (179, 276),
            (174, 237),
            (186, 202),
            (217, 170),
            (260, 155),
            (298, 162),
            (318, 181),
            (335, 220),
            (334, 259),
            (340, 268),
            (336, 293),
            (333, 299),
            (326, 296),
            (323, 290),
            (309, 315),
            (317, 314),
            (328, 322),
            (349, 348),
            (365, 362),
            (369, 374),
            (387, 390),
            (390, 428),
            (385, 468),
            (244, 474),
        ],
        0,
        0,
        (0, 0, 0, 0),
        0.78,
    ),
    mesh(
        photo,
        [
            (672, 465),
            (672, 435),
            (687, 417),
            (711, 391),
            (718, 378),
            (738, 367),
            (753, 354),
            (751, 339),
            (754, 327),
            (732, 309),
            (721, 288),
            (718, 254),
            (720, 216),
            (736, 195),
            (766, 176),
            (798, 165),
            (829, 168),
            (853, 185),
            (865, 210),
            (866, 248),
            (867, 280),
            (871, 319),
            (873, 361),
            (890, 373),
            (922, 399),
            (951, 451),
            (933, 475),
            (726, 476),
        ],
        0,
        1,
        (0, 0, 0, 0),
        0.88,
    ),
]
arms = [
    mesh(
        photo,
        [
            (310, 357),
            (316, 329),
            (342, 308),
            (354, 281),
            (360, 250),
            (360, 225),
            (369, 207),
            (377, 196),
            (394, 192),
            (406, 194),
            (419, 217),
            (424, 251),
            (425, 279),
            (419, 307),
            (419, 341),
            (410, 380),
            (393, 416),
            (370, 406),
            (340, 399),
        ],
        1,
        0,
        (351, 357, 389, 283),
        0.91,
    ),
    mesh(
        photo,
        [
            (755, 364),
            (746, 344),
            (716, 331),
            (687, 317),
            (673, 295),
            (668, 263),
            (665, 236),
            (648, 216),
            (634, 213),
            (616, 217),
            (606, 239),
            (604, 275),
            (614, 306),
            (616, 339),
            (640, 393),
            (672, 434),
            (699, 420),
        ],
        1,
        1,
        (696, 378, 646, 309),
        0.88,
    ),
]
hands = [
    mesh(
        photo,
        [
            (377, 201),
            (375, 182),
            (369, 166),
            (370, 155),
            (378, 146),
            (385, 129),
            (390, 117),
            (394, 113),
            (397, 116),
            (393, 133),
            (392, 139),
            (402, 139),
            (406, 140),
            (407, 144),
            (412, 145),
            (415, 150),
            (420, 154),
            (421, 161),
            (411, 176),
            (407, 188),
            (407, 201),
        ],
        2,
        0,
        (392, 197, 394, 114),
        0.58,
    ),
    mesh(
        photo,
        [
            (616, 223),
            (614, 199),
            (606, 182),
            (601, 167),
            (596, 159),
            (598, 155),
            (605, 156),
            (604, 149),
            (607, 145),
            (614, 146),
            (614, 142),
            (619, 140),
            (625, 144),
            (628, 148),
            (626, 133),
            (624, 117),
            (627, 114),
            (631, 116),
            (638, 141),
            (643, 156),
            (648, 166),
            (653, 154),
            (660, 149),
            (663, 151),
            (660, 161),
            (654, 179),
            (647, 194),
            (646, 220),
        ],
        2,
        1,
        (631, 215, 627, 114),
        0.57,
    ),
]


def sam(v, i):
    i = min(max(0, i), 551)
    a = int(i)
    return v[a] + (v[min(a + 1, 551)] - v[a]) * (i - a)


def motion2(i, j):
    d = 1 - 2 * j
    p = body[j]
    dx, dy, yaw, pitch, roll = sam(p, i)
    x, y, distance = sam(traj[j], i)
    if not j:
        x += 24 * env(i, -8, 15, 12, 22) + 13 * env(i, 201, 232, 16, 17)
        y += 13 * env(i, -8, 18, 10, 20) + 18 * env(i, 204, 234, 14, 19)
        y -= 16 * env(i, 136, 171, 9, 8)
    else:
        y += (
            24 * env(i, 22, 47, 14, 12)
            + 18 * env(i, 142, 154, 12, 14)
            - 19 * env(i, 243, 257, 13, 11)
            + 14 * env(i, 388, 408, 10, 10)
        )
        x -= 29 * env(i, 99, 115, 12, 12) + 28 * env(i, 280, 295, 14, 16)

    contact_amt = 1 - S(distance / 66)
    origin = np.array([(12, 535), (499, 527)][j])
    dx += 1.35 * math.sin(i * 0.14 + 2 * j) + 0.5 * math.sin(i * 0.37)
    dy += 1.05 * math.cos(i * 0.081 + j * 2.3)
    rel = S((i - [487, 472][j]) / [21, 23][j])
    full = S((i - [483, 466][j]) / [37, 36][j])
    lift = 8 + contact_amt * 7 + 3 * math.cos(i * 0.085 + j) - full * 11
    pos = np.array([dx, dy])
    a = (
        origin
        + np.array([(351, 357), (696, 378)][j])
        + pos * [0.79, 0.80]
        + [0, -lift * 0.84]
    )
    bend = 0.49 + 0.27 * math.sin(i * 0.119 + j) + 0.15 * math.sin(i * 0.243 + j * 0.91)
    fan = 0.25 + 0.59 * math.sin(i * 0.13 + 1.3 * j) + 0.17 * math.cos(i * 0.29)
    angle = (
        (x - a[0]) * 0.0045
        + d * (0.055 + 0.065 * math.sin(i * 0.14))
        + math.sin(i * 0.057) * 0.071
    )
    angle += (x - sam(traj[j], i - 2)[0]) * 0.003
    angle += 0.093 * np.sin(0.205 * i + j * 2.2) * (1.0 - contact_amt)
    angle += d * (rel * 0.45 - full * 0.17) - d * 0.42 * S(full / 0.29)
    pos2 = np.array([x, y]) + [-d * (147 * S(full / 0.44) + 15 * full), full * 307]
    size = (82 + j * 14) * (1 - 0.113 * contact_amt - 0.09 * bend)
    wrist = pos2 - size * np.array([np.sin(angle), -np.cos(angle)])
    # Two bones with a swivel around the line from shoulder to wrist
    shoulder = np.r_[a, 218.0]
    w = np.r_[wrist, 41 + distance * 0.77 + rel * 18]
    axis = w - shoulder
    length = np.linalg.norm(axis)
    axis /= length
    L1, L2 = 154, 132
    along = (length**2 + L1**2 - L2**2) / (2 * length)
    n = np.array(
        [d * (0.84 + 0.095 * np.sin(i * 0.1)), 0.32 + 0.25 * rel, -0.47 + 0.32 * rel]
    )
    n -= axis * np.dot(axis, n)
    n /= np.linalg.norm(n)
    elbow = (shoulder + axis * along + n * np.sqrt(max(0, L1 * L1 - along * along)))[:2]
    elbow += (sam(traj[j], i - 2)[:2] - [x, y]) * 0.2
    elbow[0] = a[0] + (elbow[0] - a[0]) * 0.75
    elbow[1] -= 16
    drop = S(full / 0.38)
    elbow = elbow * (1 - drop) + drop * (a + [d * (6 + 80 * (1 - drop)), 104])
    lag = sam(p, i - 4)
    swing = (
        (lag[0] - dx) * (-0.009) + (lag[4] - roll) * 0.015 + 0.024 * math.sin(0.16 * i)
    )
    fade = 1 - S((full - 0.33) / 0.09)
    return [
        (*origin, dx, dy),
        (*np.deg2rad([pitch * 0.84, yaw * 0.82, roll * 0.77]), swing * 0.76),
        (*a, *elbow),
        (*wrist, *pos2),
        (bend * (1 - contact_amt), fan, angle, lift),
        fade,
    ]


def render(i, light):
    fb.use()
    fb.clear(0, 0, 0, 0)
    pr["lum"].value = light
    for j in [0, 1]:
        pose, turn, start, end, flex, fade = motion2(i, j)
        for u, v in zip(
            ["pose", "turn", "start", "endp", "flex"], [pose, turn, start, end, flex]
        ):
            pr[u].value = v
        if fade > 0:
            hands[j]()
            arms[j]()
        if fade < 1:
            relaxed[j]()
        if fade > 0:
            torso[j](fade)
    return (
        np.frombuffer(fb.read(components=4, alignment=1), np.uint8)
        .reshape(1024, 1536, 4)
        .copy()
    )


def scene(i):
    frame = board.copy()
    g = c.imread("game/f%04d.jpg" % i)
    bright = (np.mean(g) - 95) * 0.00065
    c.warpPerspective(
        g,
        mat,
        (1536, 1024),
        dst=frame,
        borderMode=c.BORDER_TRANSPARENT,
        flags=c.INTER_LINEAR,
    )
    frame = c.addWeighted(board, 0.155, frame, 0.845, 0)
    return frame, bright


def mix(f, fg):
    for l, r in [(35, 635), (912, 1520)]:
        b = f[546:971, l:r]
        a = fg[543:968, l - 6 : r - 6, 3]
        z = c.resize(
            c.GaussianBlur(c.resize(a, (0, 0), fx=0.35, fy=0.35), (15, 15), 3.9),
            (r - l, 425),
        )
        shade = c.addWeighted(z, -0.23, c.GaussianBlur(a, (13, 13), 3.2), -0.082, 255)
        b[:] = c.multiply(b, c.cvtColor(shade, c.COLOR_GRAY2BGR), scale=1 / 255)
    f[540:] = c.add(
        fg[540:, :, :3],
        c.multiply(
            f[540:], c.cvtColor(255 - fg[540:, :, 3], c.COLOR_GRAY2BGR), scale=1 / 255
        ),
    )
    return f
