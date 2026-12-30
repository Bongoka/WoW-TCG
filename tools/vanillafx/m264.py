# Effektmodelle aus WoW 3.3.5 (M2 Version 264 mit .skin): gleiche Schnittstelle wie bake.Mdl, damit bake.play beide abspielt
from m2 import *
class Mdl264:
    def __init__(s,p,skin=None):
        s.b=b=c.read(p);s.p=p
        n,o=U(b,0x14,'II');s.gs=U(b,o,'%dI'%n) if n else ()
        n,o=U(b,0x1c,'II');s.an=[];s.ext={}
        for i in range(n):
            a,su,d=U(b,o+i*64,'HHI');fl=U(b,o+i*64+12,'I')[0];s.an.append((a,su,0,d,i))
            if not fl&0x130:
                x=c.read(re.sub(r'\.m2$','%04d-%02d.anim'%(a,su),p,flags=re.I))
                if x:s.ext[i]=x
        n,o=U(b,0x3c,'II');s.nv=n;s.T=[];s.parts=[]
        V=np.frombuffer(b,np.uint8,n*48,o).reshape(n,48) if n else np.zeros((0,48),np.uint8)
        s.pos=V[:,:12].copy().view('<f4');s.nor=V[:,20:32].copy().view('<f4');s.uv=V[:,32:40].copy().view('<f4');s.bw=V[:,12:16].astype(np.float32)/255;s.bi=V[:,16:20].astype(int)
        n,o=U(b,0x2c,'II');s.bo=[]
        for i in range(n):
            q=o+i*88;_,fl,pa=U(b,q,'iIh');s.bo.append((fl,pa,s.tr(q+16,'3f'),s.tr(q+36,'q'),s.tr(q+56,'3f'),np.array(U(b,q+76,'3f'))))
        n,o=U(b,0x48,'II');s.co=[(s.tr(o+i*40,'3f'),s.tr(o+i*40+20,'h')) for i in range(n)]
        n,o=U(b,0x50,'II')
        for i in range(n):
            t,fl,ln,of=U(b,o+i*16,'IIII');s.T.append(b[of:of+ln-1].decode('latin1') if ln>1 else skin)
        n,o=U(b,0x58,'II');s.tp=[s.tr(o+i*20,'h') for i in range(n)];n,o=U(b,0x90,'II');s.tpl=U(b,o,'%dh'%n) if n else ()
        n,o=U(b,0x60,'II');s.ta=[(s.tr(o+i*60,'3f'),s.tr(o+i*60+20,'4f'),s.tr(o+i*60+40,'3f')) for i in range(n)];n,o=U(b,0x98,'II');s.tal=U(b,o,'%dh'%n) if n else ()
        n,o=U(b,0x70,'II');R=[U(b,o+i*4,'HH') for i in range(n)];n,o=U(b,0x80,'II');L=U(b,o,'%dH'%n) if n else ()
        k=c.read(re.sub(r'\.m2$','00.skin',p,flags=re.I))
        if k and s.nv:
            ni,oi,nt,ot,_,_,ns,os_,nx,ox=U(k,4,'10I');I=np.frombuffer(k,'<u2',ni,oi);F=np.frombuffer(k,'<u2',nt,ot)
            for i in range(nx):
                a=U(k,ox+i*24,'2H2Hh7H')
                if a[2]>=ns:continue
                su=U(k,os_+a[2]*48,'6H');s.parts.append((I[F[su[4]:su[4]+su[5]]].reshape(-1,3),R[a[5]] if a[5]<len(R) else (0,0),s.T[L[a[8]]] if a[8]<len(L) and L[a[8]]<len(s.T) else None,a[4],a[10],a[11]))
        n,o=U(b,0x128,'II');s.pa=[]
        for i in range(n):
            q=o+i*476;h=U(b,q,'II3fHH');sh=U(b,q+40,'BBHBBHHH');P=[s.tr(q+x,'f') for x in(52,72,92,112,132,152,176,200,220,240)]
            s.pa.append(dict(fl=h[1],pos=np.array(h[2:5]),bone=h[5],tex=s.T[h[6]] if h[6]<len(s.T) else None,blend=sh[0],type=sh[1],tail=sh[4],rows=max(1,sh[6]),cols=max(1,sh[7]),P=P,slow=U(b,q+372,'f')[0],en=s.tr(q+456,'B'),
                fc=s.fb(q+260,'3f'),fa=s.fb(q+276,'H'),fs=s.fb(q+292,'2f'),fh=s.fb(q+316,'H')))
    def fb(s,o,f):
        n,a,m,v=U(s.b,o,'4I');n=min(n,m)
        if not n:return None
        k=struct.calcsize('<'+f);return np.array(U(s.b,a,'%dH'%n))/32767.,np.array([U(s.b,v+i*k,f) for i in range(n)],np.float64)
    def tr(s,o,f):
        ip,g,nt,ot,nv,ov=U(s.b,o,'Hh4I');out=[];q=f=='q';f='4h' if q else f;k=struct.calcsize('<'+f)
        for i in range(min(nt,nv)):
            a,b=U(s.b,ot+i*8,'II');m,v=U(s.b,ov+i*8,'II');B=s.ext.get(i,s.b) if g<0 else s.b;a=min(a,m)
            if not a or b+a*4>len(B) or v+a*k>len(B):out.append(None);continue
            V=np.array([U(B,v+j*k,f) for j in range(a)],np.float64)
            if q:V=np.where(V<0,V+32768,V-32767)/32767
            out.append((np.frombuffer(B,'<u4',a,b).astype(np.int64),V))
        return (ip,g,out) if out else None
    def ev(s,k,t,d):
        if k is None:return d
        ip,g,A=k
        if 0<=g<len(s.gs):t=t%max(1,s.gs[g]);x=A[0]
        else:i=s.seq[4] if len(s.seq)>4 else 0;x=A[i] if i<len(A) else A[0]
        if x is None:return d
        T,V=x;i=int(np.searchsorted(T,t,'right'))-1
        if i<0:return V[0]
        if i>=len(T)-1 or ip==0:return V[min(i,len(V)-1)]
        u=(t-T[i])/max(1,T[i+1]-T[i]);a,b=V[i],V[i+1]
        if len(a)==4 and np.dot(a,b)<0:b=-b
        return a*(1-u)+b*u
def fbev(k,u,d):
    if k is None:return d
    T,V=k;i=max(0,int(np.searchsorted(T,u,'right'))-1)
    if i>=len(T)-1:return V[-1]
    f=(u-T[i])/max(1e-6,T[i+1]-T[i]);return V[i]*(1-f)+V[i+1]*f
