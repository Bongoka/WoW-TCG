# Kleiner Nur-Lese-Zugriff auf MPQ v1 (WoW 1.12): Dateien, die zlib/bzip2/unkomprimiert gepackt sind
import struct,zlib,bz2,os,glob
T=[0]*0x500
def _i():
    s=0x100001
    for i in range(256):
        for j in range(5):
            s=(s*125+3)%0x2AAAAB;a=(s&0xffff)<<16;s=(s*125+3)%0x2AAAAB;T[i+j*256]=a|(s&0xffff)
_i()
def H(n,t):
    a,b=0x7FED7FED,0xEEEEEEEE
    for c in n.upper().replace('/','\\').encode('latin1'):
        a=T[t*256+c]^((a+b)&0xffffffff);b=(c+a+b+(b<<5)+3)&0xffffffff
    return a
def dec(d,k):
    n=len(d)//4;o=[];e=0xEEEEEEEE
    for v in struct.unpack('<%dI'%n,d[:n*4]):
        e=(e+T[0x400+(k&255)])&0xffffffff;v^=(k+e)&0xffffffff;k=(((~k<<21)+0x11111111)|(k>>11))&0xffffffff;e=(v+e+(e<<5)+3)&0xffffffff;o.append(v)
    return struct.pack('<%dI'%n,*o)+d[n*4:]
class MPQ:
    def __init__(s,p):
        s.p=p;s.f=open(p,'rb');s.b=0
        while True:
            s.f.seek(s.b);h=s.f.read(32)
            if h[:4]==b'MPQ\x1a':break
            s.b+=512
            if len(h)<32:raise ValueError(p)
        _,_,_,_,bs,ho,bo,hn,bn=struct.unpack('<4sIIHHIIII',h);s.ss=512<<bs
        s.f.seek(s.b+ho);h=dec(s.f.read(hn*16),H('(hash table)',3));s.h={}
        for a,b,l,i in struct.iter_unpack('<IIII',h):
            if i<0xfffffffe:s.h.setdefault((a,b),i)
        s.f.seek(s.b+bo);s.t=list(struct.iter_unpack('<IIII',dec(s.f.read(bn*16),H('(block table)',3))))
    def read(s,n):
        i=s.h.get((H(n,1),H(n,2)))
        if i is None:return None
        o,cs,fs,fl=s.t[i]
        if not fl&0x80000000 or fs==0:return None
        s.f.seek(s.b+o);d=s.f.read(cs)
        key=None
        if fl&0x10000:
            key=H(n.replace('/','\\').split('\\')[-1],3)
            if fl&0x20000:key=((key+o)&0xffffffff)^fs
        if fl&0x01000000:return s.u(dec(d,key) if key else d,fs,fl)
        ns=(fs+s.ss-1)//s.ss
        if not fl&0x300:
            return d if key is None else b''.join(dec(d[k*s.ss:(k+1)*s.ss],(key+k)&0xffffffff) for k in range(ns))
        tb=d[:(ns+1)*4]
        if key is not None:tb=dec(tb,(key-1)&0xffffffff)
        ofs=struct.unpack('<%dI'%(ns+1),tb);out=[]
        for k in range(ns):
            c=d[ofs[k]:ofs[k+1]]
            if key is not None:c=dec(c,(key+k)&0xffffffff)
            out.append(s.u(c,min(s.ss,fs-k*s.ss),fl))
        return b''.join(out)
    def u(s,c,n,fl):
        if len(c)>=n:return c[:n]
        if fl&0x100:raise ValueError('implode')
        if c[0]==2:return zlib.decompress(c[1:])
        if c[0]==16:return bz2.decompress(c[1:])
        raise ValueError('Kompression %d'%c[0])
class Chain:                                    # höchste Priorität zuerst: patch-2, patch, dann Basisarchive
    def __init__(s,d):
        # 1.12: nur Blizzards Grundarchive (Turtles patch-3…7 weglassen); 3.3.5: Standardnamen samt Sprachordner
        W335=['patch-enus-3','patch-enus-2','patch-enus','patch-3','patch-2','patch','lichking-locale-enus','expansion-locale-enus','locale-enus','base-enus','lichking','expansion','common-2','common']
        W112=['patch-2','patch','base','dbc','misc','model','texture'];order=W335 if os.path.isdir(d+'/enUS') else W112
        fs={os.path.basename(f).lower()[:-4]:f for f in glob.glob(d+'/*.[mM][pP][qQ]')+glob.glob(d+'/enUS/*.[mM][pP][qQ]')};fs=[fs[n] for n in order if n in fs];s.a=[]
        for f in fs:
            try:s.a.append(MPQ(f))
            except Exception as e:print('uebersprungen',f,e)
    def read(s,n):
        for a in s.a:
            d=a.read(n)
            if d is not None:return d
    def names(s):
        r=set()
        for a in s.a:
            try:d=a.read('(listfile)')
            except Exception:d=None
            if d:r|={x.strip() for x in d.decode('latin1').replace(';','\n').splitlines() if x.strip()}
        return r
