"""Publish only text-based study notes."""
from pathlib import Path
from urllib.parse import unquote
import html,re
from hashlib import sha256

PORTAL = '[![打开知识网站 · 工程学习手记](open-knowledge.svg)](https://uoiangan.github.io/knowledge/)'
PAGES = re.compile(r'https://uoiangan\.github\.io/knowledge/(?:'
                   r'(?:complex|circuits|analog|dsa|cpp|digital|probability|projects|methods)/|'
                   r'complex/exam-delta|probability/exam-(?:convolution|quantiles|intervals|tests))')

def check_portal(text):
    # Approved source-drawn book and chart. Do not enable arbitrary SVGs.
    if sha256(text.encode('utf8')).hexdigest()!='bc207f244a989703f507f07e9eb17275d8dc1e08ef7607831751869cfa544ac0':
        raise ValueError('Unreviewed artwork in the repository header')

BAD=re.compile(r'!\s*\[|<\s*(?:img|image|video|audio|source|object|embed|picture|iframe|svg|script|link|style|meta|form|base)(?=[\s/>])[^>]*>|<a\s+[^>]*href=|(?:file|obsidian|data|javascript):[/\w]|(?<!\w)(?-i:[C-Z]):[\\/]|knowledge[-]private|\bprivate/|\.(?:png|jpe?g|pdf|gif|webp|svg|bmp|heic|mp[34]|pptx?|docx?|xlsx?|tiff?)\b|github_pat_|gh[pso]_[a-zA-Z0-9]{20}|sk-[a-zA-Z0-9_-]{20}|-----BEGIN [A-Z ]*PRIVATE KEY|[A-Za-z\d._%+-]+@[\w.-]+\.[a-z]{2,}|\b1[3-9]\d{9}\b|[A-Za-z0-9+/]{220}',re.I)
def validate(name,text):
    if not re.fullmatch(r'(?:content|notes)/[a-z0-9/_-]+\.md|README\.md',name) or len(text)>90000:
        raise ValueError('Unexpected path or length: '+name)
    if name=='README.md' and text.startswith(PORTAL+'\n'):
        text=text[len(PORTAL):]
    for _ in range(2):
        text=html.unescape(unquote(text))
    if BAD.search(text) or '\0' in text:
        raise ValueError('Personal, embedded or binary content: '+name)
    for dest in re.findall(r'\]\(([^)\n]+)\)',text):
        if name=='README.md' and PAGES.fullmatch(dest):continue
        if re.match(r'https?://',dest) and dest!='https://uoiangan.github.io/knowledge/' and not re.fullmatch(r'https://github\.com/uoiangan/(?:paper-writing|yubai|knowledge)/?',dest):
            raise ValueError('Review external link in '+name)
def scan(p):
    folder=Path(p)
    for file in folder.rglob('*'):
        if file.is_symlink() or (hasattr(file,'is_junction') and file.is_junction()):
            raise ValueError('Linked input: '+str(file))
        if file.is_file():
            validate(file.relative_to(folder.parent).as_posix(), file.read_text(encoding='utf-8'))
if __name__=='__main__':
    scan(Path(__file__).parent/'content')
    validate('README.md',(Path(__file__).parent/'README.md').read_text('utf8'))
    check_portal((Path(__file__).parent/'open-knowledge.svg').read_text('utf8'))
