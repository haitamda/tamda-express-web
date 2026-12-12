import sys,json,re
from bs4 import BeautifulSoup
def slug(h):
    h=h.split('?')[0]; h=re.sub(r'^https?://[^/]+/','',h); return h.replace('.html','').strip('/')
def parse(path):
    s=BeautifulSoup(open(path,encoding='utf-8').read(),'html.parser')
    out={}
    ul=s.select_one('.tff-main-menu ul.level-top')
    def walk(ul,depth):
        res=[]
        for li in ul.find_all('li',recursive=False):
            a=li.find('a',recursive=False)
            if not a: continue
            t=li.find('span',class_='title')
            name=(t.get_text(strip=True) if t and depth==0 else a.get_text(' ',strip=True))
            img=li.find('img')
            node={'slug':slug(a.get('href','')),'name':name}
            sub=li.find('ul',recursive=False)
            if sub: node['children']=walk(sub,depth+1)
            res.append(node)
        return res
    out['menu']=walk(ul,0)
    # top quick menu
    q=[]
    for li in s.select('li.ty-menu__item.cm-menu-item-responsive'):
        a=li.find('a',class_='ty-menu__item-link'); img=li.find('img')
        if a: q.append({'href':slug(a['href']),'name':a.get_text(' ',strip=True),'icon':img['src'] if img else None,'html':str(li)[:0]})
    out['quick']=q
    return out
r={l:parse(f'/tmp/raw/home_{l}.html') for l in ['vi','en','cs']}
json.dump(r,open('/tmp/menu.json','w'),ensure_ascii=False,indent=1)
m=r['vi']['menu']
def cnt(n): return 1+sum(cnt(c) for c in n.get('children',[]))
print(len(m),sum(cnt(x) for x in m))
for x in m: print(x['slug'],x['name'],len(x.get('children',[])),[c['name'] for c in x.get('children',[])][:6])
print(r['en']['quick']); print([x['name'] for x in r['cs']['menu']])
