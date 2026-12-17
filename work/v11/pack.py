from pathlib import Path as P
from base64 import b64encode
src=P('shell.html').read_text()
css=P('chapter.css').read_text() + (P('gear.css').read_text() if P('gear.css').exists() else '')+P('talents.css').read_text()+P('polish.css').read_text()
css+='\n'+P('firelight.css').read_text()+P('stage.css').read_text()+P('wardrobe.css').read_text()+P('spoils.css').read_text()+P('puzzles.css').read_text()+P('brass.css').read_text()
src=src.replace('</style>',css+'</style>').replace('<body>','<body>'+P('start.html').read_text())
for f in ['title','body','deco','cursive','caps','gothic']:
 src=src.replace('@'+f,b64encode(P(f+'.ttf').read_bytes()).decode())
 src+='\n<!-- '+P(f+'.ofl').read_text()+' -->'
scripts='world landmarks navigation ../icons hibit actors hero painter items keep props flora ruins ground woods story instruments score audio mage speech motif advanced classes emblems light talents money armory armouricons wardrobe dobby spoils townfood gear combat atlas side forage hunt vault puzzles silver townsfolk gatecat play sight lighting draw mixer controls talk scenes opening'
js='\n;\n'.join(P(f+'.js').read_text() for f in scripts.split())
js=js.replace('@library',b64encode(P('chamber.mp3').read_bytes()).decode())
P('../built.js').write_text(js)
P('../../output/index.html').write_text(src.replace('@code',js))
