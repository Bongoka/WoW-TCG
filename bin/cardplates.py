# Leerrahmen für übersetzte Karten: Rahmen der Scans ohne Text, errechnet aus vielen Karten derselben Rahmen-Familie (nur Pillow).
# Aufruf aus dem Projektordner:  node bin/cardplates.js   (erzeugt die Kartenliste und startet dieses Skript)
#   Jede Karte bekommt eine Textmaske (Leisten: weiße Schrift, Textfeld: dunkle Schrift), der Rahmenpixel ist der Median
#   aller Karten, die dort keinen Text haben. Was nie frei ist, wird aus den Nachbarpixeln aufgefüllt.
#   cardtext/plates/<familie>.webp   ganze Karte (716 × 1000), nur die Textflächen deckend – alle Karten einer Familie teilen sie sich
#   js/cardlang_tone.js              Helligkeit jedes Scans gegenüber seinem Leerrahmen (die Scans schwanken leicht)
import sys,os,glob,re,json
from multiprocessing import Pool
from PIL import Image,ImageFilter,ImageChops,ImageDraw
W,H=716,1000; OUT='cardtext/plates/'
SETS=['azeroth','dark portal','outland','legion','betrayer','illidan','drums','gladiator','honor']
TYPE=(53,641,669,668); T2A=(60,639,652,661); T2B=(60,666,652,690)          # Held: zwei Zeilen, die feine Linie dazwischen bleibt
N=lambda l,r:(l,36,r,82)
B=lambda l,r,top=690,bot=921:[(34,top,686,848),(l,848,r,bot)]                      # Ecken mit den gedruckten Wert-Icons bleiben frei
# Familie: (Typen, Fraktion/Pet/Totem, Leisten, Textfeld)
FAM={}
for k,f in (('a','Alliance'),('h','Horde'),('n','Neutral'),('p','Pet'),('m','Monster'),('q','Monster-Pet')):    # p: Begleiter (Klassen-Symbol oben rechts)
    FAM['ally-'+k]=(['Ally'],f,[N(160,684 if k in 'nm' else 624),TYPE],B(122,592))
    if k in 'ah': FAM['hero-'+k]=(['Hero'],f,[N(146,556),T2A,T2B],B(34,592,703))
FAM.update({
 'ability':(['Ability'],None,[N(162,620),TYPE],B(34,684)), 'ability-t':(['Ability'],None,[N(162,620),TYPE],B(34,592)),
 'weapon':(['Weapon'],None,[N(160,684),TYPE],B(122,584,bot=925)), 'armor':(['Armor'],None,[N(160,684),TYPE],B(34,584)), 'item':(['Item'],None,[N(160,684),TYPE],B(34,684)),
 'quest':(['Quest'],None,[N(130,616),TYPE],B(34,684)),
})
for k in 'nm': FAM['hero-'+k]=(['Hero'],'Neutral',FAM['hero-a'][2],FAM['hero-a'][3])   # m/q: grünes Textfeld (Monster, Geißel), gemessen in farbe()
FAM['location']=(['Location'],None,[N(130,616),TYPE],B(34,684))
# Rahmen ab worldbreaker („n-“): gleiche Lage, andere Leisten. „-i“ = mit Band „Instant“/„Basic“ links in der Typzeile (bleibt stehen)
TN=(60,642,664,672); TI=(112,642,660,672)
for k in list(FAM):
    t,x,b,box=FAM[k]; nb=[b[0],TN]
    if k.startswith('hero'): box=B(34,592,692)
    FAM['n-'+k]=(t,x,nb,box)
    if not k.startswith('hero') and k!='location': FAM['n-'+k+'-i']=(t,x,[b[0],TI],box)
def load(p): return Image.open(p).convert('RGB').resize((W,H)) if Image.open(p).size!=(W,H) else Image.open(p).convert('RGB')
def mask(im,bars,box,dark=True):
    m=Image.new('L',(W,H),0)
    mn=ImageChops.darker(ImageChops.darker(*im.split()[:2]),im.split()[2])
    for r in bars:
        c=mn.crop(r).point(lambda v:255 if v>150 else 0).filter(ImageFilter.MaxFilter(13)); m.paste(c,r[:2])
    for r in box:
        g=im.convert('L').crop(r).point((lambda v:255 if v<176 else 0) if dark else (lambda v:255 if v>66 else 0)).filter(ImageFilter.MaxFilter(9)); m.paste(g,r[:2])
    m.paste(0,(684,0,W,H))   # Kartenrand: der schwarze Rand ist kein Text
    return m
def fill(im,hole):
    # Lücken weich schließen: gewichtete Unschärfe von grob nach fein
    base=im.copy(); keep=ImageChops.invert(hole)
    src=Image.composite(im,Image.new('RGB',im.size,0),keep)
    res=None
    for rad in (40,20,10,5,3):
        a=src.filter(ImageFilter.GaussianBlur(rad)); w=keep.filter(ImageFilter.GaussianBlur(rad))
        pa,pw=a.tobytes(),w.tobytes(); o=bytearray(res.tobytes() if res else pa)
        for i,x in enumerate(pw):
            if x>14:
                for k in (0,1,2): o[i*3+k]=min(255,pa[i*3+k]*255//x)
        res=Image.frombytes('RGB',im.size,bytes(o))
    base.paste(res,(0,0),hole); return base
def flat(im,box):
    # Ausrüstung: Textfeld ist einfarbig, sichtbar bei Karten ohne Text. Reste der Textzeilen weg: nichts heller als die Grundfarbe, innen nur sie; der ausgefranste Rand bleibt
    mid=im.crop((90,715,570,840)); med=tuple(sorted(c.tobytes())[len(c.tobytes())//2] for c in mid.split())
    for r in box: im.paste(ImageChops.darker(im.crop(r),Image.new('RGB',(r[2]-r[0],r[3]-r[1]),med)),r[:2])
    m=Image.new('L',(W,H),0); ImageDraw.Draw(m).rectangle((85,722,630,832),fill=255); m=m.filter(ImageFilter.GaussianBlur(7))
    im.paste(Image.new('RGB',(W,H),med),(0,0),m); return im
def alpha(rects):
    a=Image.new('L',(W,H),0); d=ImageDraw.Draw(a)
    for r in rects: d.rectangle((r[0],r[1],r[2]-1,r[3]-1),fill=255)
    e=a.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.6)); return e
def family(a):
    n,files=a; bars,box=FAM[n][2],FAM[n][3]; rects=bars+box
    ims=[load(p) for p in files]; ms=[mask(i,bars,box) for i in ims]
    out=ims[0].copy(); hole=Image.new('L',(W,H),0); lost=0; area=0
    for r in rects:
        w,h=r[2]-r[0],r[3]-r[1]; cs=[i.crop(r).tobytes() for i in ims]; mm=[m.crop(r).tobytes() for m in ms]
        o=bytearray(w*h*3); hh=bytearray(w*h)
        for i in range(w*h):
            ok=[k for k,m in enumerate(mm) if not m[i]]
            if len(ok)<6: hh[i]=255; lost+=1; continue
            j=i*3; q=len(ok)//2
            for c in (0,1,2): o[j+c]=sorted([cs[k][j+c] for k in ok])[q]
        area+=w*h; out.paste(Image.frombytes('RGB',(w,h),bytes(o)),r[:2]); hole.paste(Image.frombytes('L',(w,h),bytes(hh)),r[:2])
        sub=(r[0],r[1],min(r[2],684),r[3])                 # nie aus dem schwarzen Kartenrand auffüllen
        if hh.count(255): out.paste(fill(out.crop(sub),hole.crop(sub)),sub[:2])
    if re.sub('^n-|-i$','',n) in('weapon','armor','item'): out=flat(out,box)
    out.putalpha(alpha(rects)); out.save(OUT+n+'.webp',quality=90,method=4)
    return f'{n}: {len(files)} Karten, aufgefüllt {100*lost/area:.1f} %'
def tone(a):
    n,st,num,p=a; q=OUT+n+'.webp'
    if not os.path.exists(q): return st,num,100
    im=load(p).convert('L'); pl=Image.open(q).convert('L'); r=(60,704,650,846); a,b=im.crop(r).tobytes(),pl.crop(r).tobytes()
    v=sorted(x/y for x,y in zip(a[::7],b[::7]) if x>150 and y>150); return st,num,round(100*v[len(v)*6//10]) if len(v)>200 else 100
def farbe(a):
    c,p=a; px=sorted(load(p).crop((60,700,640,840)).resize((58,14)).getdata(),key=sum); px=px[len(px)*6//10:]; r,g,b=[sum(q[i] for q in px) for i in (0,1,2)]; n=3*len(px)
    return c['set'],c['num'],'m' if g>r+n else 'x' if b>r else ''
def fam(c):                                                                   # Familie einer Karte oder None
    f='p' if c['pet'] else {'Alliance':'a','Horde':'h'}.get(c.get('faction'),'n'); t=c['type']
    m=c.get('m','')
    if m=='x': return None
    if m: f='q' if f=='p' and t=='Ally' else 'm'
    k={'Hero':'hero-'+('n' if f=='p' else f),'Ally':'ally-'+f,'Ability':'ability-t' if c['totem'] else 'ability'}.get(t,t.lower())
    if c['neu']: k='n-'+k+('-i' if c['tag'] else '')
    return k if k in FAM else None
if __name__=='__main__':
    cards={(c['dir'],c['num']):c for c in json.load(open(sys.argv[1],encoding='utf8'))}; nur=sys.argv[2] if len(sys.argv)>2 else ''; by={}; alle=[]
    for d in sorted({k[0] for k in cards}):
        scans=glob.glob(f'cards/{glob.escape(d)} scans/*.webp')               # Sets ohne Scans (CL_PLAIN in cardlang.js): normales Bild, nur für Helligkeit und Rahmenfarbe
        for p in sorted(scans or ([] if d.startswith('mists') else glob.glob(f'cards/{glob.escape(d)}/*.webp'))):
            m=re.match(r'.*?-(\d+) (.+?)( \((?:EA|Back)\))?\.webp',os.path.basename(p)); c=m and not m[3] and cards.get((d,int(m[1])))
            if c: alle.append((c,p))
    with Pool(max(2,min(10,os.cpu_count()//2))) as P: F=[x for x in P.imap(farbe,[(c,p) for c,p in alle if c['type'] in('Hero','Ally') and (c['pet'] or c.get('faction') not in('Alliance','Horde'))],chunksize=16) if x[2]]
    F={(a,b):m for a,b,m in F}
    for c,p in alle:
        c['m']=F.get((c['set'],c['num']),'')
        if n:=fam(c): by.setdefault(n,[]).append((c,p))
    jobs=[]
    for n,l in by.items():
        fs=[p for c,p in l if ' scans/' in p.replace(os.sep,'/') and not c['stash'] and (n!='ally-n' or c['dir'] not in('legion','betrayer','illidan'))]        # dort Ruf-Wasserzeichen, Stash: geteiltes Textfeld
        own=[p for p in fs if 'azeroth' in p]
        if len(own)>=12: fs=own
        if len(fs)<9: print(n,'zu wenige Karten:',len(fs)); continue
        step=max(1,len(fs)//40)
        if n.startswith(nur): jobs.append((n,fs[::step][:40]))
    with Pool(max(2,min(10,os.cpu_count()//2))) as P:
        for x in P.imap(family,jobs): print(x,flush=True)
        T={}
        for st,num,v in P.imap_unordered(tone,[(n,c['set'],c['num'],p) for n,l in by.items() for c,p in l],chunksize=16): T.setdefault(st,{})[num]=v
    G={}
    for (a,b),m in sorted(F.items()): G.setdefault(a,{})[b]=m
    row=lambda t:'[0,'+','.join(str(t.get(i,100)) for i in range(1,max(t)+1))+']'
    open('js/cardlang_tone.js','w',encoding='utf8',newline='\n').write('// ERZEUGT von bin/cardplates.js – Helligkeit der Scans gegenüber ihrem Leerrahmen in Prozent (je Set Karte 1, 2, 3 …)\nCARD_LANG.tone = '+row(T.pop(1))+';\nCARD_LANG.tones = {\n'+',\n'.join(f'{k}:{row(T[k])}' for k in sorted(T))+'\n};\n// Rahmenfarbe neutraler Karten: m = grün (Monster, Geißel), x = Sonderrahmen (bleibt englisch)\nCARD_LANG.farbe = '+json.dumps(G,separators=(',',':'))+';\n')
