# Original-Zaubereffekte aus einem WoW-1.12-Client (nur lesend) als Sprite-Bögen aufnehmen → icons/fx/wow/*.webp und js/spellfx_map.js
# WOW=335 davor: Zauber, die es in 1.12 nicht gibt, aus dem 3.3.5-Client ergänzen (nach dem 1.12-Lauf). Zwischenstände: part_112.json, part_335.json
#   node tools/vanillafx/names.js  ·  python -X utf8 tools/vanillafx/bake_all.py [--sheet uebersicht.jpg]     (Python mit numpy + Pillow; Client-Pfad: mpq.py/m2.py)
# mpq.py liest die Archive, m2.py Modelle/Texturen, bake.py spielt sie ab (Knochen, Farben, Partikel; Bänder fehlen), bk.py ordnet über Spell/SpellVisual/SpellVisualKit.dbc zu
from bk import *
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..');OUT=os.path.join(ROOT,'icons','fx','wow')
SAME={'Freezing Trap':'Freezing Trap Effect','Ice Trap':'Freezing Trap Effect','Frost Trap':'Freezing Trap Effect','Explosive Trap':'Explosive Trap Effect','Immolation Trap':'Immolation Trap Effect','Greater Chain Lightning':'Chain Lightning','Greater Chain Heal':'Chain Heal','Polymorph: Penguin':'Polymorph'}
SKIP={'Charge'} if not W335 else set()                                                             # im Original nur Bewegung bzw. nichts Sehenswertes: gemalter Effekt bleibt
BAD=set(x.lower() for x in json.load(open(os.path.join(S,'bad.json')))) if os.path.exists(os.path.join(S,'bad.json')) else set()
hd=lambda p,n:[[p,'lh',n],[p,'rh',n]]
SPECIAL={'Rain of Fire':hd('pre','Fire_Precast_Hand')+[['rain','base','RainOfFire_Impact_Base'],['impact','base','Immolate_State_Base']],'Blizzard':hd('pre','Ice_Precast_Med_Hand')+[['rain','base','Blizzard_Impact_Base']],
    'Entangling Roots':hd('pre','Nature_PreCast_Low_Hand')+[['state','base','EntanglingRoots_State']]}
def pick(w):
    fam=0
    if w=='#3706':w,fam='Death Coil',15                                     # Karte 3706: Death Coil des Death Knight
    if w in SKIP:return []
    if w in SPECIAL:return SPECIAL[w]
    best=None
    for r in BY.get(SAME.get(w,w),[]):
        if r[CV] not in SV or not r[CF] or (fam and r[CF]!=fam):continue
        k=[x for x in kits(SV[r[CV]]) if x[2].lower()!='noname_area']
        if not any(b not in('lh','rh') for a,b,_ in k):continue
        m=re.search(r'(\d+)',ss(r[CR]));s=(int(m.group(1)) if m else 0,int(any(a in('impact','state','cast') and b not in('lh','rh') for a,b,_ in k)),-r[0])
        if best is None or s>best[0]:best=(s,k)
    k=[list(x) for x in best[1]] if best else []
    if w=='Consecration':k=[x for x in k if x[0]!='impact']+[['field','base','Consecration_Impact_Base']]
    if w=='Frost Nova':k=[x for x in k if x[0]!='state']+[['state','base','Frost_Nova_state']]
    if w.startswith('Polymorph'):k.append(['state','base','Sheep'])
    return k
if __name__=='__main__':
    A=json.load(open(os.path.join(S,'abilities.json')));OLD=json.load(open(S+'/part_112.json')) if W335 else {'sheet':{},'spell':{}};A=[w for w in A+(['#3706'] if W335 else []) if w not in OLD['spell']];M={w:[x for x in pick(w) if x[2].lower() not in BAD] for w in A};M={w:k for w,k in M.items() if any(a!='pre' and a!='chan' and (b not in('lh','rh') or a=='state') for a,b,_ in k)}
    J={}
    for k in M.values():
        for ph,an,n in k:
            hand=an in('lh','rh');area=re.search('area|explosion_base',n,re.I)
            if ph=='missile':J[n]=dict(p=path(n),missile=7,n=10,size=144,cz=0,ext=10 if 'firefrost' in n.lower() else 5)
            elif n not in J and n!='Sheep':J[n]=dict(p=path(n),hold=bool(ONESHOT.search(n)),loop=ph in('state','chan','pre') and not re.search('impact',n,re.I) and not ONESHOT.search(n),n=12 if hand else 20,size=112 if hand else 256 if area else 176,ext=6 if hand else 30 if area else 14,cz=0 if hand or an in('chest','head') else 1.5)
    if W335:J={n:o for n,o in J.items() if n.lower() not in OLD['sheet']}
    else:J['Sheep']=dict(p='Creature\\Sheep\\Sheep.m2',skin='Creature\\Sheep\\Sheep.blp',loop=True,n=12,size=176,yaw=60,ext=4,cz=.6)
    os.makedirs(OUT,exist_ok=True);R={};t=time.time()
    with ProcessPoolExecutor(12) as ex:
        for n,s,m in ex.map(bake,J.items()):
            if s is None:print('leer/Fehler:',n,m[-150:].replace('\n',' ') if m!='leer' else m);continue
            f=n.lower();Image.fromarray(s,'RGBA').save(f'{OUT}/{f}.webp',quality=76,alpha_quality=80,method=4)
            R[n]=[int(m['n']),int(m['c']),int(m['s']),round(float(m['cx']),2),round(float(m['cz']),2),round(float(m['e']),2),int(m['d'])]
    R0=R;R={n.lower():v for n,v in R.items()};have={**OLD['sheet'],**R};M={w:[[a,b,n.lower()] for a,b,n in k if n.lower() in have] for w,k in M.items()}
    M={w:k for w,k in M.items() if any(a!='pre' and a!='chan' and (b not in('lh','rh') or a=='state') for a,b,_ in k)}
    json.dump({'sheet':R,'spell':M},open(S+('/part_335.json' if W335 else '/part_112.json'),'w'))
    pt=[json.load(open(S+'/'+x)) for x in('part_112.json','part_335.json') if os.path.exists(S+'/'+x)];AS={};AM={}
    for x in reversed(pt):AS.update(x['sheet']);AM.update(x['spell'])
    used={q[2] for k in AM.values() for q in k};AS={n:v for n,v in AS.items() if n in used};[os.remove(os.path.join(OUT,f)) for f in os.listdir(OUT) if f[:-5] not in AS]
    with open(os.path.join(ROOT,'js','spellfx_map.js'),'w',encoding='utf8',newline='\n') as o:
        o.write('// Erzeugt von tools/vanillafx/bake_all.py – nicht von Hand ändern. Original-Effekte aus WoW 1.12 (was es dort nicht gibt: 3.3.5), icons/fx/wow/<name>.webp.\n// SPXO_SHEET: Name: [Bilder, Spalten, Pixel je Bild, Mitte x, Mitte z, Kantenlänge (Yard), Dauer ms]\nconst SPXO_SHEET = {\n'+',\n'.join(f"    {json.dumps(n)}: {json.dumps(v)}" for n,v in sorted(AS.items()))+'\n};\n// Zauber (oder #Karten-ID) → [Phase, Ansatzpunkt, Bogen] (SpellVisual.dbc)\nconst SPXO_SPELL = {\n'+',\n'.join('    '+json.dumps(w,ensure_ascii=False)+': '+json.dumps(k) for w,k in sorted(AM.items()))+'\n};\n')
    K=sorted(n for n in R0 if n.lower() in AS);R=R0
    print(len(M),'neue von',len(A),'Karten; gesamt',len(AM),'Zauber,',len(AS),'Boegen, %.0f s,'%(time.time()-t),sum(os.path.getsize(os.path.join(OUT,f)) for f in os.listdir(OUT))//1024,'KB')
    if '--sheet' in sys.argv:
        T=128;C=14;per=140
        for q in range(0,len(K),per):
            G=K[q:q+per];o=Image.new('RGB',(C*T,-(-len(G)//C)*(T+12)),(60,54,64))
            for i,n in enumerate(G):
                m=R[n];im=Image.open(f'{OUT}/{n.lower()}.webp').convert('RGBA');fr=[im.crop((k%m[1]*m[2],k//m[1]*m[2],(k%m[1]+1)*m[2],(k//m[1]+1)*m[2])) for k in range(m[0])];b=max(fr,key=lambda f:np.asarray(f.getchannel('A')).sum()).resize((T-2,T-2));o.paste(b,(i%C*T,i//C*(T+12)),b);ImageDraw.Draw(o).text((i%C*T,i//C*(T+12)+T-2),n[:22],fill='yellow')
            o.save(sys.argv[sys.argv.index('--sheet')+1].replace('.jpg',f'{q//per}.jpg'),quality=86)
