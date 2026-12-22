# Wert-Icons direkt aus den Karten gewinnen ("Bottom Icons/print/*.webp"): Farbe und weicher Schatten genau wie gedruckt.
# Aufruf aus dem Projektordner: node bin/cardplates.js --icons   (braucht die Ordner "cards/<set> big")
#   1. Median vieler Karten mit demselben Icon, die gedruckte Ziffer (bekannt aus den Kartendaten) jeweils ausgespart
#   2. Hintergrund = dieselbe Ecke auf Karten desselben Rahmens ohne Icon; "Farbe zu Transparenz" gegen diesen Hintergrund,
#      das Innere des Icons (Umriss der alten Dateien) bleibt deckend
import sys,os,glob,re,json
from multiprocessing import Pool
from PIL import Image,ImageFont,ImageDraw,ImageFilter,ImageChops
W,H=1432,2000; OUT='Bottom Icons/print/'
F='mockups/kartentext/fonts/name.ttf'                                      # Belwe Bold, nur lokal: spart die gedruckten Ziffern aus
LEFT=(64,1640,390,1938); RIGHT=(1070,1640,1368,1938); NUM={'L':(154.7,1842),'Health':(1268.8,1836),'Armor':(1271.6,1836),'Strike':(1274.5,1836)}
OLD={'Arcane':(16.62,48.1,55.9),'Armor':(15.78,50.2,48.8),'Fire':(18.85,32,62.7),'Frost':(15.36,43.9,56.2),'Health':(17.74,65,54),'Holy':(15.5,41.7,63.7),'Melee':(16.9,36,58.9),'Nature':(17.32,39.7,61.2),'Ranged':(16.62,38.9,59.2),'Shadow':(15.78,39.2,59.4),'Strike':(17.18,50.6,48)}
def crop(p,r):
    im=Image.open(p).convert('RGB'); return (im if im.size==(W,H) else im.resize((W,H),Image.LANCZOS)).crop(r)
def median(ims,masks=None):
    w,h=ims[0].size; cs=[i.tobytes() for i in ims]; ms=[m.tobytes() for m in masks] if masks else None; o=bytearray(w*h*3); hole=bytearray(w*h)
    for i in range(w*h):
        ok=[k for k in range(len(cs)) if not ms or not ms[k][i]]
        if not ok: hole[i]=255; continue
        q=len(ok)//2; j=i*3
        for c in (0,1,2): o[j+c]=sorted([cs[k][j+c] for k in ok])[q]
    return Image.frombytes('RGB',(w,h),bytes(o)),Image.frombytes('L',(w,h),bytes(hole))
def fill(im,hole):
    if not hole.getbbox(): return im
    keep=ImageChops.invert(hole); src=Image.composite(im,Image.new('RGB',im.size),keep); res=None
    for rad in (24,12,6,3):
        a=src.filter(ImageFilter.GaussianBlur(rad)).tobytes(); w=keep.filter(ImageFilter.GaussianBlur(rad)).tobytes(); o=bytearray(res.tobytes() if res else a)
        for i,x in enumerate(w):
            if x>10:
                for k in (0,1,2): o[i*3+k]=min(255,a[i*3+k]*255//x)
        res=Image.frombytes('RGB',im.size,bytes(o))
    return Image.composite(res,im,hole)
def job(a):
    n,cards,bg=a; r=RIGHT if n in('Health','Armor','Strike') else LEFT; cx,cy=NUM.get(n,NUM['L']); f=ImageFont.truetype(F,119.4); ims=[];ms=[]
    for p,v in cards:
        ims.append(crop(p,r)); m=Image.new('L',ims[-1].size,0); ImageDraw.Draw(m).text((cx-r[0],cy-r[1]+119.4*.302),str(v),font=f,fill=255,anchor='ms',stroke_width=13,stroke_fill=255); ms.append(m)
    C,hole=median(ims,ms); C=fill(C,hole); B,_=median([crop(p,r) for p in bg]); w,h=C.size
    # Umriss des Icons (deckend): alte Datei an der gemessenen Stelle, 3 px nach innen
    ow,u,v=OLD[n]; ic=Image.open(f'Bottom Icons/{n}.png').convert('RGBA').getchannel('A'); iw=round(ow*14.32); ih=round(iw*ic.height/ic.width)
    solid=Image.new('L',(w,h),0); solid.paste(ic.resize((iw,ih),Image.LANCZOS).point(lambda q:255 if q>248 else 0),(round(cx-r[0]-u/100*iw),round(cy-r[1]-v/100*ih))); solid=solid.filter(ImageFilter.MinFilter(7)).filter(ImageFilter.GaussianBlur(1))
    c,b,s=C.tobytes(),B.tobytes(),solid.tobytes(); o=bytearray(w*h*4)
    for i in range(w*h):
        p,q=c[i*3:i*3+3],b[i*3:i*3+3]; al=0
        for x,y in zip(p,q): al=max(al,(y-x)/max(y,1) if x<y else (x-y)/max(255-y,1) if y<250 else 0)
        al=0 if al<.05 else (al-.05)/.95 if al<.2 else al
        al=max(al,s[i]/255); j=i*4
        if al>0:
            for k in (0,1,2): o[j+k]=max(0,min(255,round((p[k]-(1-al)*q[k])/al)))
            o[j+3]=round(al*255)
    im=Image.frombytes('RGBA',(w,h),bytes(o))
    # außerhalb des runden Kartenrands ist nichts
    rr=Image.new('L',(W,H),0); ImageDraw.Draw(rr).rounded_rectangle((64,60,1367,1937),radius=50,fill=255); near=solid.point(lambda q:255 if q>40 else 0)                                # nur Icon und Schatten, nicht Fußzeile oder Regeltext
    for _ in range(3): near=near.filter(ImageFilter.MaxFilter(19))
    near=near.filter(ImageFilter.GaussianBlur(7))
    im.putalpha(ImageChops.multiply(ImageChops.multiply(im.getchannel('A'),rr.crop(r)),near))
    im.save(f'{OUT}{n}.webp',quality=92,method=6)
    t=B.copy(); t.paste(im,(0,0),im); d=ImageChops.multiply(ImageChops.difference(t,C),Image.merge('RGB',[near.point(lambda q:255 if q>200 else 0)]*3)).tobytes(); return f'{n}: {len(cards)} Karten, {len(bg)} Hintergrund, Abweichung zum Druck {sum(d)/len(d):.2f} von 255'
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); by={c['name']:c for c in json.load(open(sys.argv[1],encoding='utf8'))}; pool={}
    for d in ['azeroth','dark portal','outland','legion','drums']:
        for p in sorted(glob.glob(f'cards/{d} big/*.webp')):
            m=re.match(r'.+?-\d+ (.+?)\.webp',os.path.basename(p)); c=by.get(m[1]) if m else None
            if c: pool.setdefault((c['type'],c['faction'] if c['type'] in('Ally','Hero') else ('T' if c['totem'] else '')),[]).append((p,c))
    jobs=[]
    spread=lambda L,n:[x for g in zip(*[iter(L)]*1) for x in g][::max(1,len(L)//n)][:n]
    for t in ['Melee','Ranged','Fire','Frost','Arcane','Nature','Shadow','Holy']:
        fac=max(('Alliance','Horde'),key=lambda f:len({c['atk'] for p,c in pool.get(('Ally',f),[]) if c['atkType']==t and c['atk']<10}))
        cs=sorted([(p,c['atk']) for p,c in pool[('Ally',fac)] if c['atkType']==t and c['atk']<10],key=lambda x:x[1]); jobs.append((t,spread(cs,24),[p for p,_ in pool[('Hero',fac)]][:15]))
    eq=[p for p,_ in pool[('Item','')]][:15]
    jobs.append(('Health',spread(sorted([(p,c['totemHp']) for p,c in pool.get(('Ability','T'),[])],key=lambda x:x[1]),24),[p for p,_ in pool[('Ability','')]][:15]))
    jobs.append(('Strike',spread(sorted([(p,c['strike']) for p,c in pool[('Weapon','')]],key=lambda x:x[1]),24),eq)); jobs.append(('Armor',spread(sorted([(p,c['def']) for p,c in pool[('Armor','')]],key=lambda x:x[1]),24),eq))
    print({j[0]:sorted({v for _,v in j[1]}) for j in jobs})
    with Pool(min(11,max(2,os.cpu_count()//2))) as P:
        for x in P.imap(job,jobs): print(x,flush=True)
