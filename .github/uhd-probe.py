from pathlib import Path
src=Path('index.html').read_bytes()
end=src.index(b'</script>',src.index(b'<script>'))
i=src.rindex(b'})();',0,end)
code=b"""
  window.lenteSmoke = () => {
    if ($('#title-art').naturalWidth !== (matchMedia('(max-width: 760px)').matches ? 1600 : 3840)) throw Error('title artwork');
    $('#story-start').click();
    for(const style of ['facets','starry']) for(const camera of ['slope','chase']) {
      setStyle(style); setView(camera); restart();
      keys.add('ArrowRight');
      for(let j=0;j<45;j++)update(STEP);
      keys.clear();
      render(); jump();
      for(let j=0;j<65;j++)update(STEP);
      if(jumpHeight<1) throw Error('jump');
      render();
      for(let j=0;j<78;j++)update(STEP);
      render();
    }
    document.documentElement.dataset.smoke='passed';
  };
"""
s=src[:i]+code+src[i:]
Path('uhd-probe.html').write_bytes(s.replace(b'</body>',b'<script>window.addEventListener("load", () => window.lenteSmoke());</script></body>',1))
