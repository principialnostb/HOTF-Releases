"""Build the static news feed. Input is GitHub's release event or a local fixture."""
from pathlib import Path
import json,re,sys,subprocess
from tempfile import TemporaryDirectory

def compose(event, folder, model):
    r=event['release']
    data=folder/'news.json'
    rows=[row for row in json.loads(data.read_text(encoding='utf-8')) if row.get('id')!=r['id'] and row['tag_name']!=r['tag_name']]
    files={a['name'] for a in r.get('assets',[]) if a['state']=='uploaded'}
    game=any({base+'.json.gz',base+'.pack.1'}<=files for base in ('HallsOfTheFallen-game','HallsOfTheFallen-blocks'))
    # Game-only releases carry a descriptor. Standalone launcher tags stay out of news.
    game=game or "halls-game.json" in files
    game=game or {"halls-launcher.json","HallsOfTheFallen-Setup.exe"}<=files and r["tag_name"] not in ("v0.3.9","v0.3.10")
    tag=r['tag_name']
    if (game and re.fullmatch(r'v\d+\.\d+\.\d+',tag) and not r['draft'] and not r['prerelease']
        and r['published_at'] and event['action'] not in ['deleted','unpublished']):
        row={key:r[key] for key in ('id','tag_name','name','published_at','draft','prerelease')}
        en=(r.get('body') or r['name']).strip().replace('\r','').split('\n# From the Guardroom to the Last Refuge')[0].strip()
        en=en.replace('from the assets below','from the GitHub release')
        manual=folder/'translations'/f'{tag}.ru.md'
        ru=''
        if manual.exists():
            ru=manual.read_text(encoding='utf-8-sig').strip()
            row['translation']='reviewed'
        else:
            try:
                with TemporaryDirectory() as temp:
                    source=Path(temp)/'en.md'
                    output=Path(temp)/'ru.md'
                    source.write_text(en,encoding='utf-8')
                    subprocess.run([sys.executable,str(Path(__file__).with_name('translate.py')),source,output,model],check=True,timeout=240)
                    ru=output.read_text(encoding='utf-8').strip()
                    if not re.search('[А-Яа-я]',ru):raise ValueError('No Russian text')
                    row['translation']='machine'
            except (subprocess.SubprocessError,OSError,ValueError):
                print('::warning::Translation unavailable. English remains available.')
                ru=''
        # WPF 1.0.1 expects one article. New clients select the language fields.
        legacy=ru+'\n\n'+re.sub('^## ','## English · ',en) if ru else en
        row.update(body_en=en,body_ru=ru,body=legacy if len([l for l in legacy.splitlines() if l.strip()])<=160 else en)
        rows.append(row)
    rows.sort(key=lambda x:x['published_at'],reverse=True)
    data.write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')

if __name__=='__main__':
    compose(json.loads(Path(sys.argv[1]).read_text(encoding='utf-8')),Path.cwd(),Path(sys.argv[2]))

