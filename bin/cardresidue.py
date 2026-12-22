# Restesuche: schaut auf einem Azeroth-Scan nach dem Abdecken noch englischer Text hervor? Aufruf: node bin/cardplates.js --check
import sys,glob,re,os,json
from multiprocessing import Pool
from PIL import Image,ImageChops
def job(a):
    n,num,p,hero=a; im=Image.open(p).convert('RGB').resize((716,1000),Image.LANCZOS); pl=Image.open(f'cardtext/plates/{n}.webp').convert('RGBA'); im.paste(pl,(0,0),pl)
    g=im.convert('L'); s=im.split(); mn=ImageChops.darker(ImageChops.darker(s[0],s[1]),s[2]); r=[]
    st=n.startswith('ally') or n=='weapon'; right=st or n in('armor','ability-t') or hero
    def cnt(m,b,f): return sum(m.crop(b).point(f).tobytes())//255
    for z,m,b,f in [('Text',g,(42,722 if hero else 708,682,846),lambda v:255 if v<125 else 0),('unten',g,(128 if st else 42,850,580 if right else 676,917),lambda v:255 if v<125 else 0),
                    ('Name',mn,(200 if n!='quest' else 145,44,545 if hero else 610,76),lambda v:255 if v>175 else 0),('Typ',mn,(90,645 if not hero else 642,622,662 if not hero else 658),lambda v:255 if v>175 else 0)]:
        c=cnt(m,b,f)
        if c>14: r.append((z,c))
    return num,os.path.basename(p),n,r
if __name__=='__main__':
    by={c['name']:c for c in json.load(open(sys.argv[1],encoding='utf8'))}; J=[]
    for p in glob.glob('cards/azeroth scans/*.webp'):
        m=re.match(r'AZEROTH-(\d+) (.+?)( \(Back\))?\.webp',os.path.basename(p)); c=by.get(m[2])
        if m[3]: continue
        if not c: print('ohne Kartendaten:',p); continue
        t=c['type']; f='p' if c['pet'] else {'Alliance':'a','Horde':'h'}.get(c.get('faction'),'n')
        J.append(({'Ally':'ally-'+f,'Hero':'hero-'+f,'Ability':'ability-t' if c['totem'] else 'ability'}.get(t,t.lower()),int(m[1]),p,t=='Hero'))
    with Pool(10) as P: R=sorted(P.map(job,J,chunksize=8))
    B=[x for x in R if x[3]]
    for x in B: print(*x)
    print(len(R),'Scans geprüft,',len(B),'mit Resten')
