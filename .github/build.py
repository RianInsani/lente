from pathlib import Path
import hashlib,re
html=Path('index.html')
s=html.read_bytes().decode()
def swap(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b)
i=s.index('  function skierPosition(')
j=s.index('  function makePine(',i)
s=s[:i]+Path('.github/motion.js').read_text()+s[j:]
swap('    companion = {','    companion = {\n      motion: resetSkierMotion(),')
swap('    const greeting = clamp((c.time', '    updateSkierMotion(c.motion, dt, c.lateral, c.speed, 0);\n    const greeting = clamp((c.time')
swap('    const point = [0, 0, 0];\n    const joint = (x, y, zOffset) => {\n      [x, y, zOffset] = skierPosition(x, y, zOffset, point);\n      const u = x + lean * zOffset;', '''    const motion = partner ? partner.motion : playerMotion;
    const point = [0, 0, 0];
    const joint = (x, y, zOffset, group = 0) => {
      [x, y, zOffset] = poseSkierVertex(x, y, zOffset, group, motion, point);
      const u = x + lean * zOffset;''')
swap('      const tuck = Math.max(0, zOffset - 0.25) * smooth(clamp(jump, 0, 1)) * 0.13;\n      return project(worldX, worldY, base + zOffset + jump - tuck);','      return project(worldX, worldY, base + zOffset + jump);')
swap('      stroke(heel, binding, 0.093, \'#263e6d\');\n      stroke(binding, tip, 0.093, \'#263e6d\');',"""      const skiInk = partner ? '#773653' : '#306d70';
      stroke(heel, binding, 0.093, skiInk);
      stroke(binding, tip, 0.093, skiInk);""")
swap('const hand = joint(side * (0.43 + 0.28 * lift), 0.22 - 0.18 * lift, 0.93 + 0.79 * lift);','const hand = joint(side * (0.391 + 0.22 * lift), 0.228 - 0.10 * lift, 0.964 + 0.642 * lift, side);')
swap('const pole = joint(side * 0.54, -0.84, 0.12 + 0.79 * lift);','const pole = joint(side * 0.49, -0.71, 0.116 + 0.70 * lift, side * 2);')
swap('const elbow = joint(side * (0.40 + 0.2 * lift), -0.07, 1.05 + 0.3 * lift);','const elbow = joint(side * (0.325 + 0.16 * lift), -0.072, 1.076 + 0.222 * lift, side);')
swap('wool(joint(side * 0.32, 0.08, 1.34), elbow','wool(joint(side * 0.242, 0.077, 1.272), elbow')
swap('const knee = joint(x, 0.10, 0.59), hip = joint(side * 0.145, -0.14, 0.87);','const knee = joint(x, 0.146, 0.527), hip = joint(side * 0.151, -0.182, 0.842);')
swap('    const tuck = player ? smooth(clamp(jumpHeight, 0, 1)) * 0.13 : 0;\n    const partner = model === partnerSkier;','    const partner = model === partnerSkier;\n    const motion = player ? playerMotion : partner ? companion.motion : null;')
swap('      const u = vx * radius * cosR + vz * tall * sinR;','      if (motion) [vx, vy, vz] = poseSkierVertex(vx, vy, vz, model.groups[i] || 0, motion, movingVertex);\n      const u = vx * radius * cosR + vz * tall * sinR;')
swap('const lift = player ? jumpHeight - Math.max(0, vz - 0.25) * tuck : 0;','const lift = player ? jumpHeight : 0;')
swap("    const yaw = state === 'crashed' ? 1.5 * smooth(clamp(crashAge / 0.7, 0, 1)) : 0;","    const yaw = state === 'crashed' ? 1.5 * smooth(clamp(crashAge / 0.7, 0, 1)) : -playerMotion.edge * 0.33;")
swap('    const turn = clamp(vx / 9.5, -1, 1);','    const turn = playerMotion.edge;')
s=s.replace('turn * 0.135','turn * 0.036').replace('const companionLean = clamp(companion.lateral / 9, -1, 1) * 0.16;','const companionLean = companion.motion.edge * 0.036;')
swap('    jumpHeight = jumpVelocity = 0;\n    mountainMinute', '    jumpHeight = jumpVelocity = 0;\n    playerMotion = resetSkierMotion();\n    mountainMinute')
swap('    if (jumpHeight <= 0) jumpHeight = jumpVelocity = 0;', '''    if (jumpHeight <= 0) {
      playerMotion.impact = clamp(-jumpVelocity / JUMP_SPEED, 0, 1) * 0.86;
      jumpHeight = jumpVelocity = 0;
    }''')
swap('        updateJump(dt);\n        camZ', '        updateJump(dt);\n        updateSkierMotion(playerMotion, dt, 0, 0, Math.min(1, jumpHeight));\n        camZ')
swap('    dist += lerp(11, 22, clamp(dist / 900, 0, 1)) * dt;\n    updateJump(dt);','''    const downhillSpeed = lerp(11, 22, clamp(dist / 900, 0, 1));
    dist += downhillSpeed * dt;
    updateJump(dt);
    updateSkierMotion(playerMotion, dt, vx, downhillSpeed, clamp(jumpHeight / 0.60, 0, 1));''')
# Gear and movement can extend past the old neutral silhouette.
swap('for (const dx of [-1.06, 1.06]) for (const dy of [-1.2, 1.2])','for (const dx of [-1.23, 1.23]) for (const dy of [-1.48, 1.48])')
swap('    <img id="title-art" src="./woodblock-title.webp" alt="" fetchpriority="high" width="1108" height="550">','''    <picture>
      <source media="(max-width: 760px)" srcset="./woodblock-title-compact.webp">
      <img id="title-art" src="./woodblock-title-4k.webp" alt="" fetchpriority="high" width="3840" height="2160">
    </picture>''')
swap('object-position: 68% 48%;','object-position: 72% 48%;')
html.write_text(s)
sw=Path('sw.js')
asset=Path('woodblock-title-4k.webp').read_bytes()+Path('woodblock-title-compact.webp').read_bytes()
updated=re.sub(r"prefix \+ '[0-9a-f]{16}'","prefix + '"+hashlib.sha256(s.encode()+asset).hexdigest()[:16]+"'",sw.read_text())
updated=updated.replace("'./woodblock-title.webp'", "'./woodblock-title-4k.webp', './woodblock-title-compact.webp'")
sw.write_text(updated)
