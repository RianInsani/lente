  function updateStoryCaption(anchor) {
    if (!storyMode || state !== 'running' || menu.open || rotate.open) {
      storyCaption.hidden = true;
      activeBeat = null;
      return;
    }
    const beat = storyBeats.find(({ from, to }) => dist >= from && dist < to);
    const onScreen = anchor && anchor[0] >= 7 && anchor[0] <= width - 7 &&
      anchor[1] >= 0 && anchor[1] <= height && (axo || anchor[2] >= NEAR);
    if (!beat || !onScreen) {
      storyCaption.hidden = true;
      return;
    }
    storyCaption.hidden = false;
    if (beat !== activeBeat) {
      const line = typeof beat.line === 'function' ? beat.line() : beat.line;
      $('#story-line').textContent = line;
      activeBeat = beat;
      bubbleSize = null;
    }
    if (!bubbleSize || bubbleSize.viewportWidth !== width) {
      const { width: w, height: h } = storyCaption.getBoundingClientRect();
      bubbleSize = { w, h, viewportWidth: width };
    }
    const { w, h } = bubbleSize;
    const [headX, headY] = anchor;
    const device = portraitTouch.matches;
    const top = 68;
    const bottom = height - (device ? 130 : 72);
    const gap = 10;
    const playerHead = project(px, dist, surfaceHeight(px, dist) + jumpHeight + 1.6, playerSpeechAnchor);
    const direction = playerHead[0] > headX ? -1 : 1;
    const left = clamp(headX - w / 2 + direction * Math.min(37, w * 0.24), 8, width - w - 8);
    const below = headY - gap - h < top && headY + gap + h <= bottom;
    const y = clamp(below ? headY + gap : headY - gap - h, top, Math.max(top, bottom - h));
    storyCaption.toggleAttribute('data-below', below);
    storyCaption.style.transform = `translate(${Math.round(left)}px, ${Math.round(y)}px)`;
    storyCaption.style.setProperty('--tail-x', `${clamp(headX - left, 8, w - 8)}px`);
  }

