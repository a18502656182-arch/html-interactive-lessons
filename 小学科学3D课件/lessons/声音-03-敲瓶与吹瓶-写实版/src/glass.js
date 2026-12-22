/* 写实版：玻璃、水、瓶中空气、空气疏密场、声波壳。明亮实验室光照下调校，透明通透 */
"use strict";
const GLX = (function () {
  const X = {};
  /* 瓶壁环向振动：圆 → 椭圆 → 圆，两端几乎不动 */
  const RING = `uniform float uAmp,uPh;
    vec3 ringv(vec3 p){float z=clamp((p.y-.12)/3.58,0.,1.);float s=sin(3.14159*z);float k=uAmp*sin(uPh)*s*cos(2.*atan(p.z,p.x)+.6);p.xz*=1.+k;return p;}`;
  X.glass = function (env, side) {
    return new THREE.ShaderMaterial({
      side, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      uniforms: { uEnv: { value: env }, uAmp: { value: 0 }, uPh: { value: 0 }, uHot: { value: 0 }, uHotC: { value: new THREE.Color(1, .7, .3) }, uL: { value: 0 }, uBack: { value: side === THREE.BackSide ? 1 : 0 } },
      vertexShader: RING + `varying vec3 vN,vW;varying float vY;void main(){vec3 p=ringv(position);vY=position.y;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: `varying vec3 vN,vW;varying float vY;uniform samplerCube uEnv;uniform float uHot,uL,uBack;uniform vec3 uHotC;
        void main(){vec3 V=normalize(cameraPosition-vW),N=normalize(vN);float s=dot(N,V)<0.?-1.:1.;N*=s;float nv=max(dot(N,V),0.);
          float F=.04+.96*pow(1.-nv,5.);vec3 r=reflect(-V,N);vec3 e=textureCube(uEnv,r,.6).rgb;vec3 th=textureCube(uEnv,refract(-V,N,.8),1.5).rgb;
          float edge=pow(1.-nv,2.6);vec3 tint=mix(vec3(.55,.86,.84),vec3(.42,.70,.72),uL);
          vec3 c=e*(F*1.12+.01)*(1.-uBack*.5)+th*mix(tint,vec3(.62,.70,.70),uL)*edge*mix(.5,.42,uL);
          c+=uHotC*uHot*(edge*1.1+.05);
          float a=clamp(edge*mix(.55,.62,uL)+F*.5,0.,.92)*(1.-uBack*.4);float sil=smoothstep(.36,.10,nv)*uL*(1.-uBack*.45);c=mix(c,th*vec3(.20,.22,.23),sil*.88);a=max(a,sil*.72);float ln=smoothstep(.34,.44,nv)*smoothstep(.56,.44,nv)*uL*(1.-uBack);c+=ln*.32;a=max(a,ln*.34);float wd=smoothstep(.945,.965,dot(r,normalize(vec3(-.62,.52,.58))))*uL*(1.-uBack);c=mix(c,vec3(1.25),wd*.9);a=max(a,wd*.8);gl_FragColor=vec4(c,a);}`
    });
  };
  /* 水：解析求光线在圆柱水体里的真实折射路径，按路径长短吸收颜色 */
  X.water = function (env, base) {
    return new THREE.ShaderMaterial({
      uniforms: { uEnv: { value: env }, uBase: { value: base }, uH: { value: 1 }, uAmp: { value: 0 }, uPh: { value: 0 }, uRip: { value: 0 }, uT: { value: 0 }, uAbs: { value: new THREE.Vector3(1.0, .47, .04) }, uTint: { value: new THREE.Color(.32, .58, .92) }, uGlow: { value: .3 }, uHot: { value: 0 }, uL: { value: 0 }, uHotC: { value: new THREE.Color(1, .7, .3) } },
      vertexShader: RING + `varying vec3 vN,vW,vP;uniform float uH,uRip,uT;void main(){vec3 p=position;p.y=mix(.14,uH,position.y);float r=length(p.xz);if(normal.y<.5)p.y+=.045*smoothstep(.97,1.,position.y);vec3 n=normal;
          if(position.y>.5&&normal.y>.5){float w=uRip*.035*sin(r*22.-uPh*1.0);p.y+=w+.045*smoothstep(.50,.59,r);n=normalize(vec3(-p.x*w*9.-p.x*.0,1.,-p.z*w*9.));}
          vP=p;p=ringv(p);vec4 w4=modelMatrix*vec4(p,1.);vW=w4.xyz;vN=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*w4;}`,
      fragmentShader: `varying vec3 vN,vW,vP;uniform samplerCube uEnv;uniform vec3 uAbs,uTint,uHotC,uBase;uniform float uH,uGlow,uHot,uL,uT;
        void main(){vec3 V=normalize(cameraPosition-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;float F=.02+.98*pow(1.-max(dot(N,V),0.),5.);
          vec3 d=refract(-V,N,1./1.33),p=vP-N*.004,o=d;float L=0.,bot=0.;const float R=.59;
          for(int i=0;i<4;i++){float a=dot(d.xz,d.xz),b=dot(p.xz,d.xz),c=dot(p.xz,p.xz)-R*R;float ts=a>1e-5?(-b+sqrt(max(b*b-a*c,0.)))/a:1e4;
            float ty=abs(d.y)<1e-4?1e4:(d.y>0.?(uH-p.y)/d.y:(.14-p.y)/d.y);float t=max(min(ts,ty),0.);p+=d*t;L+=t;
            if(ty<=ts&&d.y<0.){bot=1.;break;}vec3 n=ts<ty?vec3(p.x,0.,p.z)/R:vec3(0.,1.,0.);vec3 q=refract(d,-n,1.33);if(dot(q,q)>.01){o=q;break;}d=reflect(d,n);o=d;p-=n*.002;}
          vec3 c=bot>.5?mix(vec3(.30,.55,.60),vec3(.86,.9,.9),uL)*(.45+.55*smoothstep(.62,.1,length(p.xz))):textureCube(uEnv,o,mix(.4,4.2,uL)).rgb*mix(vec3(1.),vec3(1.22,1.30,1.52),uL);
          c*=exp(-uAbs*L*mix(1.,1.15,uL));float g=exp(-(vP.y-.14)*.62);float rim=pow(1.-max(dot(N,V),0.),2.2);c=c*mix(1.35,.98,uL)+uTint*uGlow*(g*.60+.05)*(1.-uL*.75)+uTint*rim*mix(.32,.18,uL);
          float cs=sin(vP.x*9.+vP.y*5.+uT*.7)*sin(vP.z*8.-vP.y*6.5-uT*.55)+sin(vP.y*11.-uT*.9+vP.x*4.);c+=uTint*pow(max(cs*.5,0.),4.)*g*.5*(1.-uL*.85);
          c+=uHotC*uHot*.035;vec3 rf=textureCube(uEnv,reflect(-V,N),.8).rgb;c=mix(c,rf,F*mix(.9,.75,uL));
          float men=smoothstep(.055,.0,abs(vP.y-uH));c+=(uTint*1.2+.12)*men*.35*(1.-uL*.6);
          gl_FragColor=vec4(c,1.);}`
    });
  };
  /* 瓶里的空气微粒：瓶颈那一段来回跳，瓶身里跟着一挤一松 */
  X.air = function (n) {
    const g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), Q = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { const neck = i % 6 === 0 ? 1 : 0; P[i * 3] = neck ? Math.random() : Math.pow(Math.random(), .9); P[i * 3 + 1] = Math.sqrt(Math.random()); P[i * 3 + 2] = Math.random() * 6.2832; Q[i * 2] = i / n; Q[i * 2 + 1] = neck; }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('q', new THREE.BufferAttribute(Q, 2)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 2.5, 0), 4);
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uH: { value: 1 }, uFrac: { value: 1 }, uA: { value: 0 }, uPh: { value: 0 }, uShow: { value: 0 }, uPx: { value: 1 }, uT: { value: 0 }, uC: { value: new THREE.Color(.35, .95, .9) }, uL: { value: 0 } },
      vertexShader: `attribute vec2 q;uniform float uH,uFrac,uA,uPh,uPx,uT,uShow;varying float vB;void main(){float s=sin(uPh);float u=position.x,y,r;
          if(q.y>.5){y=mix(3.62,4.62,u)+uA*.30*s;r=.19;vB=.9+uA*.5;}
          else{y=mix(uH+.05,3.62,u)+uA*.30*s*u*u;r=y<3.?.55:mix(.55,.19,smoothstep(3.,3.65,y));vB=.7-uA*.95*s;}
          float a=position.z+sin(uT*.5+q.x*40.)*.12;vec3 p=vec3(cos(a)*r*position.y,y+sin(uT*.8+q.x*90.)*.02,sin(a)*r*position.y);
          if(q.y<.5&&q.x>uFrac)vB=0.;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=uPx*(.075+.02*max(vB-.7,0.))/-mv.z;vB*=uShow;}`,
      fragmentShader: `varying float vB;uniform vec3 uC;uniform float uL;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.08,d)*max(vB,0.);if(a<.01)discard;gl_FragColor=vec4(uC*mix(a*1.5,1.,uL),a);}`
    });
    const o = new THREE.Points(g, m); o.frustumCulled = false; return o;
  };
  /* 房间里的空气：一层层挤紧、松开，向四周传出去（位移沿传播方向） */
  X.field = function (nx, ny, w, h, z, floor) {
    const n = nx * ny, P = new Float32Array(n * 3); let k = 0;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { P[k++] = ((i + (j % 2) * .5) / (nx - 1) - .5) * w; if (floor) { P[k++] = .02; P[k++] = z + (j / (ny - 1)) * h; } else { P[k++] = .15 + j / (ny - 1) * h; P[k++] = z; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    const S = [], Q = []; for (let i = 0; i < 4; i++) { S.push(new THREE.Vector4(0, 0, 0, -99)); Q.push(new THREE.Vector4(1, 1, 0, 0)); }
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uS: { value: S }, uQ: { value: Q }, uT: { value: 0 }, uShow: { value: 1 }, uPx: { value: 1 }, uL: { value: 0 }, uA: { value: new THREE.Color(1, .62, .22) }, uB: { value: new THREE.Color(.2, .9, .95) } },
      vertexShader: `uniform vec4 uS[4],uQ[4];uniform float uT,uPx,uL;uniform vec3 uA,uB;varying vec4 vC;void main(){vec3 p=position;vec3 dp=vec3(0.);vec3 col=vec3(0.);float cm=0.;
          for(int i=0;i<4;i++){float age=uT-uS[i].w;if(uS[i].w<-50.)continue;vec3 r=position-uS[i].xyz;float d=length(r);float ta=age-d/2.6;if(ta<=0.)continue;
            float e=uQ[i].z*exp(-ta*uQ[i].y)*smoothstep(0.,.25,ta)*smoothstep(.35,1.5,d)/(1.+.16*d);float ph=6.28318*uQ[i].x*ta;dp+=r/max(d,.2)*e*.13*sin(ph);float cc=max(cos(ph),0.);float c=e*cc*cc*1.5;cm+=c;col+=mix(uA,uB,uQ[i].w)*c;}
          p+=dp;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;float ed=smoothstep(9.2,5.5,abs(position.x))*smoothstep(8.6,5.8,position.y);
          gl_PointSize=uPx*(.05+.06*min(cm,1.2))*(1.-uL*.3)/-mv.z;vC=vec4(col/max(cm,.001),ed*(.07+.95*min(cm,.95)));}`,
      fragmentShader: `varying vec4 vC;uniform float uShow,uL;void main(){float a=smoothstep(.5,.1,length(gl_PointCoord-.5))*vC.a*uShow;if(a<.008)discard;a*=mix(1.,.55,uL);vec3 c=mix(vC.rgb*1.7+.03,vC.rgb*.62,uL);gl_FragColor=vec4(c*mix(a,1.,uL),a);}`
    });
    const o = new THREE.Points(g, m); o.frustumCulled = false; o.userData = { S, Q }; return o;
  };
  /* 向外扩散的半透明声波壳（只亮边缘） */
  X.shell = function () {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uC: { value: new THREE.Color(1, .7, .3) }, uO: { value: 0 }, uL: { value: 0 } },
      vertexShader: 'varying vec3 vN,vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: `varying vec3 vN,vW;uniform vec3 uC;uniform float uO,uL;void main(){if(vW.y<.02)discard;float nv=abs(dot(normalize(cameraPosition-vW),normalize(vN)));float a=(pow(1.-nv,5.)*.9+.012)*uO*(1.-uL*.45);gl_FragColor=vec4(uC*mix(a,.7,uL),a);}`
    });
  };
  return X;
})();
