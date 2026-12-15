from pathlib import Path
import hashlib
import re
html=Path('index.html')
data=html.read_bytes()
def swap(old,new):
 global data
 assert data.count(old)==1,old
 data=data.replace(old,new,1)
p=data.index(b'  #title.title-print {')
q=data.index(b'</style>',p)
data=data[:p]+Path('.github/entry.css').read_bytes()+data[q:]
swap(b'<canvas id="title-art" width="1050" height="850"></canvas>',b'<img id="title-art" src="./woodblock-title.webp" alt="" fetchpriority="high" width="1108" height="550">')
swap(b'      <p class="print-subtitle">A slow descent</p>\n',b'')
a=data.index(b'  function paintTitlePrint()')
b=data.index(b'  function render() {',a)
data=data[:a]+data[b:]
swap(b'  paintTitlePrint();\n',b'')
html.write_bytes(data)
sw=Path('sw.js')
asset=Path('woodblock-title.webp').read_bytes()
old=sw.read_text()
new,count=re.subn(r"prefix \+ '[0-9a-f]{16}'","prefix + '"+hashlib.sha256(data+asset).hexdigest()[:16]+"'",old)
assert count==1
new=new.replace("'./index.html', './manifest.webmanifest'","'./index.html', './woodblock-title.webp', './manifest.webmanifest'",1)
assert './woodblock-title.webp' in new
sw.write_text(new)
