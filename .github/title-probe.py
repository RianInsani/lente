from pathlib import Path
p=Path('index.html')
js=b"""<script>
window.addEventListener('load', () => {
  const id = id => document.getElementById(id);
  const expect = (ok, label) => { if (!ok) throw Error(label); };
  const title = id('title');
  expect(document.documentElement.dataset.launch === 'title', 'title initialized');
  expect(id('title-art').naturalWidth === 1108, 'reference artwork loaded');
  expect(getComputedStyle(id('lente-title')).fontStyle === 'italic', 'italic wordmark');
  expect(id('story-start').getBoundingClientRect().bottom < innerHeight, 'story fits viewport');
  id('title-settings').click();
  expect(id('menu').open, 'settings opens');
  id('menu-close').click();
  const story = location.hash === '#story';
  id(story ? 'story-start' : 'mobile-start').click();
  expect(title.hidden && document.documentElement.dataset.launch === 'slope', 'entry starts descent');
  if (story) expect(document.documentElement.dataset.descent === 'story', 'story active');
  document.documentElement.dataset.smoke = 'passed';
});
</script>"""
Path('title-probe.html').write_bytes(p.read_bytes().replace(b'</body>',js+b'</body>',1))
