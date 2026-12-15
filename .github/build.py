from pathlib import Path
import hashlib,re
html=Path('index.html')
s=html.read_bytes()
def region(a,b,file):
 global s
 i=s.index(a)
 j=s.index(b,i)
 s=s[:i]+Path('.github',file).read_bytes()+s[j:]
region(b'  .story-caption::after {',b'  .story-caption strong','bubble.css')
region(b'  function updateStoryCaption(',b'  function finishStory()', 'bubble.js')
old=b"""    if (storyMode) {
      const head = project(companion.x, companion.y, companionZ + 1.65, miraSpeechAnchor);
      updateStoryCaption(head);
    }"""
assert s.count(old)==1
s=s.replace(old,b"    if (storyMode) updateStoryCaption(companionZ, z);")
old=b'  const playerSpeechAnchor = [0, 0, 0];'
assert s.count(old)==1
s=s.replace(old,b'  const speechCorner = [0, 0, 0];')
html.write_bytes(s)
sw=Path('sw.js')
sw.write_text(re.sub(r"prefix \+ '[0-9a-f]{16}'","prefix + '"+hashlib.sha256(s).hexdigest()[:16]+"'",sw.read_text()))
