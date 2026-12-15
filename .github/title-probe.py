from pathlib import Path

page = Path('index.html').read_bytes()
js = b"""<script>
window.addEventListener('load', () => {
  const id = id => document.getElementById(id);
  const expect = (ok, label) => { if (!ok) throw Error(label); };
  const title = id('title');
  const ctx = id('title-art').getContext('2d');
  expect(document.documentElement.dataset.launch === 'title', 'title initialized');
  expect(ctx.getImageData(705, 217, 1, 1).data[3] === 255, 'art painted');
  expect(getComputedStyle(id('mobile-start')).display !== 'none', 'chill visible');
  expect(id('story-start').getBoundingClientRect().bottom < innerHeight, 'story fits viewport');
  id('title-settings').click();
  expect(id('menu').open, 'settings opens from title');
  id('menu-close').click();
  const story = location.hash === '#story';
  id(story ? 'story-start' : 'mobile-start').click();
  expect(title.hidden && document.documentElement.dataset.launch === 'slope', 'entry starts descent');
  if (story) expect(document.documentElement.dataset.descent === 'story', 'story active');
  document.documentElement.dataset.smoke = 'passed';
});
</script>"""
Path('/tmp/lente-title-probe.html').write_bytes(page.replace(b'</body>', js+b'</body>', 1))
