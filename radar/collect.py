"""BIK AI Radar collector. Python stdlib only, no LLM, no API key.
Discover > collect > normalize > dedupe > enrich media > classify > publish > archive.
Everything fetched is untrusted data: it is only stored as text, never executed."""
import concurrent.futures as cf, datetime as dt, email.utils, html, json, os, re, sys, time, urllib.parse, urllib.request
from difflib import SequenceMatcher

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'docs', 'data')
UA = 'Mozilla/5.0 (compatible; feed-reader)'
FRESH_DAYS, KEEP_DAYS, MAX_PER_SOURCE, MAX_ENRICH, MAX_BYTES = 30, 180, 15, 60, 4_000_000
NOW = dt.datetime.now(dt.timezone.utc)
iso = lambda d: d.astimezone(dt.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')

def get(url, tries=3):
    if not url.startswith('https://'): raise ValueError('chi nhan https')
    err = None
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept-Language': 'en'})
            with urllib.request.urlopen(req, timeout=15) as r: return r.read(MAX_BYTES).decode('utf-8', 'replace')
        except Exception as e:
            err = e
            if getattr(e, 'code', 0) in (401, 403, 404, 410): break
            if i < tries - 1: time.sleep(1.5 * (i + 1))
    raise err

def clean(s, n=0):
    s = html.unescape(re.sub(r'<!\[CDATA\[|\]\]>', '', s or ''))
    s = re.sub(r'<(script|style)\b.*?</\1>', ' ', s, flags=re.S | re.I)
    s = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s))).strip()
    return s if not n or len(s) <= n else s[:n].rsplit(' ', 1)[0] + '…'

def date(s):
    s = (s or '').strip()
    if not s: return None
    try: d = dt.datetime.fromisoformat(s.replace('Z', '+00:00'))
    except ValueError:
        try: d = email.utils.parsedate_to_datetime(s)
        except Exception: return None
    return d if d.tzinfo else d.replace(tzinfo=dt.timezone.utc)

def safe(u):
    u = html.unescape(u or '').strip()
    return u if re.match(r'https://[^\s"\'<>\\]+$', u) else ''

def tag(x, *names):
    for n in names:
        m = re.search(rf'<{n}\b[^>]*>(.*?)</{n}>', x, re.S)
        if m and m[1].strip(): return m[1]
    return ''

def item(url, title, when, summary='', image='', video=None):
    return dict(url=safe(url), title=clean(title, 200), date=when, summary=clean(summary, 320), image=safe(image), video=video)

def p_rss(s):
    t = get(s['url']); out = []
    for x in re.findall(r'<(?:item|entry)\b.*?</(?:item|entry)>', t, re.S)[:60]:
        link = clean(tag(x, 'link')) or (re.search(r'<link[^>]*href="([^"]+)"', x) or ['', ''])[1]
        img = (re.search(r'<(?:media:content|media:thumbnail|enclosure)[^>]*url="([^"]+?\.(?:png|jpe?g|webp)[^"]*)"', x) or ['', ''])[1]
        out.append(item(link, tag(x, 'title'), date(clean(tag(x, 'pubDate', 'published', 'updated', 'dc:date'))), tag(x, 'description', 'summary'), img))
    return out

def p_youtube(s):
    out = []
    for i in range(3):  # the feed randomly answers 503 or an empty body
        try: t = get('https://www.youtube.com/feeds/videos.xml?channel_id=' + s['url'], 2)
        except Exception:
            if i == 2: raise
            t = ''
        if '<entry>' in t: break
        time.sleep(1)
    for x in re.findall(r'<entry>.*?</entry>', t, re.S):
        v = clean(tag(x, 'yt:videoId'))
        if re.fullmatch(r'[\w-]{11}', v):
            out.append(item(f'https://www.youtube.com/watch?v={v}', tag(x, 'title'), date(clean(tag(x, 'published'))), tag(x, 'media:description'), f'https://i.ytimg.com/vi/{v}/hqdefault.jpg', {'type': 'youtube', 'id': v}))
    return out

def p_github(s):
    t = get(f"https://github.com/{s['url']}/releases.atom"); out = []
    for x in re.findall(r'<entry>.*?</entry>', t, re.S):
        title = clean(tag(x, 'title'))
        if re.search(r'alpha|beta|nightly|-rc|preview', title, re.I): continue
        link = (re.search(r'<link[^>]*href="([^"]+)"', x) or ['', ''])[1]
        out.append(item(link, f"{s['name'].replace(' Releases', '')} {title}", date(clean(tag(x, 'updated'))), tag(x, 'content')))
    if not out and '<entry>' in t: return None  # source is fine, only pre-releases right now
    return out[:4]

def p_html(s):
    t = get(s['url']); base = urllib.parse.urlsplit(s['url']); seen = []
    for m in re.findall(rf'href="({s["link"]})"', t):
        u = f'https://{base.netloc}{m}'
        if u not in seen: seen.append(u)
    if not seen: raise ValueError('không thấy bài nào, trang có thể đã đổi cấu trúc')
    return [item(u, '', None) for u in seen[:12]]

def p_magnific(s):
    t = get(s['url'].replace('{year}', str(NOW.year))); out = []
    for b in re.split(r'<div class="update ', t)[1:16]:
        a = re.search(r'id="([a-z]+-\d+-\d{4})', b); d = re.search(r'update-label">([A-Z][a-z]+ \d+, \d{4})<', b); h = re.search(r'<h3\b.*?</h3>', b, re.S)
        if a and d and h:
            out.append(item(s['url'].replace('{year}', str(NOW.year)) + '#' + a[1], 'Magnific API: ' + clean(h[0]), dt.datetime.strptime(d[1], '%B %d, %Y').replace(tzinfo=dt.timezone.utc), b[b.find('</h3>'):]))
    return out

def p_hf(s):
    out = []
    for m in json.loads(get(s['url'])):
        d = date(m.get('createdAt'))
        out.append(item('https://huggingface.co/' + m['id'], m['id'], d, f"Model {m.get('pipeline_tag') or 'chưa rõ loại'} đang được quan tâm trên Hugging Face. {m.get('likes', 0)} lượt thích, {m.get('downloads', 0)} lượt tải."))
    return out

AI = re.compile(r'\b(AI|LLMs?|GPT|Claude|Anthropic|OpenAI|Gemini|DeepMind|diffusion|agents?|Llama|Qwen|DeepSeek|Mistral|FLUX|ComfyUI|Hugging ?Face)\b', re.I)
def p_hn(s):
    since = int((NOW - dt.timedelta(days=4)).timestamp()); out = []
    for q in ('AI', 'Claude', 'OpenAI', 'model'):
        u = s['url'] + '&query=' + q + '&numericFilters=' + urllib.parse.quote(f'points>=150,created_at_i>{since}')
        for h in json.loads(get(u))['hits']:
            if AI.search(h['title']): out.append(item(h.get('url') or f"https://news.ycombinator.com/item?id={h['objectID']}", h['title'], date(h['created_at']), f"{h['points']} điểm, {h.get('num_comments', 0)} bình luận trên Hacker News."))
    return out

PARSERS = dict(rss=p_rss, youtube=p_youtube, github=p_github, html=p_html, hf=p_hf, hn=p_hn, magnific=p_magnific)

CATS = [('Pricing Update', r'\bpric(e|ing)\b|\bcheaper\b|credits? cost'), ('Benchmark', r'benchmark|leaderboard|\barena\b'),
 ('Tutorial', r'how[- ]to|guide|tutorial|step[- ]by[- ]step|\btips\b|prompts\b'), ('Workflow', r'workflow|pipeline'),
 ('Creator Showcase', r'we built|showcase|behind the scenes|made with|short film|customer|how .* uses'),
 ('Open-source Release', r'open[- ](?:source|weights?)|apache'), ('New Model', r'^(?:introducing|meet|announcing).*\d|new model|\bmodel\b.*(?:launch|release)|is now available'),
 ('New Feature', r'introducing|now available|new feature|launch|announcing|now in '), ('Research', r'research|paper|physic|scien|alphafold')]
FIELDS = [('gamedev', r'\bgam(?:e|es|ing|eplay)\b|unreal|\bunity\b|godot|\bnpc|3d world|playable'), ('video', r'video|film|movie|cinema|anime|animation|kling|seedance|\bveo\b|runway|sora|motion'),
 ('image', r'\bimages?\b|nano banana|flux|upscal|midjourney|texture|ideogram|text-to-image'), ('audio', r'music|voice|audio|speech|\bsfx\b|lyria|dubbing'),
 ('coding', r'\bcod(?:e|ing|ex)\b|developer|programming|github|terminal'), ('agents', r'\bagents?\b|\bmcp\b|\bskills?\b|computer use|plugin'),
 ('models', r'\b(?:gpt|claude|gemini|llama|qwen|deepseek|opus|sonnet|haiku|mistral)\b')]

def classify(x, s):
    t = f"{x['title']} {x['summary']}".lower()
    cat = next((c for c, p in CATS if re.search(p, x['title'].lower())), None) or next((c for c, p in CATS if re.search(p, t)), 'Product Update')
    if s['type'] == 'github': cat = 'Product Update'
    if s['type'] == 'hf': cat = 'Open-source Release'
    f = [k for k, p in FIELDS if re.search(p, t)]
    if s.get('field') and s['field'] not in f: f.insert(0, s['field'])
    return cat, f[:4] or ['models']

def norm(u):
    p = urllib.parse.urlsplit(u); q = f'?{p.query}' if 'youtube.com' in p.netloc or 'ycombinator' in p.netloc else f'#{p.fragment}' if 'docs.magnific' in p.netloc else ''
    return (p.netloc.replace('www.', '') + p.path.rstrip('/') + q).lower()

def enrich(x):
    """og:image / video / date from the article page. A failure never drops the item."""
    try: t = get(x['url'], 2)
    except Exception as e: x['enrichError'] = str(e)[:80]; return x
    def meta(k):
        m = re.search(rf'<meta[^>]+(?:property|name)="{k}"[^>]+content="([^"]*)"', t) or re.search(rf'<meta[^>]+content="([^"]*)"[^>]+(?:property|name)="{k}"', t)
        return m[1] if m else ''
    if not x['title']: x['title'] = re.sub(r'\s+[|\\]\s+[^|\\]{2,40}$', '', clean(meta('og:title') or tag(t, 'title'), 200))
    if not x['summary']: x['summary'] = clean(meta('og:description') or meta('description'), 320)
    if not x['image']: x['image'] = safe(meta('og:image'))
    if not x['date']:
        m = re.search(r'(?:datePublished|publishedOn|published_time|publishedAt)[^0-9]{1,30}(\d{4}-\d\d-\d\d(?:T[\d:]+)?)', t)
        x['date'] = date(m[1]) if m else None
    if not x['video']:
        y = re.search(r'youtube(?:-nocookie)?\.com/embed/([\w-]{11})', t); v = re.search(r'https://[^"\'\\ <>]+?\.mp4', t)
        if y: x['video'] = {'type': 'youtube', 'id': y[1]}
        elif v and safe(v[0]) and 'mode=frame' not in v[0]: x['video'] = {'type': 'mp4', 'url': v[0]}
    return x

def load(n, d):
    try:
        with open(os.path.join(DATA, n), encoding='utf-8') as f: return json.load(f)
    except FileNotFoundError: return d

def save(n, v):
    p = os.path.join(DATA, n)
    with open(p + '.tmp', 'w', encoding='utf-8', newline='\n') as f: json.dump(v, f, ensure_ascii=False, indent=1)
    os.replace(p + '.tmp', p)

def fetch(s):
    t0 = time.time()
    try:
        r, e = PARSERS[s['type']](s), None
        if r == [] and s['type'] == 'rss': time.sleep(2); r = PARSERS['rss'](s)  # some feeds answer empty now and then
    except Exception as ex: r, e = [], f'{type(ex).__name__}: {ex}'[:140]
    if r is None: r = []
    elif not r and not e: e = 'nguồn trả về rỗng'
    return s, r, e, round(time.time() - t0, 1)

def main():
    os.makedirs(DATA, exist_ok=True)
    with open(os.path.join(ROOT, 'radar', 'sources.json'), encoding='utf-8') as f: sources = [s for s in json.load(f) if s.get('enabled', True)]
    old = load('feed.json', {'items': []})['items']; status = load('status.json', {'sources': {}, 'history': []})
    known = {norm(u) for x in old for u in [x['url']] + [a['url'] for a in x.get('also', [])]}
    skipped = set(status.get('skipped', []))
    yt = [s for s in sources if s['type'] == 'youtube']; rest = [s for s in sources if s['type'] != 'youtube']
    with cf.ThreadPoolExecutor(9) as ex:
        a = ex.submit(lambda: [fetch(s) for s in yt])  # one at a time: YouTube answers 503 to bursts
        results = list(ex.map(fetch, rest)) + a.result()
    new, ok, src = [], 0, {}
    limit = NOW - dt.timedelta(days=FRESH_DAYS)
    for s, items, err, sec in results:
        prev = status['sources'].get(s['id'], {}); n = 0
        for x in sorted(items, key=lambda x: x['date'] or NOW, reverse=True):
            k = norm(x['url'])
            if n >= MAX_PER_SOURCE:
                if k not in known: skipped.add(k)
                continue
            if s.get('aiOnly') and not AI.search(x['title'] + ' ' + x['summary']): continue
            if not x['url'] or k in known or k in skipped or (x['date'] and x['date'] < limit): continue
            known.add(k); x['_s'] = s; new.append(x); n += 1
        ok += not err
        src[s['id']] = dict(name=s['name'], platform=s['platform'], type=s['type'], tier=s['tier'], ok=not err, error=err, new=n, seconds=sec, lastTry=iso(NOW), lastOk=prev.get('lastOk') if err else iso(NOW), fails=prev.get('fails', 0) + 1 if err else 0)
    need = [x for x in new if x['_s']['type'] not in ('youtube', 'hf', 'github', 'magnific') and (x['_s']['type'] == 'html' or not x['image'])]
    need.sort(key=lambda x: x['_s']['type'] != 'html')
    with cf.ThreadPoolExecutor(8) as ex: list(ex.map(enrich, need[:MAX_ENRICH]))
    again = [x for x in old if not x.get('image') and x.get('tries', 0) < 2 and x['source'] not in ('hf-trend', 'claude-code', 'codex', 'comfy-gh', 'magnific')][:40]
    def retry(x):  # earlier items still without a picture
        y = enrich(dict(x, date=NOW)); x['tries'] = x.get('tries', 0) + 1
        x['image'], x['video'] = y['image'], y['video']
    with cf.ThreadPoolExecutor(8) as ex: list(ex.map(retry, again))
    added = 0
    for x in sorted(new, key=lambda x: x['_s']['tier'] != 'official'):
        s = x.pop('_s')
        if not x['title'] or not x['date'] or x['date'] < limit:
            if x['title'] and x['date']: skipped.add(norm(x['url']))  # truly old: do not refetch daily
            continue
        x['date'] = iso(min(x['date'], NOW))
        cat, fields = classify(x, s)
        rec = dict(id=re.sub(r'[^a-z0-9]+', '-', norm(x['url']))[-90:].strip('-'), title=x['title'], url=x['url'], date=x['date'], collected=iso(NOW), source=s['id'], platform=s['platform'], tier=s['tier'], category=cat, fields=fields, summary=x['summary'], image=x['image'], video=x['video'])
        dup = next((o for o in old if abs((date(o['date']) - date(x['date'])).days) <= 3 and o['source'] != s['id'] and SequenceMatcher(None, o['title'].lower(), x['title'].lower()).ratio() > .82), None)
        if dup:
            dup.setdefault('also', []).append(dict(url=rec['url'], source=s['id'], title=rec['title']))
            dup['video'] = dup.get('video') or rec['video']; dup['image'] = dup.get('image') or rec['image']
        else: old.append(rec); added += 1
    cutoff = iso(NOW - dt.timedelta(days=KEEP_DAYS))
    old = sorted((x for x in old if x['date'] >= cutoff), key=lambda x: x['date'], reverse=True)
    good = ok >= len(sources) / 2
    save('feed.json', {'items': old})
    save('status.json', dict(lastRun=iso(NOW), lastSuccess=iso(NOW) if good else status.get('lastSuccess'), ok=ok, total=len(sources), sources=src, skipped=sorted(skipped)[-800:],
        history=([dict(at=iso(NOW), ok=ok, total=len(sources), added=added, success=good)] + status['history'])[:90]))
    print(f'nguon {ok}/{len(sources)}, tin moi {added}, tong {len(old)}, thanh cong={good}')
    for i, v in src.items():
        if not v['ok']: print('  LOI', i, v['error'])
    return 0 if good else 1

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(main())
