import datetime as dt, json, os, sys, tempfile, unittest
from unittest import mock
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'radar'))
import collect as c

RSS = lambda t, u, d: f'<rss><item><title><![CDATA[{t}]]></title><link>{u}</link><pubDate>{d}</pubDate><description>&lt;b&gt;Hi&lt;/b&gt; there</description></item></rss>'
today = c.NOW.strftime('%a, %d %b %Y %H:%M:%S GMT')

class Collect(unittest.TestCase):
    def run_main(self, d, pages, sources):
        def get(u, tries=3):
            v = pages.get(u)
            if v is None: raise OSError('mang loi')
            return v
        real = open
        def op(p, *a, **k):
            if str(p).endswith('sources.json'): p = src
            return real(p, *a, **k)
        src = os.path.join(d, 'src.json')
        with real(src, 'w') as f: json.dump(sources, f)
        with mock.patch.object(c, 'DATA', d), mock.patch.object(c, 'get', get), mock.patch('builtins.open', op), mock.patch.object(c.time, 'sleep'): code = c.main()
        return code, c_load(d, 'feed.json')['items'], c_load(d, 'status.json')

    S = [dict(id='a', name='A', platform='A', type='rss', tier='official', url='https://a.co/f'), dict(id='b', name='B', platform='B', type='rss', tier='press', url='https://b.co/f')]

    def test_dedupe_incremental_and_failure(self):
        with tempfile.TemporaryDirectory() as d:
            pages = {'https://a.co/f': RSS('Introducing Foo 5 video model', 'https://a.co/foo', today), 'https://b.co/f': RSS('Introducing Foo 5 video models', 'https://b.co/x', today)}
            code, items, st = self.run_main(d, pages, self.S)
            self.assertEqual((code, len(items), items[0]['source'], len(items[0]['also'])), (0, 1, 'a', 1))
            self.assertEqual((items[0]['category'], items[0]['summary']), ('New Model', 'Hi there'))
            _, items, st = self.run_main(d, pages, self.S)
            self.assertEqual((len(items), st['history'][0]['added']), (1, 0))
            ok = st['lastSuccess']
            code, items, st = self.run_main(d, {}, self.S)
            self.assertEqual((code, len(items), st['lastSuccess'], st['history'][0]['success']), (1, 1, ok, False))
            self.assertEqual((st['sources']['a']['ok'], st['sources']['a']['fails']), (False, 1))

    def test_old_items_skipped(self):
        with tempfile.TemporaryDirectory() as d:
            _, items, _ = self.run_main(d, {'https://a.co/f': RSS('Old', 'https://a.co/o', 'Mon, 01 Jan 2024 00:00:00 GMT')}, self.S[:1])
            self.assertEqual(items, [])

    def test_unsafe_urls(self):
        for u in ('javascript:alert(1)', 'http://a.co', 'https://a.co/"onerror=x', 'file:///c:/x'): self.assertEqual(c.safe(u), '')
        with self.assertRaises(ValueError): c.get('file:///etc/passwd')

    def test_clean(self): self.assertEqual(c.clean('<script>x</script><b>A &amp; B</b>'), 'A & B')
    def test_fields(self):
        self.assertNotIn('gamedev', c.classify({'title': "Anthropic's Endgame", 'summary': ''}, {'type': 'hn'})[1])
        self.assertIn('gamedev', c.classify({'title': 'New game engine', 'summary': ''}, {'type': 'hn'})[1])

class Curated(unittest.TestCase):
    def test_content_rules(self):
        D = os.path.join(c.ROOT, 'docs', 'data'); j = {n: c_load(D, n + '.json') for n in ('curated', 'compare', 'workflows')}
        for x in j['curated']['items']:
            for k in 'id title platform model date category fields labels cost access pay summary new diff strengths limits for apply try media sources'.split(): self.assertTrue(x.get(k), (x['id'], k))
            self.assertTrue(1 <= len(x['media']) <= 3 and all(m['by'] and m['cap'] for m in x['media']), x['id'])
            self.assertTrue(all(s['u'].startswith('https://') for s in x['sources']), x['id'])
        ids = [x['id'] for x in j['curated']['items'] + j['curated']['cases']]; self.assertEqual(len(ids), len(set(ids)))
        G = c_load(D, 'guides.json')['items']; self.assertEqual(set(G), {x['id'] for x in j['curated']['items']})
        for i, g in G.items(): self.assertTrue(len(g['steps']) >= 4 and g['need'] and g['prompt'] and g['errors'] and g['src'].startswith('https://'), i)
        H = c_load(D, 'hubs.json'); self.assertEqual([h['id'] for h in H['items']], ['claude', 'chatgpt', 'higgsfield', 'magnific'])
        for h in H['items']:
            self.assertTrue(len(h['tools']) >= 6 and h['best'] and h['weak'] and h['plans'] and h['sources'] and h['cover'] in G, h['id'])
            for t in h['tools']:
                self.assertTrue(all(t.get(k) for k in 'name what when how price limit'.split()) and t['url'].startswith('https://'), (h['id'], t['name']))
                self.assertIn(t['kind'], 'video image audio 3d code agent office research'.split())
            for v in h['videos']: self.assertRegex(v['id'], r'^[\w-]{11}$')
            for t in h['tools']: self.assertTrue(len(t['how']) >= 4 and t['links'] and all(l['u'].startswith('https://') for l in t['links']), (h['id'], t['name']))
        T = c_load(D, 'free.json')['items']; self.assertEqual(len({t['id'] for t in T}), len(T)); self.assertEqual(T, sorted(T, key=lambda t: 'free quota unsure'.split().index(t['level'])))
        for t in T:
            self.assertTrue(all(t.get(k) for k in 'id name what limit'.split()) and all(t[k].startswith('https://') for k in ('url', 'src')), t['id'])
            self.assertTrue(t['plain'] and len(t['how']) >= 4, t['id']); m = t['demo']
            if m and m['type'] == 'live': self.assertIn('/'.join(m['url'].split('/')[:3]), open(os.path.join(c.ROOT, 'docs', 'index.html'), encoding='utf-8').read(), t['id'])
            elif m: self.assertTrue(m['by'] and (m.get('url') or m.get('id')), t['id'])
            self.assertIn(t['kind'], 'video image audio 3d code agent office research'.split()); self.assertIn(t['sell'], ['yes', 'no', 'unknown', None]); self.assertRegex(t['checked'], r'^\d{4}-\d\d-\d\d$')
        A = c_load(D, 'academy.json')['items']; self.assertEqual([a['id'] for a in A], [h['id'] for h in H['items']])
        for a in A:
            self.assertTrue(len(a['lessons']) >= 6 and a['intro'], a['id']); self.assertEqual(len({l['id'] for l in a['lessons']}), len(a['lessons']))
            for l in a['lessons']:
                self.assertRegex(l['id'], r'^[a-z0-9-]+$')
                self.assertTrue(all(l.get(k) for k in 'title level time goal why practice errors links'.split()) and len(l['steps']) >= 4, (a['id'], l['id']))
                self.assertTrue(all(len(x) == 2 for x in l['steps'] + l['errors']) and all(len(x) == 3 for x in l['formula']) and all(x['u'].startswith('https://') for x in l['links']), l['id'])
                self.assertRegex(l['video'], r'^([\w-]{11})?$')
        for w, i, t, y in H['picks']: self.assertIn(i, [h['id'] for h in H['items']])
        for g in j['compare']['groups']: self.assertTrue(g['source'].startswith('https://') and g['note'])
        for w in j['workflows']['items']: self.assertTrue(w['sources'] and w['steps'] and w['limit'], w['id'])

def c_load(d, n):
    with open(os.path.join(d, n), encoding='utf-8') as f: return json.load(f)

if __name__ == '__main__': unittest.main()
