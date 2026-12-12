#!/bin/bash
UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130 Safari/537.36"
python3 -I -c "
import json
m=json.load(open('/home/user/tde-web/src/data/menu.json'))
def f(ns):
  for n in ns:
    yield n['slug']; yield from f(n.get('children',[]))
print('\n'.join(f(m)))" > /tmp/raw/slugs.txt
while read s; do [ -s /tmp/raw/sub/$s.html ] || [ -s /tmp/raw/cat_$s.html ] && continue; curl -sL -A "$UA" "https://www.tamdaexpress.eu/$s.html?sl=vi" -o /tmp/raw/sub/$s.html; sleep 1; done < /tmp/raw/slugs.txt
python3 -I -c "
import json
h=json.load(open('/home/user/tde-web/src/data/home.json'));c=json.load(open('/home/user/tde-web/src/data/categoryPages.json'));p={x['id']:x for x in json.load(open('/home/user/tde-web/src/data/products.json'))}
ids=h['popular']+c['letak']['products'][:30]+c['new']['products'][:30]
print('\n'.join(dict.fromkeys(p[i]['slug'] for i in ids)))" > /tmp/raw/prods.txt
while read s; do [ -s /tmp/raw/prod/$s.html ] && continue; curl -sL -A "$UA" "https://www.tamdaexpress.eu/$s.html?sl=vi" -o "/tmp/raw/prod/$s.html"; sleep 1; done < /tmp/raw/prods.txt
echo DONE
