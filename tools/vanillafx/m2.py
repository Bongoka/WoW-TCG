import sys,os,io,re;S=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,S)
from mpq import *;import numpy as np;from PIL import Image,ImageDraw
W335=os.environ.get('WOW')=='335'                                          # Quelle: 1.12 (Standard) oder WOW=335
c=Chain('G:/Games/WoW 3.3.5/ChromieCraft_3.3.5a/Data' if W335 else 'G:/Games/Turtle Wow/Data');U=lambda b,o,f:struct.unpack_from('<'+f,b,o)
def blp(p,cache={}):
    if p not in cache:
        d=c.read(p) if p else None;cache[p]=np.asarray(Image.open(io.BytesIO(d)).convert('RGBA')).astype(np.float32)/255 if d else None
    return cache[p]
def load(p,skin=None):
    b=c.read(p)
    if not b:return None
    n,o=U(b,0x44,'II');V=np.frombuffer(b,np.uint8,n*48,o).reshape(n,48);pos=V[:,:12].copy().view('<f4');nor=V[:,20:32].copy().view('<f4');uv=V[:,32:40].copy().view('<f4')
    tn,to=U(b,0x5c,'II');T=[]
    for i in range(tn):
        t,fl,ln,of=U(b,to+i*16,'IIII');T.append(b[of:of+ln-1].decode('latin1') if ln>1 else skin)
    rn,ro=U(b,0x84,'II');R=[U(b,ro+i*4,'HH') for i in range(rn)];ln,lo=U(b,0x94,'II');L=U(b,lo,'%dH'%ln) if ln else ()
    vn,vo=U(b,0x4c,'II')
    if not vn or not n:return pos,nor,uv,[],T
    ni,oi,nt,ot,np_,op,ns,os_,nx,ox=U(b,vo,'10I');I=np.frombuffer(b,'<u2',ni,oi);F=np.frombuffer(b,'<u2',nt,ot);sub=[U(b,os_+i*32,'10H') for i in range(ns)];out=[]
    for i in range(nx):
        q=U(b,ox+i*24,'12H');s=sub[q[2]] if q[2]<ns else None
        if not s:continue
        rf=R[q[5]] if q[5]<len(R) else (0,0);tx=T[L[q[8]]] if q[8]<len(L) and L[q[8]]<len(T) else None
        out.append((I[F[s[4]:s[4]+s[5]]].reshape(-1,3),rf[1],tx,s[0]))
    return pos,nor,uv,out,T
def render(p,size=320,yaw=0,pitch=12,skin=None,geo=None,only=None,bright=1.0):
    m=load(p,skin)
    if not m or not m[3]:return None,(m[4] if m else None)
    pos,nor,uv,parts,T=m;y=np.radians(yaw);t=np.radians(pitch)
    Ry=np.array([[np.cos(y),-np.sin(y),0],[np.sin(y),np.cos(y),0],[0,0,1]]);Rp=np.array([[np.cos(t),0,np.sin(t)],[0,1,0],[-np.sin(t),0,np.cos(t)]])
    M=Rp@Ry;P=pos@M.T;N=nor@M.T
    parts=[q for q in parts if (geo is None or geo(q[3])) and (only is None or (q[2] and re.search(only,q[2],re.I)))]
    if not parts:return None,T
    use=np.unique(np.concatenate([q[0].ravel() for q in parts]));X,Z=P[use,1],P[use,2];ext=max(np.ptp(X),np.ptp(Z))
    if ext<1e-4:return None,T
    k=(size-8)/ext;sx=(P[:,1]-(X.min()+X.max())/2)*k+size/2;sy=size/2-(P[:,2]-(Z.min()+Z.max())/2)*k;dz=P[:,0]
    col=np.zeros((size,size,4),np.float32);zb=np.full((size,size),-1e9,np.float32);add=np.zeros((size,size,3),np.float32)
    lt=np.array([.6,-.45,.66]);sh=np.clip(N@lt,0,1)*.75+.45
    for tri,bl,tx,_ in sorted(parts,key=lambda q:q[1]):
        tex=blp(tx);
        if tex is None:tex=np.ones((2,2,4),np.float32)*.8
        th,tw=tex.shape[:2]
        for a,b,d in tri:
            xs=sx[[a,b,d]];ys=sy[[a,b,d]];x0,x1=int(max(0,xs.min())),int(min(size-1,xs.max()+1));y0,y1=int(max(0,ys.min())),int(min(size-1,ys.max()+1))
            if x1<x0 or y1<y0:continue
            den=(ys[1]-ys[2])*(xs[0]-xs[2])+(xs[2]-xs[1])*(ys[0]-ys[2])
            if abs(den)<1e-6:continue
            gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5)
            w0=((ys[1]-ys[2])*(gx-xs[2])+(xs[2]-xs[1])*(gy-ys[2]))/den;w1=((ys[2]-ys[0])*(gx-xs[2])+(xs[0]-xs[2])*(gy-ys[2]))/den;w2=1-w0-w1
            z=w0*dz[a]+w1*dz[b]+w2*dz[d];ok=(w0>=-1e-4)&(w1>=-1e-4)&(w2>=-1e-4)&(z>zb[y0:y1+1,x0:x1+1]-(1e-4))
            if not ok.any():continue
            u=((w0*uv[a,0]+w1*uv[b,0]+w2*uv[d,0])%1)*(tw-1);v=((w0*uv[a,1]+w1*uv[b,1]+w2*uv[d,1])%1)*(th-1)
            u0=u.astype(int);v0=v.astype(int);fu=(u-u0)[...,None];fv=(v-v0)[...,None];u1=np.minimum(u0+1,tw-1);v1=np.minimum(v0+1,th-1)
            s=(tex[v0,u0]*(1-fu)+tex[v0,u1]*fu)*(1-fv)+(tex[v1,u0]*(1-fu)+tex[v1,u1]*fu)*fv
            if bl>=3:
                add[y0:y1+1,x0:x1+1][ok]+=(s[...,:3]*s[...,3:])[ok]
            else:
                li=(w0*sh[a]+w1*sh[b]+w2*sh[d])[...,None];rgb=np.clip(s[...,:3]*li*bright,0,1);al=np.ones_like(s[...,3]) if bl==0 else (s[...,3]>.5).astype(np.float32) if bl==1 else s[...,3]
                ok&=al>.02;C=col[y0:y1+1,x0:x1+1];A=al[...,None];C[ok]=np.concatenate([rgb*A+C[...,:3]*(1-A),A+C[...,3:]*(1-A)],2)[ok]
                if bl<2:zb[y0:y1+1,x0:x1+1][ok]=z[ok]
    rgb=np.clip(col[...,:3]+add,0,1);al=np.maximum(col[...,3],np.clip(add,0,1).max(2));rgb=np.where(al[...,None]>0,rgb/np.maximum(al,1e-3)[...,None],0)
    return Image.fromarray((np.dstack([np.clip(rgb,0,1),al])*255).astype('uint8'),'RGBA'),T
