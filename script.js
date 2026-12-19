'use strict';

// Hand-drawn rally, for illustration only. Coordinates are on a 400 × 200 court.
const beats = [
  [[62,65],[159,139],[312,76],[314,149],0,2,138],
  [[67,87],[152,146],[311,78],[280,144],2,1,88],
  [[81,97],[147,145],[298,57],[242,132],1,3,73],
  [[90,68],[144,121],[310,64],[239,135],3,0,112],
  [[74,49],[128,122],[329,69],[260,144],0,3,120]
];
const project = ([x,y]) => [16 + .865*x + 1.06*y, 199 - .3525*x + .5*y];
let current = 0;
function renderBeat(index) {
  current = (index+beats.length)%beats.length;
  const beat = beats[current];
  const points = beat.slice(0,4).map(project);
  points.forEach(([x,y],i) => {
    const piece = document.getElementById('p'+i);
    piece.setAttribute('x',x);
    piece.setAttribute('y',y);
  });
  const [x,y] = points[beat[4]], [u,v] = points[beat[5]];
  const cx = (x+u)/2, top = (y+v)/2-21-beat[6];
  document.querySelector('#flight').setAttribute('d',
    'M'+x+' '+(y-21)+' Q'+cx+' '+(top-beat[6])+' '+u+' '+(v-21));
  document.querySelector('#shuttle').setAttribute('transform',
    'translate('+cx+' '+top+') rotate('+(Math.atan2(v-y,u-x)*180/Math.PI-90)+')');
  document.querySelector('#count').textContent =
    String(current+1).padStart(2,'0')+' / '+String(beats.length).padStart(2,'0');
}
renderBeat(current);
document.querySelector('#prev').addEventListener('click',()=>renderBeat(current-1));
document.querySelector('#next').addEventListener('click',()=>renderBeat(current+1));
document.querySelector('.controls').hidden=false;

// An illustrative waveform. No microphone or audio capture.
const bars = [5,9,14,18,10,4,6,16,9,14,21,13,5,8,20,25,17,11,6,4,9,15,5,9,19,17,27,18,15,6,3,7,13,16,25,20,12,5,3,13,7,17,19,10,12,5,4,17,22,14,19,26,15,9,4,7,11,18,22,11,6,5,3,4,9,11,7,4,2,4];
const wave = bars.map((h,i)=>'M'+(i*5+2)+' '+(32-h)+'v'+2*h);
document.querySelector('#sound').setAttribute('d',wave.slice(0,39).join(' '));
document.querySelector('#silent').setAttribute('d',wave.slice(39).join(' '));
document.querySelector('#year').textContent = new Date().getFullYear();

// Keep the MP4 links usable without JavaScript or native dialog support.
const player = document.querySelector('#player');
if (player?.showModal) {
  const video = player.querySelector('video');
  const failure = player.querySelector('p');
  document.querySelectorAll('.watch').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      player.querySelector('#video-title').textContent = link.getAttribute('aria-label');
      failure.querySelector('a').href = link.href;
      video.src = link.href;
      player.showModal();
      // The native controls remain available if playback requires another tap.
      video.play().catch(() => {});
    });
  });
  video.addEventListener('error', () => { failure.hidden = false; });
  player.addEventListener('click', event => {
    if (event.target === player) player.close();
  });
  player.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
    failure.hidden = true;
  });
}

const copy = document.querySelector('.copy');
copy.hidden = false;
copy.addEventListener('click',async()=>{
  const link = document.querySelector('#contact a');
  const status = document.getElementById('copy-status');
  try {
    await navigator.clipboard.writeText(link.href.slice(7));
    status.textContent='已复制';
  } catch {
    const range=document.createRange();
    range.selectNodeContents(link);
    const selection=window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent='邮箱已选中，请手动复制';
  }
});
