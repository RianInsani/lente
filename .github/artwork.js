  function paintTitlePrint() {
    const art = $('#title-art');
    const paper = art.getContext('2d');
    const { width: w, height: h } = art;
    const rnd = (i, seed) => hash(i + 127, seed + 405);
    function shape(color, points) {
      paper.fillStyle = color;
      paper.beginPath();
      paper.moveTo(...points[0]);
      for (const p of points.slice(1)) paper.lineTo(...p);
      paper.closePath();
      paper.fill();
    }
    function line(color, weight, points) {
      paper.strokeStyle = color;
      paper.lineWidth = weight;
      paper.beginPath();
      paper.moveTo(...points[0]);
      for (const p of points.slice(1)) paper.lineTo(...p);
      paper.stroke();
    }
    const sky = paper.createLinearGradient(0, 20, 0, 490);
    sky.addColorStop(0, '#a7babc');
    sky.addColorStop(.65, '#d3d9c5');
    sky.addColorStop(1, '#ebdfbd');
    paper.fillStyle = sky;
    paper.fillRect(0, 0, w, h);

    // The vermilion sun, fine horizontal ink lines and pale registration gaps
    // give the print a limited palette and a deliberately uneven impression.
    paper.fillStyle = '#ad523c';
    paper.beginPath();
    paper.arc(705, 217, 78, 0, Math.PI * 2);
    paper.fill();
    paper.save();
    paper.clip();
    for (let i = 0; i < 75; i++) {
      const y = 140 + i * 2.15;
      line(i % 3 === 0 ? '#d27a5555' : '#692e2c14', .5 + rnd(i, 72), [[610+rnd(i,81)*72,y],[805,y+rnd(i,94)]]);
    }
    paper.restore();
    for (let i = 0; i < 33; i++) {
      const y = 71 + rnd(i, 23) * 333;
      const x = rnd(i, 5) * w;
      line('#f4e9cb59', .6+rnd(i, 31), [[x,y],[x+50+rnd(i, 9)*254,y]]);
    }

    const far = [[-15,466],[98,390],[142,407],[252,321],[335,398],[411,366],[517,446],[612,372],[701,400],[841,328],[970,417],[1065,391]];
    shape('#8caaa4', [...far,[1065,620],[-15,620]]);
    const ridge = [[-14,526],[86,456],[148,473],[222,409],[303,422],[357,357],[404,341],[474,230],[538,323],[579,347],[647,438],[729,477],[835,414],[930,452],[1067,358]];
    shape('#597f81', [...ridge,[1067,710],[-14,690]]);
    shape('#dfdfc9', [[222,409],[303,422],[357,357],[404,341],[474,230],[538,323],[579,347],[647,438],[539,385],[502,347],[515,397],[465,341],[388,409],[412,364],[354,410],[275,441]]);
    shape('#abc0b6', [[474,230],[483,288],[460,306],[465,341],[388,409],[412,364],[404,341]]);
    shape('#3f656d', [[465,341],[515,397],[539,385],[647,438],[729,477],[701,541],[575,515]]);
    shape('#b4c5bb', [[-40,553],[104,489],[219,483],[332,511],[465,472],[577,517],[729,505],[833,465],[1064,446],[1064,738],[-40,738]]);
    shape('#e8e0c6', [[-40,608],[145,611],[357,544],[503,600],[721,546],[875,538],[1068,456],[1068,872],[-40,872]]);
    shape('#638691', [[-20,650],[116,608],[224,607],[366,543],[470,587],[325,682],[249,772],[107,872],[-20,872]]);
    shape('#a6bdb6', [[594,579],[765,551],[853,532],[1055,487],[1055,543],[871,582],[824,635],[708,632],[671,673],[518,660]]);
    shape('#8ea9a5', [[533,729],[630,702],[738,705],[860,642],[1060,606],[1060,665],[923,704],[902,768],[763,793],[644,855],[318,855]]);
    shape('#c2cec0', [[305,761],[442,685],[528,668],[642,684],[559,704],[510,738],[421,763],[380,819],[259,853],[152,853]]);
    for (let i = 0; i < 160; i++) {
      const x = rnd(i, 99)*w, y = 524+rnd(i, 17)*h*.43;
      line(i % 2 ? '#2f53681f' : '#faf0d6ae', .6+rnd(i, 75)*1.5, [[x,y],[x+7+rnd(i, 71)*45,y-1-rnd(i, 63)*8]]);
    }

    function pine(x, y, size, i) {
      const drift = size * (rnd(i, 9) - .48) * .3;
      line('#324c50', Math.max(.7, size*.044), [[x,y],[x+drift,y-size]]);
      for (let step = 0; step < 5; step++) {
        const top = y - size + step * size * .129;
        const reach = size * (.095 + step*.039);
        const center = x+drift*(1-step*.13);
        const base = top+size*.40;
        shape(step % 2 ? '#294b52' : '#36595b', [[center,top],[center-reach*.49,base-size*.12],
          [center-reach,base],[center-reach*.2,base-size*.045],[center+reach,base+size*.018],
          [center+reach*.59,base-size*.115]]);
        line('#b9cbb2', Math.max(.4,size*.013), [[center,top+size*.05],[center-reach*.42,base-size*.105],[center-reach*.77,base-size*.04]]);
      }
    }
    for (let i=0;i<35;i++) {
      const x = i*31 + rnd(i,33)*33;
      const y = 492 + Math.sin(x*.009)*25 + rnd(i,2)*30;
      pine(x,y,17+rnd(i,60)*38,i);
    }
    for (let i=0;i<33;i++) {
      const side = i%2 === 0;
      const y=576+i*8.6+rnd(i,11)*19;
      const x=side ? rnd(i,62)*(417-(y-576)*.67)-24 : 770+rnd(i,62)*300+(y-576)*.25;
      pine(x,y,34+(y-550)*.46+rnd(i,22)*38,i+70);
    }

    // Two ski lines make the artwork belong to Lente.
    for (const offset of [-9, 9]) {
      paper.strokeStyle = '#375a6c93';
      paper.lineWidth = 2.5;
      paper.beginPath();
      paper.moveTo(425+offset, 851);
      paper.bezierCurveTo(613+offset, 804, 667+offset, 768, 577+offset, 718);
      paper.bezierCurveTo(467+offset, 658, 542+offset, 619, 625+offset, 607);
      paper.stroke();
    }
    function skier(x,y,ink) {
      line('#314d57', 2.3, [[x-10,y+12],[x+9,y+8],[x+15,y+5]]);
      line('#314d57', 2.3, [[x-7,y+16],[x+11,y+12],[x+17,y+9]]);
      line('#213941', 4, [[x-3,y],[x+2,y+6],[x,y+11]]);
      line(ink, 7, [[x-3,y],[x+3,y-11]]);
      paper.fillStyle='#e9dbb9';
      paper.beginPath();
      paper.arc(x+5,y-16,4.5,0,Math.PI*2);
      paper.fill();
      line('#354a4c',1.3,[[x+7,y-6],[x-9,y+7]]);
    }
    skier(637,605,'#9f493c');
    skier(619,636,'#304e65');
    for (let i = 0; i < 26000; i++) {
      const x = rnd(i, 100) * w, y = rnd(i, 101) * h;
      paper.fillStyle = i % 5 ? '#443c3528' : '#fff0cb68';
      paper.fillRect(x, y, .55 + rnd(i, 102)*1.9, .38 + rnd(i, 103));
    }
  }

