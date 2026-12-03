#!/usr/bin/env python3
"""Export src/content/guides/*.json to Markdown for the public GitHub repo zelcodes-io/swiftui-animation-guides.

    python3 scripts/export_guides_md.py <output-dir>

Writes <output-dir>/README.md (index) and <output-dir>/guides/<slug>.md. Links carry
utm_source=github so checkouts from the repo show up in the attribution report.
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1]
SITE = 'https://zelcodes-io.github.io'
ts = open(os.path.join(ROOT, 'src/lib/animations.ts')).read()
anim = {m.group(1): {'title': m.group(2), 'category': m.group(3), 'platform': m.group(4)}
        for m in re.finditer(r'slug: "([^"]+)",.*?title: "([^"]+)",.*?category: "([^"]+)",.*?platform: "([^"]+)"', ts, re.S)}
gdir = os.path.join(ROOT, 'src/content/guides')
guides = sorted((json.load(open(os.path.join(gdir, f))) for f in os.listdir(gdir) if f.endswith('.json')),
                key=lambda g: (anim.get(g['slug'], {}).get('category', ''), g['title']))
os.makedirs(os.path.join(OUT, 'guides'), exist_ok=True)
tag = lambda slug: f'?utm_source=github&utm_campaign={slug}'

for g in guides:
    a = anim.get(g['slug'], {})
    L = [f"# {g['title']}", '',
         f"> **{g['question']}**", '>', f"> {g['answer']}", '',
         f"*{a.get('platform', 'SwiftUI')} · {g['readingMinutes']} min read · also on the web: [{SITE}/guides/{g['slug']}/]({SITE}/guides/{g['slug']}/{tag(g['slug'])})*", '']
    for s in g['sections']:
        L += [f"## {s['heading']}", '']
        for p in s.get('paragraphs', []): L += [p, '']
        for b in s.get('bullets', []): L.append(f'- {b}')
        if s.get('bullets'): L.append('')
        if s.get('code'):
            c = s['code']; L += [f"```{c['language']}", c['code'], '```', '']
            if c.get('caption'): L += [f"*{c['caption']}*", '']
    L += ['## FAQ', '']
    for f in g['faq']: L += [f"**{f['q']}**", '', f['a'], '']
    L += ['---', '',
          f"**Get the complete project:** the full {a.get('title', g['slug'])} as a ready-to-run SwiftUI project with a Flutter port, "
          f"[on Zelcodes]({SITE}/animations/{g['slug']}/{tag(g['slug'])}).", '']
    open(os.path.join(OUT, 'guides', g['slug'] + '.md'), 'w').write('\n'.join(x for x in L if x is not None).replace('\n\n\n', '\n\n'))

R = ['# SwiftUI animation guides', '',
     'How to build iOS UI animations in SwiftUI: Liquid Glass tab bars, Dynamic Island toasts, hero transitions, '
     'sheets, carousels, onboarding and more. Each guide answers one question with how the effect works, the SwiftUI '
     'APIs behind it, the key code and an FAQ.', '',
     f"By [Zelcodes]({SITE}/{tag('readme')}), who make these animations as complete SwiftUI projects with 1:1 Flutter ports.", '']
cat = None
for g in guides:
    c = anim.get(g['slug'], {}).get('category', 'Other')
    if c != cat: R += ['', f'## {c}', '']; cat = c
    R.append(f"- [{g['title']}](guides/{g['slug']}.md): {g['answer'].split('. ')[0].replace('`', '')}.")
R += ['', '## License', '',
      'Guide text and code snippets: MIT (see [LICENSE](LICENSE)). Use the snippets in your own apps. '
      f"The complete projects are sold separately at [zelcodes-io.github.io]({SITE}/{tag('readme')}).", '']
open(os.path.join(OUT, 'README.md'), 'w').write('\n'.join(R))
print(len(guides), 'guides exported to', OUT)
