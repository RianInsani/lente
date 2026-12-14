from pathlib import Path
import hashlib,re
root=Path('.')
path=root/'index.html'
html=path.read_bytes()
before, rest=html.split(b'<script>',1)
script, after=rest.split(b'</script>',1)
s=script.decode()
def replace(old,new):
 global s
 assert s.count(old)==1,old
 s=s.replace(old,new)
def section(start,end,fn):
 global s
 i=s.index(start)
 j=s.index(end,i)
 s=s[:i]+fn(s[i:j])+s[j:]
replace('  function drawCompanion() {','  function drawCompanionTracks(c, z) {')
replace('    const c = companion;\n    const z = surfaceHeight(c.x, c.y);\n    const yaw = -Math.atan2(c.lateral, c.speed);','    const yaw = -Math.atan2(c.lateral, c.speed);')
replace('    const lean = clamp(c.lateral / 9, -1, 1) * 0.16;\n    const [x, y, depth]', '    const [x, y, depth]')
i=s.index('    // The player\'s silhouette and the downhill obstacles')
j=s.index('\n  }',i)
s=s[:i].rstrip()+s[j:]
replace('    drawCompanion();','''    const companionZ = surfaceHeight(companion.x, companion.y);
    drawCompanionTracks(companion, companionZ);
    const companionYaw = -Math.atan2(companion.lateral, companion.speed);
    const companionLean = clamp(companion.lateral / 9, -1, 1) * 0.16;''')
i=s.index('      const [, , skierDepth] =')
j=s.index('\n    } else {\n      usedPoints = 0;',i)
s=s[:i]+'''      // Use the same ground-depth ordering for both skiers and scenery.
      // Ground depth keeps an airborne skier on the same side of a tree.
      const playerEntry = { screen: project(px, dist, z) };
      const companionEntry = { screen: companion.screen };
      visible.push(playerEntry, companionEntry);
      visible.sort((a, b) => b.screen[2] - a.screen[2]);
      for (const entry of visible) {
        if (entry === playerEntry) drawPaintedSkier(z, yaw, turn * 0.135);
        else if (entry === companionEntry) drawPaintedSkier(companionZ, companionYaw, companionLean, companion);
        else drawPaintedProp(entry);
      }'''+s[j:]
replace('      drawModel(skier, px, dist, z, 1, 1, yaw, turn * 0.135);','''      drawModel(partnerSkier, companion.x, companion.y, companionZ, 1, 1, companionYaw, companionLean);
      drawModel(skier, px, dist, z, 1, 1, yaw, turn * 0.135);''')
# Fit both renderers to the same proportions. Forward flex rises from the
# hips; the knees move over the boots while the skis stay on the snow.
replace('  function makeSkier(partner = false, wave = 0) {','''  function skierPosition(x, y, z, out) {
    const torso = clamp((z - 0.83) / 0.68, 0, 1);
    const shin = clamp((z - 0.24) / 0.29, 0, 1);
    const knee = shin * clamp((0.80 - z) / 0.27, 0, 1);
    out[0] = x * (1 - 0.16 * clamp((z - 0.08) / 0.80, 0, 1));
    out[1] = y + torso * 0.21 + knee * 0.14;
    out[2] = z - Math.max(0, z - 0.24) * 0.072;
    return out;
  }

  function makeSkier(partner = false, wave = 0) {''')
def mesh(p):
 for old,new in [
 ('const x = side * 0.23','const x = side * 0.205'),
 ('0.115,1.60,0.033','0.093,1.68,0.029'),('0.108,0.34,0.030','0.086,0.34,0.026'),
 ('0.205,0.35,0.218','0.180,0.35,0.188'),
 ('0.104, 0.126, 0.32','0.087, 0.104, 0.32'),('0.123, 0.149','0.104, 0.120'),
 ('0.127, 0.113','0.100, 0.090'),('0.112, 0.083','0.086, 0.067'),
 ('0.157,0.168,0.147','0.126,0.140,0.118'),
 ('0.275, 0.25','0.235, 0.22'),('0.27, 0.325','0.228, 0.286'),
 ('0.36,0.16,0.133','0.315,0.133,0.109'),
 ('0.382,0.20,0.42','0.31,0.16,0.36'),('0.164,0.164,0.153','0.149,0.153,0.146')]:
  p=p.replace(old,new)
 return p.replace('    return model;', '''    for (const vertex of model.vertices) skierPosition(...vertex, vertex);
    return model;''')
section('  function makeSkier','  function makePine',mesh)
def painting(p):
 p=p.replace('    const joint = (x, y, zOffset) => {\n      const u', '''    const point = [0, 0, 0];
    const joint = (x, y, zOffset) => {
      [x, y, zOffset] = skierPosition(x, y, zOffset, point);
      const u''')
 for old,new in [('side * 0.23','side * 0.205'),('0.112,','0.093,'),('0.29, 0.23','0.25, 0.19'),
 ('0.22, 0.17','0.19, 0.15'),('0.25, 0.22','0.21, 0.19'),
 ('0.22, 0.16','0.18, 0.14'),('0.73, 0.49','0.64, 0.43'),('0.39, 0.30','0.32, 0.26'),
 ('0.094, 0.084','0.076, 0.072')]:
  p=p.replace(old,new)
 return p
section('  function drawPaintedSkier','  function addProp',painting)
# Match the tracks to the narrowed ski stance.
s=s.replace('[-0.23, 0.23]', '[-0.205, 0.205]').replace('side * 0.23 + half','side * 0.205 + half')
html=before+b'<script>'+s.encode()+b'</script>'+after
path.write_bytes(html)
sw=root/'sw.js'
sw.write_text(re.sub(r"prefix \+ '[0-9a-f]{16}'","prefix + '"+hashlib.sha256(html).hexdigest()[:16]+"'",sw.read_text()))
