from pathlib import Path
import hashlib,re
html=Path('index.html')
sw=Path('sw.js')
data=html.read_bytes()
front, rest=data.split(b'<script>',1)
script, tail=rest.split(b'</script>',1)
front=front.decode()
s=script.decode()
def replace(old,new):
 global s
 assert s.count(old)==1,(old,s.count(old))
 s=s.replace(old,new)
front=front.replace('</style>', '''  .story-caption { position: fixed; z-index: 2; top: 83px; left: 50%; transform: translateX(-50%);
    width: max-content; max-width: min(33rem, calc(100vw - 32px)); padding: 8px 14px; border-radius: 9px;
    color: #fff5e3; background: rgba(20,28,44,.87); font: 400 clamp(.94rem, 2vw, 1.13rem)/1.35 Georgia, serif;
    text-align: center; pointer-events: none; }
  .story-caption strong { color: #ffd1aa; margin-right: .42em; }
  #story-start, #story-replay { margin-top: 10px; color: inherit; cursor: pointer; }
  #story-start { pointer-events: auto; min-height: 44px; padding: 8px 15px; border: 1px solid currentColor; border-radius: 999px; background: rgba(21,30,49,.5); color: #fff5e3; }
</style>''',1)
front=front.replace('  <div class="hint">','  <button id="story-start" type="button">Story · One More Run</button>\n  <div class="hint">',1)
front=front.replace('<section class="ending"', '<div id="story-caption" class="story-caption" role="status" hidden><strong>Mira</strong><span id="story-line"></span></div>\n<section class="ending"',1)
front=front.replace('  <button id="again"', '  <button id="story-replay" type="button" hidden>Replay chapter</button>\n  <button id="again"',1)
front=front.replace('    <label class="setting-row switch">','''    <div class="setting-row"><span id="descent-label">Descent</span>
      <div class="segments" role="radiogroup" aria-labelledby="descent-label">
        <label><input type="radio" name="descent" value="chill" checked><span>Chill</span></label>
        <label><input type="radio" name="descent" value="story"><span>Story</span></label>
      </div>
    </div>
    <label class="setting-row switch">''',1)
replace('  function reset(nextState) {',Path('story.js').read_text()+'  function reset(nextState, startingDistance = 0) {')
replace("    dist = px = vx = crashAge = 0;","    px = vx = crashAge = 0;\n    dist = startingDistance;")
replace('    mountainMinute = START_MINUTE;','    mountainMinute = START_MINUTE + (storyMode ? 36 + dist * 0.32 : 0);')
replace('    camZ = hgt(0, 0);','    camZ = hgt(0, dist);')
replace('    recordTrail(0, 0);\n    ending.hidden = true;', '''    companion.y += dist;
    nextMark = dist + TRAIL_STEP;
    recordTrail(0, dist);
    finishTitle.textContent = 'the run ends';
    $('#story-replay').hidden = true;
    $('#again').hidden = false;
    ending.hidden = true;
    storyLine = 0;
    activeBeat = null;
    storyCaption.hidden = true;
    $('input[name="descent"][value="story"]').checked = storyMode;
    $('input[name="descent"][value="chill"]').checked = !storyMode;''')
replace("    distanceLabel.textContent = '0';","    distanceLabel.textContent = String(Math.floor(dist));")
replace('    updateSkyNote();\n    originY', '    updateSkyNote();\n    updateStoryCaption();\n    originY')
replace("    if (!factsEnabled || state !== 'running'", "    if (storyMode || !factsEnabled || state !== 'running'")
replace('          if (Math.abs(x - gapX) < gapW || placed.some', '''          if (storyMode && (y < 75 || Math.abs(x) < 4.0)) break;
          if (Math.abs(x - gapX) < gapW || placed.some''')
# Skip an occupied center candidate while still trying the outside lane.
s=s.replace('if (storyMode && (y < 75 || Math.abs(x) < 4.0)) break;', 'if (storyMode && (y < 75 || Math.abs(x) < 4.0)) continue;')
replace('    const desired = c.alongside', '''    const followsPlayer = storyMode && dist >= checkpointDistance && dist < 485;
    const approachesLodge = storyMode && dist >= finishDistance - 55;
    const desired = followsPlayer ? -2.5 : approachesLodge ? 0.45 : c.alongside''')
replace('    updateCompanion(dt);\n    const metres', '''    updateCompanion(dt);
    if (storyMode && oldDist < 420 && dist >= 420) storyLine = Math.abs(px) > 3 ? Math.sign(px) : 0;
    if (storyMode && dist >= finishDistance) {
      finishStory();
      dirty = true;
      return;
    }
    const metres''')
replace("          $('#record').textContent = `best ${best} m`;", "          $('#record').textContent = storyMode ? 'Mira waits uphill.' : `best ${best} m`;")
replace('        best = Math.max(best, metres);\n        storage(\'lente.best\', best);\n        bestLabel.textContent = best;', '''        if (!storyMode) {
          best = Math.max(best, metres);
          storage('lente.best', best);
          bestLabel.textContent = best;
        }''')
replace('const applyChoice = { style: setStyle, view: setView, track: selectTrack, quality: setQuality };', '''const applyChoice = { style: setStyle, view: setView, track: selectTrack, quality: setQuality, descent: value => {
    menu.close();
    setStoryMode(value === 'story');
  } };''')
replace("  $('#again').addEventListener('click', restart);",'''  $('#again').addEventListener('click', () => storyMode ? recoverStory() : restart());
  $('#story-start').addEventListener('click', () => setStoryMode(true));
  $('#story-replay').addEventListener('click', () => setStoryMode(true));
  if (storage('lente.story.chapterOne') === 'complete') $('#story-start').textContent = 'Replay One More Run';''')
replace("        if (state === 'crashed') restart();\n        else jump();",'''        if (state === 'crashed') {
          if (storyMode) recoverStory();
          else restart();
        } else if (state !== 'finished') jump();''')
replace("    if (menu.open || rotate.open || state === 'crashed' || jumpHeight > 0", "    if (menu.open || rotate.open || state === 'crashed' || state === 'finished' || jumpHeight > 0")
replace('    menu.showModal();\n    updateSkyNote();','    menu.showModal();\n    updateSkyNote();\n    updateStoryCaption();')
replace('    if (!rotate.open) canvas.focus();\n    updateSkyNote();','    if (!rotate.open) canvas.focus();\n    updateSkyNote();\n    updateStoryCaption();')
data=front.encode()+b'<script>'+s.encode()+b'</script>'+tail
html.write_bytes(data)
sw.write_text(re.sub(r"prefix \+ '[0-9a-f]{16}'","prefix + '"+hashlib.sha256(data).hexdigest()[:16]+"'",sw.read_text()))
