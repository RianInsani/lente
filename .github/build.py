from pathlib import Path
import hashlib,re
html=Path('index.html')
data=html.read_bytes()
style_start=data.index(b'  .story-caption {')
style_end=data.index(b'  #story-start,',style_start)
data=data[:style_start]+Path('.github/bubble.css').read_bytes()+data[style_end:]
a=data.index(b'  function updateStoryCaption()')
b=data.index(b'  function finishStory()',a)
data=data[:a]+Path('.github/bubble.js').read_bytes()+data[b:]
data=data.replace(b"    updateSkyNote();\n    updateStoryCaption();\n    originY",b"    updateSkyNote();\n    originY",1)
anchor=b"    const companionZ = surfaceHeight(companion.x, companion.y);"
assert data.count(anchor)==1
data=data.replace(anchor,anchor+b"""
    if (storyMode) {
      const head = project(companion.x, companion.y, companionZ + 1.65, miraSpeechAnchor);
      updateStoryCaption(head);
    }""")
data=data.replace(b"  const storyCaption = $('#story-caption');",b"""  const storyCaption = $('#story-caption');
  const miraSpeechAnchor = [0, 0, 0];
  const playerSpeechAnchor = [0, 0, 0];
  let bubbleSize;""",1)
html.write_bytes(data)
sw=Path('sw.js')
sw.write_text(re.sub(r"prefix \+ '[0-9a-f]{16}'","prefix + '"+hashlib.sha256(data).hexdigest()[:16]+"'",sw.read_text()))
