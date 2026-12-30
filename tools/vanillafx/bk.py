# Zuordnung Zauber → Effektmodelle aus den Client-Tabellen (genutzt von bake_all.py)
from bake import *
ALIAS={'Freezing Trap':'Freezing Trap Effect','Stoneskin Totem':'Stoneskin Totem','Death Grip':None,'Army of the Dead':None,'Avenging Wrath':None}
def dbc(n):
    b=c.read('DBFilesClient\\%s.dbc'%n);_,r,f,rs,ss=struct.unpack('<4sIIII',b[:20]);st=b[20+r*rs:]
    return [struct.unpack_from('<%di'%f,b,20+i*rs) for i in range(r)],lambda o:st[o:st.index(b'\0',o)].decode('latin1') if 0<=o<len(st) else ''
sp,ss=dbc('Spell');CV,CN,CR,CF=(131,136,153,208) if W335 else (115,120,129,160)                # Spell.dbc: Visual, Name, Rang, Klassenfamilie
SV={r[0]:r for r in dbc('SpellVisual')[0]};SK={r[0]:r for r in dbc('SpellVisualKit')[0]};q,es=dbc('SpellVisualEffectName');SE={r[0]:(es(r[1]),es(r[2])) for r in q}
if W335:PATHS.update({re.sub(r'\.md[xl]$','',a.split('\\')[-1],flags=re.I).lower():re.sub(r'\.md[xl]$','.m2',a,flags=re.I) for _,a in SE.values() if re.search(r'\.md[xl]$',a,re.I)})
BY={}
for r in sp:BY.setdefault(ss(r[CN]),[]).append(r)
def fx(i):
    if i not in SE or i<=1:return None
    n=re.sub(r'\.md[xl]$','',SE[i][1].split('\\')[-1],flags=re.I);return n if path(n) and 'learn_impact' not in n.lower() else None
def kits(v):
    o=[]
    for ph,i in zip(('pre','cast','impact','state','chan'),(v[1],v[2],v[3],v[4],v[6]) if W335 else v[1:6]):
        if i in SK:
            k=SK[i]
            for col,an in ((3,'head'),(4,'chest'),(5,'base'),(6,'lh'),(7,'rh'),*(((11,'base'),(12,'base'),(13,'base')) if W335 else ((9,'base'),(10,'base')))):
                n=fx(k[col])
                if n:o.append((ph,an,n))
    mh,mm=(v[7],v[8]) if W335 else (v[6],v[7])
    if mh and fx(mm):o.append(('missile','',fx(mm)))
    return o
ONESHOT=re.compile('frost_nova_state|icebarrier|entanglingroots|huntersmark_impact_head',re.I)
