import sys, os, io, json, contextlib, tempfile
sys.path.insert(0, os.getcwd()); sys.dont_write_bytecode = True
import update_charts as u
mk = json.loads(u.MAKERS.read_text('utf-8'))[0]['channel']; calls = []
V = {f'v{n:010d}': dict(ch=mk if n % 2 else 'guest', ok=n != 4) for n in range(120)}
def api(what, **q):
    calls.append(what)
    if what == 'playlistItems':
        s = int(q['pageToken'] or 0); k = list(V)[s:s+50]
        return dict(items=[dict(snippet=dict(resourceId=dict(videoId=v))) for v in k], **({'nextPageToken': str(s+50)} if s+50 < len(V) else {}))
    if what == 'videos':
        assert 'status' in q['part']; k = q['id'].split(','); assert len(k) <= 50
        return dict(items=[dict(id=v, snippet=dict(title='A\n::error::B', channelId=V[v]['ch'], channelTitle='Guest'), statistics=dict(viewCount='5'), status=dict(embeddable=V[v]['ok'])) for v in k])
    return dict(items=[dict(id=mk, statistics=dict(subscriberCount='3', viewCount='9'))])
u.api, u.KEY = api, 'test'
o = io.StringIO(); f = os.path.join(tempfile.mkdtemp(), 'c.json')
with contextlib.redirect_stdout(o): u.main(f)
L = o.getvalue().splitlines(); d = json.load(open(f, encoding='utf-8'))
assert [l for l in L if l.startswith('::')] == ['::warning title=Blocked on other sites::https://youtu.be/v0000000004 A ::error::B by Guest'], L
assert len(d['videos']) == 60 and all(v['channel'] == mk for v in d['videos']) and set(d['videos'][0]) == {'id','title','channel','views'}
print('ALL PASS', calls.count('playlistItems'), calls.count('videos'), 'calls')
