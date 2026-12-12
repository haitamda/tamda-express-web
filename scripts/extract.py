import json,re,glob,os
from bs4 import BeautifulSoup
OUT='/home/user/tde-web/src/data/'
R='/tmp/raw/'
def slug(h):
    h=(h or '').split('?')[0]; h=re.sub(r'^https?://[^/]+','',h); return h.replace('.html','').strip('/')
def soup(p):
    s=BeautifulSoup(open(p,encoding='utf-8').read(),'html.parser')
    for t in s(['script','style']): t.decompose()
    return s
def txt(e): return re.sub(r'\s+',' ',e.get_text(' ',strip=True)) if e else ''
L=['vi','en','cs']
H={l:soup(R+f'home_{l}.html') for l in L}
STK={'46-5dfb':'letak','5-c27d':'new','5-306d':'new','5-ece6':'new'}
# ---- menu
def walk(ul,depth):
    res=[]
    for li in ul.find_all('li',recursive=False):
        a=li.find('a',recursive=False)
        if not a: continue
        t=li.find('span',class_='title')
        name=txt(t) if (t and depth==0) else txt(a)
        n={'slug':slug(a.get('href')),'name':name}
        sub=li.find('ul',recursive=False)
        if sub:
            c=walk(sub,depth+1)
            if c: n['children']=c
        res.append(n)
    return res
menus={l:walk(H[l].select_one('.tff-main-menu ul.level-top'),0) for l in L}
def merge(a,b,c):
    out=[]
    for x,y,z in zip(a,b,c):
        n={'slug':x['slug'],'name':{'vi':x['name'],'en':y['name'],'cs':z['name']}}
        if 'children' in x: n['children']=merge(x['children'],y['children'],z['children'])
        out.append(n)
    return out
menu=merge(menus['vi'],menus['en'],menus['cs'])
# quick menu
quick=[]
for i,li in enumerate(H['vi'].select('li.ty-menu__item.cm-menu-item-responsive')):
    a=li.find('a',class_='ty-menu__item-link'); img=li.find('img')
    names={}
    for l in L:
        li2=H[l].select('li.ty-menu__item.cm-menu-item-responsive')[i]
        a2=li2.find('a',class_='ty-menu__item-link')
        lab=a2.find(class_=re.compile('label|ab-'))
        names[l]=txt(a2)
    badge=li.select_one('[class*=label], [class*=sticker], .ty-menu__item-label, span[style]')
    quick.append({'slug':slug(a['href']),'name':names,'icon':img['src'] if img else None,'raw':re.sub(r'\s+',' ',str(a))[:800]})
# ---- products
products={}
def prod_from_item(it):
    pid=it.get('data-product-id')
    a=it.select_one('.product-title a'); img=it.select_one('.ut2-gl__image img')
    st=[]
    for e in it.select('[data-ab-sticker-id]'):
        sid=e['data-ab-sticker-id']; k='-'.join(sid.split('-')[:2])
        if k in STK: st.append(STK[k])
    p={'id':int(pid),'slug':slug(a['href']),'name':a.get('title') or txt(a),
       'image':img['src'].replace('/thumbnails/200/200/','/thumbnails/{s}/{s}/') if img else None,'stickers':st}
    if pid not in products: products[pid]=p
    else:
        products[pid]['stickers']=sorted(set(products[pid]['stickers'])|set(st))
    return int(pid)
popular=[prod_from_item(it) for it in H['vi'].select('.product-item.ut2-gl__item')]
cats={}
for f in sorted(glob.glob(R+'cat_*.html')):
    sl=os.path.basename(f)[4:-5]; s=soup(f)
    items=s.select('#categories_view_pagination_contents .product-item.ut2-gl__item') or s.select('.product-item.ut2-gl__item')
    ids=[prod_from_item(it) for it in items]
    lm=s.select_one('.ut2-load-more .text')
    subs=[{'slug':slug(a['href']),'name':txt(a)} for a in s.select('.ut2-subcategories-block li > a')]
    cats[sl]={'title':txt(s.select_one('h1.ty-mainbox-title')),'products':ids,'loadMore':txt(lm),'subs':subs}
    print(sl,len(ids),cats[sl]['title'],txt(lm))
# ---- product detail for sample
for l in L:
    s=soup(R+f'prod_{l}.html')
    feats=[]
    for f in s.select('.ty-product-feature, .ut2-pb__feature, .ty-control-group'):
        pass
# ---- home blocks per language
home={}
for l in L:
    s=H[l]; d={}
    pp=s.select_one('.pp_content'); d['topbar']={'html':''.join(str(c) for c in pp.select_one('.content').contents).strip(),'bg':'#f4cccc'}
    hero=[];tiles=[]
    for b in s.select('.ut2-banner'):
        a=b.find('a'); bg=b.select_one('.ut2-a__bg-banner'); style=bg.get('style','') if bg else ''
        m=re.search(r"background-image:url\('([^']+)'\)",style); img=b.select_one('.ut2-a__img img')
        title=b.select_one('.ut2-a__title'); descr=b.select_one('.ut2-a__descr')
        e={'href':re.sub(r'[?&]tracker=[^&]*','',a.get('href','')) if a else '','bg':m.group(1) if m else None,'img':img['src'] if img else None,
           'title':txt(title),'titleStyle':title.get('style','') if title else '','descr':''.join(str(c) for c in descr.contents).strip() if descr else '',
           'class':' '.join((title or bg or b).get('class',[]))}
        (tiles if 'max-height:250px' in style else hero).append(e)
    d['hero']=hero;d['tiles']=tiles
    d['promos']=[{'href':slug(p.select_one('.ab__dotd_promotions-item_title a')['href']),'img':p.select_one('img')['src'],'title':txt(p.select_one('.ab__dotd_promotions-item_title a')),
        'date':txt(p.select_one('.ab__dotd_promotions-item_date')),'daysLeft':txt(p.select_one('.ab__dotd_promotions-item_days_left span'))} for p in s.select('.ab__dotd_promotions-item')]
    d['strings']={'search':s.select_one('#search_input')['placeholder']}
    foot=[]
    for box in s.select('.ty-footer-menu .ty-mainbox-simple-container'):
        foot.append({'title':txt(box.select_one('.ty-mainbox-simple-title')),'links':[{'href':slug(a['href']),'name':txt(a)} for a in box.select('a')]})
    d['footerCols']=foot
    fc=s.select_one('.footer-contact'); d['footerContact']=str(fc)
    d['langs']=[{'code':a['data-ca-name'],'name':txt(a)} for a in s.select('.ty-select-block__list-a[data-ca-name]')]
    nb=s.select_one('.ty-footer-form-block'); d['newsletter']=txt(nb)
    soc=s.select_one('.ut2-social-link-block'); d['social']={'text':txt(soc),'links':[a['href'] for a in soc.select('a')]}
    tabs=[txt(x) for x in s.select('.ty-tabs__item')]; d['tabs']=tabs
    acc=[{'href':slug(a['href']),'name':txt(a)} for a in s.select('.ty-account-info a')]; d['account']=acc
    home[l]=d
# brands
s=soup('/mnt/project-files/tde-replica/snapshots/brand_html.html')
brands=[]
for it in s.select('li.ty-brands'):
    a=it.find('a'); img=it.select_one('.ty-brands__img img')
    brands.append({'slug':slug(a['href']),'name':txt(it.select_one('.ty-brands__info')),'img':img['src'] if img else None})
# promotions page
s=soup(R+'cat_promotion.html')
promos=[{'href':slug(p.select_one('.ab__dotd_promotions-item_title a')['href']),'img':p.select_one('img')['src'],'title':txt(p.select_one('.ab__dotd_promotions-item_title a')),
        'date':txt(p.select_one('.ab__dotd_promotions-item_date')),'daysLeft':txt(p.select_one('.ab__dotd_promotions-item_days_left span'))} for p in s.select('.ab__dotd_promotions-item')]
json.dump(promos,open(OUT+'promotions.json','w'),ensure_ascii=False)
# sub categories crawled
for f in sorted(glob.glob(R+'sub/*.html')):
    sl=os.path.basename(f)[:-5]; s=soup(f)
    items=s.select('.product-item.ut2-gl__item')
    if not s.select_one('h1.ty-mainbox-title'): continue
    ids=[prod_from_item(it) for it in items]
    lm=s.select_one('.ut2-load-more .text')
    subs=[{'slug':slug(a['href']),'name':txt(a)} for a in s.select('.ut2-subcategories-block li > a')]
    cats[sl]={'title':txt(s.select_one('h1.ty-mainbox-title')),'products':ids,'loadMore':txt(lm),'subs':subs}
# product details
details={}
for f in sorted(glob.glob(R+'prod/*.html'))+[R+'prod_vi.html']:
    s=soup(f)
    h1=s.select_one('h1')
    if not h1: continue
    sl=os.path.basename(f)[:-5] if '/prod/' in f else 'adidas-pure-game-edt50mlbs150mlcap'
    bc=[{'slug':slug(a['href']),'name':txt(a)} for a in s.select('.ty-breadcrumbs a.ty-breadcrumbs__a')]
    feats=[]
    for fe in s.select('.ut2-pb__right .ty-product-feature, .ty-product-feature')[:3]:
        lab=fe.select_one('.ty-product-feature__label'); val=fe.select_one('.ty-product-feature__value')
        if lab and val:
            a=val.find('a'); feats.append({'label':txt(lab).rstrip(':'),'value':txt(val),'brand':slug(a['href']) if a else None})
    img=s.select_one('img[id^=det_img_][src*="/240/240/"]')
    desc=s.select_one('#content_description .ty-wysiwyg-content, #content_description')
    rel=[int(x['data-product-id']) for x in s.select('.product-item.ut2-gl__item') if x.get('data-product-id')]
    for x in s.select('.product-item.ut2-gl__item'): prod_from_item(x)
    details[sl]={'breadcrumbs':bc,'features':feats,'image':img.get('src') if img else None,'description':str(desc) if desc else '','related':rel}
json.dump(details,open(OUT+'productDetails.json','w'),ensure_ascii=False)
print('details',len(details),'cats',len(cats))
json.dump(menu,open(OUT+'menu.json','w'),ensure_ascii=False)
json.dump(quick,open(OUT+'quick.json','w'),ensure_ascii=False,indent=1)
json.dump(list(products.values()),open(OUT+'products.json','w'),ensure_ascii=False)
json.dump(cats,open(OUT+'categoryPages.json','w'),ensure_ascii=False)
json.dump({'popular':popular,**home},open(OUT+'home.json','w'),ensure_ascii=False,indent=1)
json.dump(brands,open(OUT+'brands.json','w'),ensure_ascii=False)
print('products',len(products),'brands',len(brands),'hero',len(home['vi']['hero']),'tiles',len(home['vi']['tiles']))
