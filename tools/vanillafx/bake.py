# Spielt 1.12-Effektmodelle ab (Knochen, Farben, Textur-Bewegung, Partikel) und nimmt sie als Sprite-Bogen auf
from m2 import *
import json,random,time
from concurrent.futures import ProcessPoolExecutor
PITCH=20
from m264 import Mdl264,fbev
def model(p,skin=None):
    b=c.read(p)
    if not b:raise ValueError('fehlt '+p)
    return Mdl264(p,skin) if U(b,4,'I')[0]>=264 else Mdl(p,skin)
def qm(q):
    x,y,z,w=q;n=(x*x+y*y+z*z+w*w)**.5 or 1;x,y,z,w=x/n,y/n,z/n,w/n
    return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
class Mdl:
    def __init__(s,p,skin=None):
        s.b=b=c.read(p);s.skin=skin
        if not b:raise ValueError('fehlt '+p)
        n,o=U(b,0x14,'II');s.gs=U(b,o,'%dI'%n) if n else ();n,o=U(b,0x1c,'II');s.an=[U(b,o+i*68,'HHII') for i in range(n)]
        m=load(p,skin);s.pos,s.nor,s.uv,_,s.T=m;n,o=U(b,0x44,'II');s.nv=n
        if n:
            V=np.frombuffer(b,np.uint8,n*48,o).reshape(n,48);s.bw=V[:,12:16].astype(np.float32)/255;s.bi=V[:,16:20].astype(int)
        n,o=U(b,0x34,'II');s.bo=[]
        for i in range(n):
            q=o+i*108;_,fl,pa,_=U(b,q,'iIhH');s.bo.append((fl,pa,s.tr(q+12,'3f'),s.tr(q+40,'4f'),s.tr(q+68,'3f'),np.array(U(b,q+96,'3f'))))
        n,o=U(b,0x54,'II');s.co=[(s.tr(o+i*56,'3f'),s.tr(o+i*56+28,'h')) for i in range(n)]
        n,o=U(b,0x64,'II');s.tp=[s.tr(o+i*28,'h') for i in range(n)];n,o=U(b,0xa4,'II');s.tpl=U(b,o,'%dh'%n) if n else ()
        n,o=U(b,0x74,'II');s.ta=[(s.tr(o+i*84,'3f'),s.tr(o+i*84+28,'4f'),s.tr(o+i*84+56,'3f')) for i in range(n)];n,o=U(b,0xac,'II');s.tal=U(b,o,'%dh'%n) if n else ()
        rn,ro=U(b,0x84,'II');R=[U(b,ro+i*4,'HH') for i in range(rn)];ln,lo=U(b,0x94,'II');L=U(b,lo,'%dH'%ln) if ln else ();s.parts=[]
        vn,vo=U(b,0x4c,'II')
        if vn and s.nv:
            ni,oi,nt,ot,_,_,ns,os_,nx,ox=U(b,vo,'10I');I=np.frombuffer(b,'<u2',ni,oi);F=np.frombuffer(b,'<u2',nt,ot)
            for i in range(nx):
                q=U(b,ox+i*24,'BbHHHhHHHHHHh')
                a=U(b,ox+i*24,'2H2Hh7H')                                   # flags,shader,sub,sub2,color,rf,unit,mode,tex,unit2,transp,texanim
                if a[2]>=ns:continue
                su=U(b,os_+a[2]*32,'10H');rf=R[a[5]] if a[5]<len(R) else (0,0);tx=s.T[L[a[8]]] if a[8]<len(L) and L[a[8]]<len(s.T) else None
                s.parts.append((I[F[su[4]:su[4]+su[5]]].reshape(-1,3),rf,tx,a[4],a[10],a[11]))
        n,o=U(b,0x13c,'II');s.pa=[]
        for i in range(n):
            q=o+i*504;h=U(b,q,'II3fHH');sh=U(b,q+40,'HHBBHHH');t=q+332
            s.pa.append(dict(fl=h[1],pos=np.array(h[2:5]),bone=h[5],tex=s.T[h[6]] if h[6]<len(s.T) else None,blend=sh[0],type=sh[1],tail=sh[3],rows=max(1,sh[5]),cols=max(1,sh[6]),P=[s.tr(q+52+k*28,'f') for k in range(10)],
                mid=U(b,t,'f')[0],col=[np.array([v>>16&255,v>>8&255,v&255,v>>24&255])/255. for v in U(b,t+4,'3I')],siz=U(b,t+16,'3f'),uv=U(b,t+28,'10h'),slow=U(b,t+72,'f')[0],en=s.tr(q+476,'B')))
    def tr(s,o,f):
        ip,g,_,_,nt,ot,nv,ov=U(s.b,o,'Hh6I');n=min(nt,nv)
        if not n:return None
        k=struct.calcsize('<'+f)
        if ip>=2:k*=1                                                       # Hermite/Bezier: selten, nur Stützwerte
        T=np.frombuffer(s.b,'<u4',n,ot).astype(np.int64);V=np.array([U(s.b,ov+i*k*(3 if ip>=2 and nv>=n and ov+3*k*n<=len(s.b) else 1),f) for i in range(n)],np.float64)
        return ip,g,T,V
    def ev(s,k,t,d):
        if k is None:return d
        ip,g,T,V=k
        if g>=0 and g<len(s.gs):t=t%max(1,s.gs[g]);lo,hi=0,len(T)-1
        else:
            r=np.nonzero((T>=s.seq[2])&(T<=s.seq[3]))[0]
            if len(r)==0:i=max(0,np.searchsorted(T,s.seq[2],'right')-1);return V[i] if len(V)==1 or T[i]<=s.seq[2] else d
            lo,hi=r[0],r[-1]
        i=np.searchsorted(T[lo:hi+1],t,'right')-1+lo
        if i<lo:return V[lo]
        if i>=hi or ip==0:return V[min(i,hi)]
        u=(t-T[i])/max(1,T[i+1]-T[i]);a,b=V[i],V[i+1]
        if len(a)==4 and np.dot(a,b)<0:b=-b
        return a*(1-u)+b*u
    def pose(s,t,cam):
        M=[]
        for fl,pa,tr,ro,sc,pv in s.bo:
            A=np.eye(4);R=qm(s.ev(ro,t,(0,0,0,1)));Z=np.array(s.ev(sc,t,(1,1,1)))
            if pa>=0 and pa<len(M):B=M[pa]
            else:B=np.eye(4)
            if fl&0x78:                                                    # Billboard: zur Kamera drehen, Maßstab der Eltern behalten
                k=np.linalg.norm(B[:3,:3],axis=0).mean();p=B[:3,:3]@(pv+np.array(s.ev(tr,t,(0,0,0))))+B[:3,3];Q=cam.T if not fl&0x40 else np.eye(3)
                A[:3,:3]=Q@R*k*Z;A[:3,3]=p-A[:3,:3]@pv;M.append(A);continue
            A[:3,:3]=R*Z;A[:3,3]=pv+np.array(s.ev(tr,t,(0,0,0)))-A[:3,:3]@pv;M.append(B@A)
        return M
Mdl264.pose=Mdl.pose
class Cv:
    def __init__(s,n):s.n=n;s.c=np.zeros((n,n,4),np.float32);s.z=np.full((n,n),-1e9,np.float32);s.a=np.zeros((n,n,3),np.float32)
    def tri(s,sx,sy,dz,uv,tex,bl,mul,lit=None,wz=True):
        n=s.n;th,tw=tex.shape[:2];x0,x1=int(max(0,min(sx))),int(min(n-1,max(sx)+1));y0,y1=int(max(0,min(sy))),int(min(n-1,max(sy)+1))
        if x1<x0 or y1<y0:return
        den=(sy[1]-sy[2])*(sx[0]-sx[2])+(sx[2]-sx[1])*(sy[0]-sy[2])
        if abs(den)<1e-6:return
        gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);w0=((sy[1]-sy[2])*(gx-sx[2])+(sx[2]-sx[1])*(gy-sy[2]))/den;w1=((sy[2]-sy[0])*(gx-sx[2])+(sx[0]-sx[2])*(gy-sy[2]))/den;w2=1-w0-w1
        z=w0*dz[0]+w1*dz[1]+w2*dz[2];sl=(slice(y0,y1+1),slice(x0,x1+1));ok=(w0>=0)&(w1>=0)&(w2>=0)&(z>s.z[sl]-1e-4)
        if not ok.any():return
        w0,w1,w2,z=w0[ok],w1[ok],w2[ok],z[ok];u=((w0*uv[0][0]+w1*uv[1][0]+w2*uv[2][0])%1)*(tw-1);v=((w0*uv[0][1]+w1*uv[1][1]+w2*uv[2][1])%1)*(th-1)
        u0=u.astype(int);v0=v.astype(int);fu=(u-u0)[:,None];fv=(v-v0)[:,None];u1=np.minimum(u0+1,tw-1);v1=np.minimum(v0+1,th-1)
        q=((tex[v0,u0]*(1-fu)+tex[v0,u1]*fu)*(1-fv)+(tex[v1,u0]*(1-fu)+tex[v1,u1]*fu)*fv)*mul
        if bl>=3:s.a[sl][ok]+=q[:,:3]*q[:,3:] if bl!=3 or True else q[:,:3];return
        rgb=q[:,:3]*((w0*lit[0]+w1*lit[1]+w2*lit[2])[:,None] if lit is not None else 1);A=q[:,3:] if bl==2 else (q[:,3:]>.5)*mul[3] if bl==1 else np.full((len(q),1),mul[3],np.float32)
        C=s.c[sl];o=C[ok];C[ok]=np.concatenate([rgb*A+o[:,:3]*(1-A),A+o[:,3:]*(1-A)],1)
        if bl<2 and mul[3]>.95:Z=s.z[sl];kk=np.zeros(ok.shape,bool);kk[ok]=A[:,0]>.5;Z[kk]=z[A[:,0]>.5]
    def img(s):
        r=np.clip(s.c[...,:3]+s.a,0,1);ad=np.clip(s.a,0,1);al=np.clip(np.maximum(s.c[...,3],.45*ad.max(2)+.55*(ad@np.array([.3,.5,.2],np.float32))),0,1);return np.dstack([np.where(al[...,None]>1e-3,r/np.maximum(al,1e-3)[...,None],0),al]).clip(0,1)
def play(p,times,win,size,yaw=0,skin=None,missile=0,warm=0,seq=0,geo=None,flat=False,seed=5):
    m=model(p,skin);m.seq=m.an[min(seq,len(m.an)-1)] if m.an else (0,0,0,1000);rnd=random.Random(seed);t0=m.seq[2];ln=max(1,m.seq[3]-t0)
    y=np.radians(yaw);pt=np.radians(0 if missile else PITCH);cam=np.array([[np.cos(pt),0,np.sin(pt)],[0,1,0],[-np.sin(pt),0,np.cos(pt)]]);Y=np.array([[np.cos(y),-np.sin(y),0],[np.sin(y),np.cos(y),0],[0,0,1]])
    cx,cz,ext=win;k=size/ext;loop=warm>0 or missile;P=[];acc=[0]*len(m.pa);dt=1/60;out=[];tn=-warm;ti=0
    scr=lambda W:(W[:,1]*k-cx*k+size/2,size/2-(W[:,2]-cz)*k,W[:,0])
    while ti<len(times):
        t=t0+((tn*1000)%ln if loop else min(tn*1000,ln));org=np.array([0,missile*tn,0]);B=None
        if m.pa:
            B=m.pose(t,(cam@Y))
            for i,e in enumerate(m.pa):
                if not loop and tn*1000>ln:continue
                if e['en'] is not None and not m.ev(e['en'],t,[1])[0]:continue
                g=lambda j,d=0:float(np.atleast_1d(m.ev(e['P'][j],t,[d]))[0]);acc[i]+=g(6)*dt
                if e['bone']>=len(B):continue
                M=B[e['bone']]
                while acc[i]>=1:
                    acc[i]-=1;life=g(5)
                    if life<=0.01 or len(P)>700:continue
                    L,W=g(7),g(8);sp=g(0)*(1+rnd.uniform(-1,1)*g(1));sr=g(2);hr=g(3)
                    if e['type']==2:
                        th=rnd.uniform(-sr,sr);ph=rnd.uniform(-hr,hr) if hr else rnd.uniform(0,6.283);r=L+(W-L)*rnd.random();d=np.array([np.cos(ph)*np.cos(th),np.sin(ph)*np.cos(th),np.sin(th)]);q=d*r
                        zs=g(9);vd=d if not zs else (q-np.array([0,0,zs]))/max(1e-3,np.linalg.norm(q-np.array([0,0,zs])))
                    else:
                        q=np.array([rnd.uniform(-L,L)/2,rnd.uniform(-W,W)/2,0]);th=rnd.uniform(-sr,sr);ph=rnd.uniform(-hr,hr);vd=np.array([np.sin(th)*np.cos(ph),np.sin(th)*np.sin(ph),np.cos(th)])
                    o=Y@(M[:3,:3]@(e['pos']+q)+M[:3,3])+org;v=Y@(M[:3,:3]@vd);nn=np.linalg.norm(v);P.append([o,v/(nn or 1)*sp*(nn if e['fl']&0x200 else 1),0,life,i,np.linalg.norm(M[:3,:3],axis=0).mean(),rnd.random(),g(4)])
        for q in P:
            q[1]=q[1]*(1-min(.9,m.pa[q[4]]['slow']*dt))+np.array([0,0,-q[7]*dt]);q[0]=q[0]+q[1]*dt;q[2]+=dt
        P=[q for q in P if q[2]<q[3]]
        if tn>=times[ti]-1e-6:
            C=Cv(size);B=B or m.pose(t,(cam@Y))
            if m.nv and m.parts and (loop or tn*1000<=ln+20):
                H=np.concatenate([m.pos,np.ones((m.nv,1))],1);W=np.zeros((m.nv,3));N=np.zeros((m.nv,3));BA=np.array(B)
                for j in range(4):
                    X=BA[np.minimum(m.bi[:,j],len(B)-1)];w=m.bw[:,j:j+1];W+=np.einsum('nij,nj->ni',X[:,:3],H)*w;N+=np.einsum('nij,nj->ni',X[:,:3,:3],m.nor)*w
                W=(W@Y.T)@cam.T;N=(N@Y.T)@cam.T;N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6);sx,sy,dz=scr(W);sh=np.clip(N@np.array([.6,-.45,.66]),0,1)*.75+.45
                for tri,rf,tx,ci,tpi,tai in sorted(m.parts,key=lambda q:q[1][1]):
                    if geo and False:continue
                    tex=blp(tx);mul=np.ones(4,np.float32)
                    if tex is None:continue
                    if 0<=ci<len(m.co):mul[:3]=m.ev(m.co[ci][0],t,(1,1,1));mul[3]*=float(np.atleast_1d(m.ev(m.co[ci][1],t,[32767]))[0])/32767
                    if tpi<len(m.tpl) and 0<=m.tpl[tpi]<len(m.tp):mul[3]*=float(np.atleast_1d(m.ev(m.tp[m.tpl[tpi]],t,[32767]))[0])/32767
                    if mul[3]<.01:continue
                    uv=m.uv
                    if tai<len(m.tal) and 0<=m.tal[tai]<len(m.ta):
                        a,r,z=m.ta[m.tal[tai]];uv=uv.copy();R=qm(m.ev(r,t,(0,0,0,1)))[:2,:2];Z=np.array(m.ev(z,t,(1,1,1)))[:2];uv=((uv-.5)*Z)@R.T+.5+np.array(m.ev(a,t,(0,0,0)))[:2]
                    for a,b,d in tri:
                        i=[a,b,d]
                        if not rf[0]&4 and rf[1]<2:
                            if (sx[b]-sx[a])*(sy[d]-sy[a])-(sx[d]-sx[a])*(sy[b]-sy[a])>0 and False:continue
                        C.tri(sx[i],sy[i],dz[i],uv[i],tex,rf[1],mul,None if rf[0]&1 else sh[i])
            for q in P:
                e=m.pa[q[4]];tex=blp(e['tex'])
                if tex is None:continue
                u=q[2]/q[3]
                if 'fc' in e:e=dict(e,mid=.5,col=[np.append(np.array(fbev(e['fc'],u,(255,255,255)))/255.,float(np.atleast_1d(fbev(e['fa'],u,[32767]))[0])/32767)]*3,siz=[float(fbev(e['fs'],u,(1,1))[0])]*3,uv=[int(np.atleast_1d(fbev(e['fh'],u,[0]))[0])]*6)
                md=min(max(e['mid'],.01),.99);j=0 if u<md else 1;f=u/md if j==0 else (u-md)/(1-md);co=e['col'][j]*(1-f)+e['col'][j+1]*f;sz=(e['siz'][j]*(1-f)+e['siz'][j+1]*f)*(q[5] if e['fl']&0x200 or True else 1)
                c0,c1=e['uv'][3*j],e['uv'][3*j+1];n=e['rows']*e['cols'];cell=int(min(max(0,c0+(c1-c0+(1 if c1>c0 else 0))*f),n-1)) if n>1 else 0;ro,cl=divmod(cell,e['cols']);th,tw=tex.shape[0]//e['rows'],tex.shape[1]//e['cols'];tt=tex[ro*th:(ro+1)*th,cl*tw:(cl+1)*tw]
                w=cam@(q[0]-org);px,py,pz=w[1]*k-cx*k+size/2,size/2-(w[2]-cz)*k,w[0];h=sz*k
                if h<.4 or sz>12:continue
                fy=h*np.sin(pt) if e['fl']&0x1000 else h;X=np.array([px-h,px+h,px+h,px-h]);YY=np.array([py-fy,py-fy,py+fy,py+fy]);T=[(0,0),(.999,0),(.999,.999),(0,.999)]
                if e['tail']==1 and np.linalg.norm(q[1])>.1:                       # Schweif-Partikel entlang der Bewegung
                    v=cam@(q[1]-np.array([0,missile,0]));d=np.array([v[1],-v[2]]);nn=np.linalg.norm(d)
                    if nn>.05:d/=nn;o=np.array([-d[1],d[0]]);l=h*2.2;X=np.array([px+o[0]*h,px+d[0]*l+o[0]*h,px+d[0]*l-o[0]*h,px-o[0]*h]);YY=np.array([py+o[1]*h,py+d[1]*l+o[1]*h,py+d[1]*l-o[1]*h,py-o[1]*h])
                Z=np.full(3,pz+.05);bl=4 if e['blend'] in(1,4) else 2
                for i in((0,1,2),(0,2,3)):C.tri(X[list(i)],YY[list(i)],Z,[T[x] for x in i],tt,bl,co.astype(np.float32))
            out.append(C.img());ti+=1
        tn+=dt
    return out
def bake(job):
    n,o=job
    try:
        p=o['p'];m=model(p,o.get('skin'));seq=o.get('seq',0);sq=m.an[min(seq,len(m.an)-1)] if m.an else (0,0,0,1000);L=(sq[3]-sq[2])/1000;mi=o.get('missile',0);loop=o.get('loop',False);N=o.get('n',20);size=o.get('size',192)
        tail=max([float(max((np.max(x[1]) for x in e['P'][5][2] if x is not None),default=0) if 'fc' in e else np.max(e['P'][5][3])) for e in m.pa if e['P'][5] is not None] or [0]);D=min(L if loop or mi or o.get('hold') else L+tail*.8,2.4) if not mi else .5
        if D<.3 and loop:D=1.0
        ts=[i*D/N for i in range(N)];kw=dict(yaw=o.get('yaw',90 if mi else 0),skin=o.get('skin'),missile=mi,warm=.7 if (loop or mi) else 0,seq=seq)
        E0=o.get('ext',12);pr=play(p,ts[1::2],(0,o.get('cz',1.5),E0),96,**kw);A=np.max([f[...,3] for f in pr],0);ys,xs=np.nonzero(A>.05)
        if len(ys)==0:return n,None,'leer'
        u=E0/96;x0,x1=(xs.min()-48)*u,(xs.max()+1-48)*u;z1,z0=(48-ys.min())*u+o.get('cz',1.5),(48-ys.max()-1)*u+o.get('cz',1.5);ext=max(x1-x0,z1-z0)*1.12;w=((x0+x1)/2,(z0+z1)/2,ext)
        fr=play(p,ts,w,size,**kw);q=np.clip(np.minimum(np.arange(size),np.arange(size)[::-1])/(size*.07),0,1);q=q*q*(3-2*q);
        for f in fr:f[...,3]*=q[None]*q[:,None]
        cols=5 if N>10 else N;sh=np.zeros((size*-(-N//cols),size*cols,4),np.float32)
        for i,f in enumerate(fr):sh[i//cols*size:(i//cols+1)*size,i%cols*size:(i%cols+1)*size]=f
        return n,(sh*255).astype('uint8'),dict(n=N,c=cols,s=size,cx=round(w[0],2),cz=round(w[1],2),e=round(ext,2),d=round(D*1000),loop=int(bool(loop or mi)))
    except Exception as e:
        import traceback;return n,None,repr(e)+traceback.format_exc()[-300:]
PATHS={}                                                                    # 3.3.5: Kurzname → Modellpfad aus SpellVisualEffectName (bk.py)
def path(n):
    global _N
    try:_N
    except NameError:_N=PATHS or {x.split('\\')[-1][:-3].lower():x for x in open(S+'/spells.txt').read().splitlines() if x.lower().endswith('.m2')}
    return _N.get(n.lower())
