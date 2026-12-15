  function skierSpeechBounds(x, y, z, lift) {
    // Conservative silhouette including skis, poles, lean, jump, and Mira's raised arm.
    const bounds = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
    for (const dx of [-1.06, 1.06]) for (const dy of [-1.2, 1.2]) {
      for (const dz of [-0.18, 1.88]) {
        const [u, v] = project(x + dx, y + dy, z + lift + dz, speechCorner);
        bounds.left = Math.min(bounds.left, u);
        bounds.right = Math.max(bounds.right, u);
        bounds.top = Math.min(bounds.top, v);
        bounds.bottom = Math.max(bounds.bottom, v);
      }
    }
    return bounds;
  }

  function findBubblePosition(head, mira, player, w, h, area, lastTail) {
    const [x, y] = head;
    const clearance = 12;
    const gap = clearance + 2;
    const fitX = u => clamp(u, area.left, area.right - w);
    const fitY = v => clamp(v, area.top, area.bottom - h);
    const sides = [
      { tail: 'bottom', left: fitX(x - w / 2), top: mira.top - h - gap },
      { tail: 'top', left: fitX(x - w / 2), top: mira.bottom + gap },
      { tail: 'left', left: mira.right + gap, top: fitY(y - h / 2) },
      { tail: 'right', left: mira.left - w - gap, top: fitY(y - h / 2) }
    ];
    let chosen = null;
    let best = Infinity;
    for (const option of sides) {
      const box = { left: Math.round(option.left), top: Math.round(option.top) };
      box.right = box.left + w;
      box.bottom = box.top + h;
      if (box.left < area.left || box.right > area.right || box.top < area.top || box.bottom > area.bottom) continue;
      const overlaps = other => box.left < other.right + clearance && box.right > other.left - clearance &&
        box.top < other.bottom + clearance && box.bottom > other.top - clearance;
      if (overlaps(mira) || overlaps(player)) continue;
      const vertical = option.tail === 'top' || option.tail === 'bottom';
      const offset = vertical ? clamp(x - box.left, 8, w - 8) : clamp(y - box.top, 8, h - 8);
      const tx = vertical ? box.left + offset : option.tail === 'left' ? box.left : box.right;
      const ty = vertical ? option.tail === 'top' ? box.top : box.bottom : box.top + offset;
      const cost = Math.hypot(tx - x, ty - y) + (option.tail === lastTail ? 0 : 13) +
        (option.tail === 'top' ? 18 : vertical ? 0 : 4);
      if (cost < best) {
        best = cost;
        chosen = { ...box, tail: option.tail, offset };
      }
    }
    return chosen;
  }

  function updateStoryCaption(companionZ, playerZ) {
    if (!storyMode || state !== 'running' || menu.open || rotate.open) {
      storyCaption.hidden = true;
      activeBeat = null;
      return;
    }
    const beat = storyBeats.find(({ from, to }) => dist >= from && dist < to);
    if (!beat || companionZ === undefined) {
      storyCaption.hidden = true;
      return;
    }
    const head = project(companion.x, companion.y, companionZ + 1.6, miraSpeechAnchor);
    if (head[0] < 4 || head[0] > width - 4 || head[1] < 0 || head[1] > height || (!axo && head[2] < NEAR)) {
      storyCaption.hidden = true;
      return;
    }
    if (beat !== activeBeat) {
      $('#story-line').textContent = typeof beat.line === 'function' ? beat.line() : beat.line;
      activeBeat = beat;
      bubbleSize = null;
    }
    if (!bubbleSize || bubbleSize.viewportWidth !== width) {
      storyCaption.hidden = false;
      const measured = storyCaption.getBoundingClientRect();
      bubbleSize = { w: Math.ceil(measured.width), h: Math.ceil(measured.height), viewportWidth: width };
    }
    const mira = skierSpeechBounds(companion.x, companion.y, companionZ, 0);
    const player = skierSpeechBounds(px, dist, playerZ, jumpHeight);
    const area = { left: 8, right: width - 8, top: 68, bottom: height - (portraitTouch.matches ? 130 : 72) };
    const box = findBubblePosition(head, mira, player, bubbleSize.w, bubbleSize.h, area, storyCaption.dataset.tail);
    storyCaption.hidden = !box;
    if (!box) return;
    storyCaption.dataset.tail = box.tail;
    storyCaption.style.transform = `translate(${box.left}px, ${box.top}px)`;
    storyCaption.style.setProperty('--tail-offset', `${box.offset}px`);
  }

