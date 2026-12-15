  const storyCaption = $('#story-caption');
  const finishTitle = $('#ending-title');
  const finishDistance = 980;
  const checkpointDistance = 285;
  const storyBeats = [
    { from: 8, to: 116, line: 'Last run. My sister used to make me say that three times before she believed me.' },
    { from: 160, to: 260, line: 'I still take her line through here. Got so used to it, I stopped looking for my own.' },
    { from: 290, to: 408, line: 'You lead this one? I’ll follow your tracks.' },
    { from: 505, to: 615, line: () => storyLine ? 'I’ve skied this slope for years. Never taken that side before.' : 'I like how you let the turn come to you.' },
    { from: 855, to: 960, line: 'I usually ski this one alone. Save me a seat by the window?' }
  ];
  let storyMode = false;
  let activeBeat = null;
  let storyLine = 0;

  function setStoryMode(active) {
    storyMode = active;
    document.documentElement.dataset.descent = active ? 'story' : 'chill';
    restart();
    canvas.focus();
  }

  function updateStoryCaption() {
    if (!storyMode || state !== 'running' || menu.open || rotate.open) {
      storyCaption.hidden = true;
      activeBeat = null;
      return;
    }
    const beat = storyBeats.find(({ from, to }) => dist >= from && dist < to);
    if (beat !== activeBeat && beat) {
      const line = typeof beat.line === 'function' ? beat.line() : beat.line;
      $('#story-line').textContent = line;
    }
    activeBeat = beat;
    storyCaption.hidden = !beat;
  }

  function finishStory() {
    state = 'finished';
    clearSteering();
    touchControls.hidden = true;
    finishTitle.textContent = 'One More Run';
    $('#result').textContent = 'At the lodge turnoff, Mira taps her pole twice against yours.';
    $('#record').textContent = '';
    $('#story-replay').hidden = false;
    $('#again').hidden = true;
    ending.hidden = false;
    storage('lente.story.chapterOne', 'complete');
    $('#story-start').textContent = 'Replay One More Run';
    updateStoryCaption();
  }

  function recoverStory() {
    if (dist < checkpointDistance) {
      restart();
      return;
    }
    reset('running', checkpointDistance);
  }

