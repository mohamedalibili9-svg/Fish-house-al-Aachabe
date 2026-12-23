import json, re, pymupdf
L=json.load(open('menu_lines.json'))
def lines(pn,col=None): return [ln for ci,ln in L[str(pn)] if col is None or ci==col]
def sections(lns, first_title=None):
    """H1/H2 start a section; NAME|PRICE makes an item; DESC lines attach to the last item (or section note)."""
    secs=[]; cur=None
    for ln in lns:
        ks=[k for k,_,_,_ in ln]; ts=[t for _,t,_,_ in ln]
        if ks[0] in('H1','H2') and len(ln)==1:
            cur={'title':ts[0],'items':[]}; secs.append(cur); continue
        if ks[0]=='H2' and 'DESC' in ks:  # heading with inline note (Couscous «Chaque vendredi»)
            cur={'title':ts[0],'note':ts[1],'items':[]}; secs.append(cur); continue
        if cur is None: cur={'title':first_title or '','items':[]}; secs.append(cur)
        if 'PRICE' in ks and ks[0]=='NAME':
            it={'name':ts[0],'price':ts[ks.index('PRICE')]}
            if 'DESC' in ks: it['note']=ts[ks.index('DESC')]
            cur['items'].append(it)
        elif ks==['DESC']:
            (cur['items'][-1] if cur['items'] else cur).setdefault('desc',[]).append(ts[0])
        else: raise SystemExit('unhandled '+str(ln))
    return secs
M={}
# cover
M['cover']={'menu':'MENU','title':'Fish House','sub':'Al Aachabe','tagline':['Fresh Seafood','Cuisine Marocaine','Saveurs de la Mer']}
# signature page 2 (hand structure, text from PDF lines)
p2=lines(2); g=lambda i:p2[i][1]
sig={'title':p2[0][0][1],'brand':'AL AACHABE','ar':p2[1][0][1],'price':'239 dh','sections':[]}
cur=None
for ln in p2[4:]:
    k,t=ln[0][0],ln[0][1]
    if k=='H2': cur={'title':t,'lines':[]}; sig['sections'].append(cur)
    else: cur['lines'].append(t)
M['signature']=sig
tabs=[]
tabs.append({'id':'breakfast','title':'Petits déjeuners','sections':sections(lines(3)[1:],'Petits déjeuners')})
# page 4: columns
p4=[]
for col in (0,1):
    for s in sections(lines(4,col)): p4.append(s)
tabs.append({'id':'sweet','title':'Pancakes · Viennoiserie · Tost · Mkila · Extra','sections':p4})
# page 5 + couscous (page 6 top)
p5=sections(lines(5)[1:],'Cuisine Marocaines')
p6=lines(6); idx=[i for i,l in enumerate(p6) if l[0][0]=='H1'][0]
cous=sections(p6[:idx]); bar6=sections(p6[idx+1:])
tabs.append({'id':'moroccan','title':'Cuisine Marocaines','sections':p5+cous})
# bar: page6 Jus, page7, page8
p7l=lines(7,0)[1:]+lines(7,1)
p7=sections(lines(7,0)[1:])           # Milk Shake, Smoothies, Détox(Green)
col1=sections(lines(7,1))             # Les Boissons / Fraiches / Ice / Cocktails (+ Détox Energisante)
p8=sections(lines(8,0)[1:])+sections(lines(8,1))
json.dump({'p6':bar6,'p7':p7,'col1':col1,'p8':p8},open('_bar_debug.json','w'),ensure_ascii=False,indent=1)
print([s['title'] for s in bar6],[s['title'] for s in p7],[s['title'] for s in col1],[s['title'] for s in p8])
# manual fixes for page 7 right column: headings "Les Boissons","Fraiches" -> one heading; "Détox Energisante" belongs to Détox section
frais=[s for s in col1]
assert [s['title'] for s in col1]==['Les Boissons','Fraiches','Ice','Cocktails']
cock=col1[3]; det_extra=cock['items'].pop()   # Détox Energisante
assert det_extra['name']=='Détox Energisante'
detox=[s for s in p7 if s['title']=='Détox'][0]; detox['items'].append(det_extra)
p7=[s for s in p7 if s['title']!='Détox']
bar=bar6+[p7[0]]+[{'title':'Smoothies','items':p7[1]['items']}] if False else None
sec_jus=bar6; sec_ms,sec_sm=p7[0],p7[1]
sec_ice,sec_cock=col1[2],col1[3]
bar_secs=[*sec_jus,sec_ms,sec_sm,{'title':'Les Boissons Fraiches','items':[],'sub':[sec_ice,sec_cock]},detox,*p8]
tabs.append({'id':'bar','title':'Bar Marocain','sections':bar_secs})
M['tabs']=tabs
json.dump(M,open('../menu.json','w'),ensure_ascii=False,indent=1)
# ---- validation: every PDF token appears in data and vice-versa
def toks(s): return re.findall(r"\S+",s)
pdf=[]
d=pymupdf.open('/mnt/user-data/attachments/6264e623-bbc4-5887-afab-b5151959ca0c/8eeb8f65-Fish_House_Al_Aachabe_Menu_print_3mm_bleed.pdf')
for p in d: pdf+=toks(p.get_text())
def walk(o,acc):
    if isinstance(o,dict):
        for k,v in o.items():
            if k=='id': continue
            walk(v,acc)
    elif isinstance(o,list):
        for v in o: walk(v,acc)
    elif isinstance(o,str): acc+=toks(o)
acc=[]; walk(M,acc)
from collections import Counter
a,b=Counter(pdf),Counter(acc)
print('PDF tokens',sum(a.values()),'data tokens',sum(b.values()))
print('missing from data:',dict(a-b)); print('extra in data:',dict(b-a))
