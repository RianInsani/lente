from pathlib import Path
p=Path('index.html')
s=p.read_text()
assert s.count('<section class="title title-print"')==1
s=s.replace('  <div class="print-panel">','''  <small aria-label="Version 1.00" style="position:absolute;right:max(18px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));color:#fff0d3;font:500 12px/1.4 system-ui;letter-spacing:.08em;text-shadow:0 1px 3px #102040,0 0 5px #102040;pointer-events:none">v1.00</small>
  <div class="print-panel">''',1)
assert s.count('>v1.00</small>')==1
p.write_text(s)
