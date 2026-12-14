"""Translate EN release notes to Russian on the publishing machine."""
import re,sys,hashlib,zipfile,urllib.request,shutil
from pathlib import Path
import ctranslate2,sentencepiece
def engine(root):
    root.mkdir(exist_ok=True,parents=True)
    name='translate-en_ru-1_9'
    archive=root/'en-ru.zip'
    if not archive.exists():
        with urllib.request.urlopen('https://argos-net.com/v1/'+name+'.argosmodel',timeout=120) as src,archive.open('wb') as out:
            shutil.copyfileobj(src,out)
    with archive.open('rb') as f:
        if hashlib.file_digest(f,'sha256').hexdigest()!='591d743ae103752b88ffc38785c50421320f4eff93c8967e0d3d2e14d4e27811':
            raise ValueError('Check the model download')
    with zipfile.ZipFile(archive) as z:
        for path in ('model/model.bin','model/config.json','model/shared_vocabulary.json','sentencepiece.model'):
            if not (root/name/path).exists(): z.extract(name+'/'+path,root)
    model=ctranslate2.Translator(str(root/name/'model'),device='cpu',compute_type='int8',intra_threads=3)
    sp=sentencepiece.SentencePieceProcessor(model_file=str(root/name/'sentencepiece.model'))
    def translate(text):
        glossary={
            'The Road Back to the Hearth':'Обратно к очагу',
            'The Last Refuge':'Последний приют','The Hall of the Fallen':'Зал павших',
            'Guardroom':'Караульная','The King':'Король','The Guard':'Страж','The Hunched One':'Скорченный',
            'Launcher':'Лаунчер','Settings':'Настройки','Co-op':'Совместная игра',
            'Hold the':'Удерживайте','Press':'Нажмите','Download':'Скачайте'
        }
        if text in glossary:return glossary[text]
        pieces=sp.encode(text,out_type=str)
        if len(pieces)>450: raise ValueError('Split the paragraph before publishing')
        result=sp.decode(model.translate_batch([pieces],beam_size=4,max_decoding_length=600)[0].hypotheses[0])
        terms={'пусковую установку':'лаунчер','пусковой установки':'лаунчера','пусковая установка':'лаунчер',
               'порткуллис':'решётка','пресс':'нажмите','одиночные пробежки':'одиночные игры',
               'Последнем Убежище':'«Последнем приюте»','мастер-томом':'общей громкостью'}
        for word,new in terms.items():
            result=re.sub(r'\b'+word+r'\b',lambda m:new[0].upper()+new[1:] if m[0][0].isupper() else new,result,flags=re.I)
        return result
    return translate

def render(source,translate):
    result=[]
    protected=r'https?://\S+|\b[\w.-]+\.exe\b|\x60[^\x60]+\x60|\b\d+(?:[.,]\d+)*\b'
    for raw in source.splitlines():
        prefix,line=re.match(r'^(\s*(?:#+\s+|[-*] )?)(.*)$',raw).groups()
        if not re.search('[a-zA-Z]',line):result.append(raw);continue
        shortcut=re.fullmatch(r'Press \*\*(E|Esc|Tab|Enter|X)\*\* to (open the door|open settings|open the menu|open chat|block)\.',line)
        if shortcut:
            command={'open the door':'открыть дверь','open settings':'открыть настройки','open the menu':'открыть меню','open chat':'открыть чат','block':'поставить блок'}[shortcut[2]]
            result.append(prefix+'Нажмите **'+shortcut[1]+'**, чтобы '+command+'.')
            continue
        parts=re.split(r'(\*\*[^*]+\*\*|https?://\S+|\x60[^\x60]+\x60|\b[\w.-]+\.exe\b)',line)
        def part(s):
            text=s.strip()
            if not re.search('[a-zA-Z]',text) or re.fullmatch(protected,text):return s
            if text.startswith('**'):
                middle=text[2:-2]
                if re.fullmatch(r'[A-Z0-9. ]+|[\w.-]+\.exe|Esc|Tab|Enter',middle):return s
                return '**'+part(middle)+'**'
            controls={'The Last Refuge':'Последний приют','left mouse button':'левую кнопку мыши','right mouse button':'правую кнопку мыши','Press':'Нажмите','Hold':'Удерживайте','Release':'Отпустите','Download':'Скачайте','to open the door.':', чтобы открыть дверь.'}
            if text in controls:return s.replace(text,controls[text])
            output=translate(text)
            expected=re.findall(protected,text)
            got=re.findall(protected,output)
            if expected!=got and [x.replace(',','.') for x in got]==expected:
                replacements=iter(expected)
                output=re.sub(protected,lambda m:next(replacements),output)
            if not output or re.findall(protected,text)!=re.findall(protected,output):
                fragments=re.split('('+protected+')',s)
                if len(fragments)>1:return ''.join(part(f) for f in fragments)
                raise ValueError('Check numbers or files in '+text)
            return s[:len(s)-len(s.lstrip())]+output+s[len(s.rstrip()):]
        output=''.join(part(s) for s in parts)
        output=re.sub(r'([.!?])([А-ЯЁ])',r'\1 \2',output)
        result.append(prefix+output)
    return '\n'.join(result)
if __name__=='__main__':
    source=Path(sys.argv[1]).read_text(encoding='utf-8-sig')
    translated=render(source,engine(Path(sys.argv[3])))
    Path(sys.argv[2]).write_text(translated+'\n',encoding='utf-8')

