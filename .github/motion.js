  function resetSkierMotion() {
    return { edge: 0, flex: 0, impact: 0, phase: 0, pole: 0 };
  }

  let playerMotion = resetSkierMotion();
  const movingVertex = [0, 0, 0];

  function updateSkierMotion(motion, dt, lateral, speed, airborne) {
    const blend = 1 - Math.exp(-dt * 9);
    motion.edge = lerp(motion.edge, clamp(lateral / 9.5, -1, 1), blend);
    motion.impact *= Math.exp(-dt * 8);
    const pressure = 0.28 * Math.abs(motion.edge) + 0.70 * airborne + motion.impact;
    motion.flex = lerp(motion.flex, clamp(pressure, 0, 1), blend);
    motion.phase += speed * dt * 0.40;
    motion.pole = Math.sin(motion.phase) * 0.06;
  }

  // Pose the costume around boot, knee, hip, and shoulder heights.
  // This same deformation drives the faceted mesh and the painted joints.
  function poseSkierVertex(x, y, z, group, motion, out) {
    const body = smooth(clamp((z - 0.25) / 0.92, 0, 1));
    const knee = Math.max(0, 1 - Math.abs(z - 0.51) / 0.27);
    const shoulder = smooth(clamp((z - 0.82) / 0.47, 0, 1));
    const edge = motion.edge;
    out[0] = x + edge * (body * 0.23 + knee * 0.048);
    out[1] = y + motion.flex * (knee * 0.12 - body * 0.095 + shoulder * 0.08);
    out[2] = z - body * motion.flex * 0.22;
    if (group) {
      const side = Math.sign(group);
      const amount = Math.abs(group) === 2 ? 1 : clamp((1.30 - z) / 0.36, 0, 1);
      out[1] += side * (edge * 0.10 + motion.pole) * amount;
      out[2] += side * edge * 0.065 * amount;
    }
    return out;
  }

  function roundedShell(model, rings, center, material, segments = 12) {
    const rows = rings.map(([height, radiusX, radiusY, offset = 0]) =>
      Array.from({ length: segments }, (_, i) => {
        const a = i * Math.PI * 2 / segments;
        return [center[0] + Math.cos(a) * radiusX, center[1] + offset + Math.sin(a) * radiusY, center[2] + height];
      }));
    for (let i = 1; i < rows.length; i++) {
      ringMesh(model, rows[i - 1], rows[i], material, i === 1, i === rows.length - 1);
    }
  }

  function makeSkier(partner = false, wave = 0) {
    const model = mesh();
    const coat = partner ? [167, 46, 76] : [207, 128, 40];
    const coatLight = partner ? [225, 110, 99] : [230, 158, 64];
    const helmet = partner ? [247, 218, 166] : [36, 52, 75];
    const skis = partner ? [122, 53, 79] : [47, 113, 115];
    const boot = partner ? [210, 184, 139] : [99, 68, 53];
    const goggle = partner ? [212, 131, 44] : [79, 161, 201];
    const pack = partner ? [125, 59, 73] : [55, 66, 72];
    const faceTone = partner ? [206, 152, 112] : [199, 145, 106];
    const hardware = [139, 154, 163];
    model.groups = [];
    const mark = (from, group) => {
      for (let i = from; i < model.vertices.length; i++) model.groups[i] = group;
    };
    for (const side of [-1, 1]) {
      const x = side * 0.205;
      // Long, thin skis with a rolled shovel and a contrasting tip.
      const skiRing = (y, z, width) => [
        [x-width,y,z-.012], [x-width,y,z+.012], [x+width,y,z+.012], [x+width,y,z-.012]
      ];
      ringMesh(model, skiRing(-.84,.038,.037), skiRing(.74,.038,.048), skis);
      ringMesh(model, skiRing(.74,.038,.048), skiRing(.91,.072,.046), TRIM, false, false);
      ringMesh(model, skiRing(.91,.072,.046), skiRing(1.05,.127,.024), skis, false);
      box(model, [x,.012,.07], [.15,.30,.06], INK);
      roundedShell(model, [[0,.092,.173,.025],[.045,.093,.178,.028],[.16,.074,.113]], [x,.006,.104], boot, 8);
      box(model,[x,.10,.244],[.15,.063,.025], TRIM);
      const ankle = [x,-.018,.247], knee = [x,.146,.527], hip = [side*.151,-.182,.842];
      pipe(model, ankle, knee, .073,.094, 9, PANTS);
      sphere(model,knee,[.093,.097,.095],PANTS);
      pipe(model,knee,hip,.094,.114,9,PANTS);
      const shoulder = [side*.242,.077,1.272];
      const lift = side < 0 ? wave : 0;
      const elbow = [side*(.325+.16*lift),-.072,1.076+.222*lift];
      const hand = [side*(.391+.22*lift),.228-.10*lift,.964+.642*lift];
      const arm = model.vertices.length;
      pipe(model,shoulder,elbow,.091,.068,9,coatLight);
      sphere(model,elbow,[.075,.078,.077],coat);
      pipe(model,elbow,hand,.072,.050,9,coat);
      sphere(model,hand,[.062,.072,.056],INK);
      mark(arm,side);
      const pole = model.vertices.length;
      const basket = [side*.49, hand[1]-.93,.116+.70*lift];
      pipe(model, hand,basket,.012,.009, 5, hardware);
      sphere(model,basket,[.046,.046,.012],INK);
      mark(pole,side*2);
    }
    roundedShell(model, [[0,.196,.124,-.168],[.14,.206,.139,-.113],[.34,.249,.129,.015],[.44,.220,.109,.077],[.49,.142,.089,.094]], [0,0,.81], coat);
    roundedShell(model, [[0,.241,.131],[.09,.221,.114,.025],[.14,.14,.087,.041]], [0,.035,1.17], coatLight);
    roundedShell(model, [[0,.142,.106],[.085,.131,.106,.011]], [0,.10,1.285], partner ? TRIM : INK);
    roundedShell(model, [[0,.131,.071],[.23,.147,.085,.055],[.30,.102,.068,.098]], [0,-.213,.91], pack, 8);
    box(model,[0,-.29,1.108],[.154,.020,.031],TRIM);
    roundedShell(model, [[0,.077,.071,.023],[.064,.113,.095,.022],[.167,.118,.105]], [0,.127,1.348], faceTone);
    roundedShell(model, [[0,.128,.135],[.073,.148,.147],[.157,.130,.132],[.207,.063,.07]], [0,.114,1.449], helmet);
    roundedShell(model, [[0,.144,.152],[.052,.146,.154]], [0,.117,1.490], INK);
    roundedShell(model, [[0,.113,.047],[.063,.119,.045]], [0,.248,1.494], goggle, 8);
    if (partner) {
      const braid = [[.042,-.014,1.492],[.116,-.086,1.421],[.154,-.128,1.341],[.127,-.157,1.271],[.155,-.169,1.205]];
      for (let i=0;i<braid.length;i++) {
        const size = .044 - i*.0045;
        sphere(model,braid[i],[size,size*.89,size*1.23], i%2 ? [107,53,48] : [83,40,43]);
      }
      sphere(model,[.158,-.174,1.189],[.024,.024,.016],TRIM);
    }
    return model;
  }

