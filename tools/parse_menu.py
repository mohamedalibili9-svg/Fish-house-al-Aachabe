import pymupdf, re, json, sys
PDF='/mnt/user-data/attachments/6264e623-bbc4-5887-afab-b5151959ca0c/8eeb8f65-Fish_House_Al_Aachabe_Menu_print_3mm_bleed.pdf'
d=pymupdf.open(PDF)
PRICE=re.compile(r'^\d+\s?dh$',re.I)
def spans(pn):
    out=[]
    for b in d[pn].get_text('dict')['blocks']:
        for l in b.get('lines',[]):
            # merge spans of same style on a line? keep separate, they are style-different
            for s in l['spans']:
                t=s['text']
                if t.strip(): out.append(dict(x=s['bbox'][0],x1=s['bbox'][2],y=s['bbox'][1],y1=s['bbox'][3],t=t.strip(),f=s['font'].split('+')[-1],sz=s['size'],c=s['color']))
    return out
def kind(s):
    if s['f'].startswith('Instrument'): return 'H1'
    if s['f']=='Gelasio-MediumItalic' and s['sz']>=15: return 'H2'
    if PRICE.match(s['t']): return 'PRICE'
    if s['f']=='Gelasio-Italic' or s['f']=='Gelasio-MediumItalic': return 'DESC'
    if s['f'] in('Amiri-Regular',): return 'AR'
    return 'NAME'
pages={}
for pn in range(1,8):
    sp=spans(pn); two = pn+1 in (4,7,8)
    cols={0:[],1:[]}
    for s in sp:
        cx=(s['x']+s['x1'])/2
        cols[1 if (two and s['x']>=300) else 0].append(s)
    # pages 7 and 8: column split by x>=300 as well (verified by render)
    P=[]
    for ci in (0,1):
        cs=sorted(cols[ci],key=lambda s:(round(s['y']/3),s['x']))
        # group into lines by y proximity
        lines=[]
        for s in cs:
            if lines and abs(lines[-1][0]['y']-s['y'])<=4.5 and not (kind(s)=='H1' and kind(lines[-1][0])=='H1'): lines[-1].append(s)
            else: lines.append([s])
        for ln in lines:
            ln.sort(key=lambda s:s['x']); P.append((ci,[(kind(s),s['t'],round(s['sz'],1),s['c']) for s in ln]))
    pages[pn+1]=P
json.dump(pages,open('menu_lines.json','w'),ensure_ascii=False,indent=0)
for pn,P in pages.items():
    print('==== PAGE',pn)
    for ci,ln in P: print(ci,' | '.join(f'{k}:{t}' for k,t,_,_ in ln))
