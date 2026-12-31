const root=document.getElementById('study');
root.innerHTML='<button id="x">Back to space</button><nav></nav><main></main>';
const nav=root.querySelector('nav'),main=root.querySelector('main');
let frame=0,c,g,s,out;
const TAU=Math.PI*2,MON='January February March April May June July August September October November December'.split(' ');
const dot=(x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();};
const line=(a,b,x,y,f='#47598f')=>{g.strokeStyle=f;g.beginPath();g.moveTo(a,b);g.lineTo(x,y);g.stroke();};
const text=(t,x,y)=>{g.fillStyle='#cdd8f5';g.font='13px Segoe UI';g.fillText(t,x,y);};
function stage(note,min,max,val,step,draw,h=380,loop=false){
 main.innerHTML=`<p>${note}</p><input type="range" min="${min}" max="${max}" value="${val}" step="${step}" aria-label="Adjust"><p></p><canvas width="640" height="${h}"></canvas>`;
 s=main.querySelector('input');out=main.querySelectorAll('p')[1];c=main.querySelector('canvas');g=c.getContext('2d');
 const run=t=>{g.clearRect(0,0,c.width,c.height);draw(+s.value,t||0);if(loop)frame=requestAnimationFrame(run);};
 s.oninput=()=>loop||run();run();}

function models(){main.innerHTML='<h2>From ancient models to modern astronomy</h2><ul>'+[
['About 350 BCE, Aristotle','Earth at the centre, with heavenly bodies on spheres.'],
['About 150 CE, Ptolemy','Earth-centred model using epicycles to explain backward motion of planets.'],
['499 CE, Aryabhata','Proposed that Earth rotates daily on its axis and explained eclipses by shadows.'],
['About 1500, Nilakantha Somayaji (Kerala school)','Five planets circle the Sun, which circles Earth.'],
['1543, Copernicus','Sun-centred model.'],
['1609–1619, Kepler','Three laws: elliptical orbits, equal areas in equal times, and period squared proportional to distance cubed.'],
['1610, Galileo','Saw Jupiter’s moons and the phases of Venus through a telescope.'],
['1687, Newton','Universal gravitation explained why Kepler’s laws work.'],
['1920s, Hubble and others','Other galaxies exist and the universe is expanding.'],
['Today','Big Bang cosmology, with evidence for dark matter and dark energy.']].map(([a,b])=>`<li><b>${a}.</b> ${b}</li>`).join('')+'</ul>';}

function moon(){stage('Drag to move through one lunar month. Left: view from above the North Pole. Right: the Moon as seen from the northern hemisphere.',0,29.5,4,.1,age=>{
 const q=age/29.53*TAU,x=170,y=190,mx=x-110*Math.cos(q),my=y+110*Math.sin(q);
 text('Sunlight →',10,30);g.strokeStyle='#33457a';g.beginPath();g.arc(x,y,110,0,TAU);g.stroke();dot(x,y,26,'#2d6fd0');
 dot(mx,my,14,'#333');g.fillStyle='#ddd';g.beginPath();g.arc(mx,my,14,Math.PI/2,-Math.PI/2);g.fill();
 g.save();g.translate(480,190);if(q>Math.PI)g.scale(-1,1);dot(0,0,100,'#222a3d');g.fillStyle='#e8e4d8';g.beginPath();g.arc(0,0,100,-Math.PI/2,Math.PI/2);g.ellipse(0,0,Math.abs(100*Math.cos(q)),100,0,Math.PI/2,-Math.PI/2,Math.cos(q)>0);g.fill();g.restore();
 const names=['New moon','Waxing crescent','First quarter','Waxing gibbous','Full moon','Waning gibbous','Last quarter','Waning crescent'];
 out.textContent=`${names[Math.round(age/29.53*8)%8]}: day ${age.toFixed(1)}, ${Math.round((1-Math.cos(q))*50)}% lit`;});}

function seasons(){stage('Seasons come from Earth’s 23.4° axial tilt, not its distance from the Sun. Drag through the year.',1,365,172,1,day=>{
 const dec=23.44*Math.sin(TAU*(day-80)/365),r=Math.PI/180,x=360,y=190,R=130;
 for(let i=80;i<=300;i+=44)line(10,i,200,i,'#c99a2e');text('Sunlight',10,60);
 dot(x,y,R,'#2d6fd0');g.fillStyle='#000a';g.beginPath();g.arc(x,y,R,-Math.PI/2,Math.PI/2);g.fill();
 g.save();g.translate(x,y);g.rotate(-dec*r);line(0,-R-30,0,R+30,'#fff');line(-R,0,R,0,'#fff');
 const ky=-R*Math.sin(11*r),kx=R*Math.cos(11*r);line(-kx,ky,kx,ky,'#6f6');text('North Pole',6,-R-20);text('Kerala, 11° N',-kx,ky-5);g.restore();
 const len=2*Math.acos(-Math.tan(11*r)*Math.tan(dec*r))/r/15;
 const d=new Date(2027,0,day);
 out.textContent=`${d.getDate()} ${MON[d.getMonth()]}: Sun overhead at latitude ${dec.toFixed(1)}°. At 11° N the day is about ${len.toFixed(1)} hours and the noon Sun is ${(90-Math.abs(11-dec)).toFixed(0)}° high.`;});}

function eclipse(){stage('A solar eclipse happens at new moon when the Moon passes in front of the Sun. Drag the Moon across. Never look at the Sun without certified eclipse glasses.',-150,150,-100,1,o=>{
 dot(320,110,70,'#ffcf4a');dot(320+o,110,71,'#0d1224');text('View from Earth',20,30);
 line(60,250,580,300,'#c99a2e');line(60,350,580,300,'#c99a2e');dot(60,300,50,'#ffcf4a');dot(400,300,14,'#999');dot(580,300,30,'#2d6fd0');
 text('Sun',45,372);text('Moon',385,335);text('Earth',562,352);text('Shadow geometry, not to scale',20,230);
 out.textContent=Math.abs(o)<3?'Total eclipse: you are in the umbra':Math.abs(o)<140?'Partial eclipse: you are in the penumbra':'No eclipse';});}

const dust=Array.from({length:900},()=>[Math.random(),Math.random()*TAU,Math.random()-.5]);
function formation(){stage('The nebular hypothesis, about 4.6 billion years ago. Drag through the four stages.',0,3,0,1,(k,t)=>{
 dust.forEach(([r,a,z],i)=>{let d=30+r*[250,270,270,270][k],flat=[1,.2,.15,.1][k];if(k>=2)d=50+(i%8)*32+(k==2?z*14:0);
  const q=a+t*.0004*(k?120/d:.2),size=k<2?1.5:k==2?2:0;dot(320+d*Math.cos(q),190+d*Math.sin(q)*.4+z*d*flat*1.6,size,'#b9a58a');});
 if(k==3)for(let i=0;i<8;i++){const d=50+i*32,q=i*2+t*.04/d;dot(320+d*Math.cos(q),190+d*Math.sin(q)*.4,[3,5,5,4,12,10,7,7][i],['#aaa','#e8c58a','#4a8fe0','#c1542d','#d9b38c','#e6d3a0','#9fd8dd','#4a6fd8'][i]);}
 if(k)dot(320,190,[0,14,20,24][k],'#ffcf4a');
 out.textContent=['1. A cold cloud of gas and dust begins to collapse under gravity.','2. It spins faster and flattens into a disk, with the young Sun at the centre.','3. Dust sticks together into planetesimals.','4. Planets clear their orbits: rocky inside, gas and ice giants outside.'][k];},380,true);}

// constellation: stars as [RA hours, Dec degrees], joined in order
const CON={Orion:[[5.92,7.4],[5.42,6.3],[5.53,-.3],[5.24,-8.2],[5.8,-9.7],[5.68,-1.9],[5.92,7.4]],
'Ursa Major':[[11.06,61.8],[11.03,56.4],[11.9,53.7],[12.26,57],[12.9,56],[13.4,54.9],[13.79,49.3]],
Cassiopeia:[[.15,59.1],[.68,56.5],[.95,60.7],[1.43,60.2],[1.91,63.7]],
Leo:[[10.14,12],[10.33,19.8],[11.24,20.5],[11.82,14.6],[11.24,15.4],[10.14,12]],
Scorpius:[[16.09,-19.8],[16.49,-26.4],[16.84,-34.3],[17.2,-43.2],[17.62,-43],[17.56,-37.1]],
Cygnus:[[20.69,45.3],[20.37,40.3],[19.51,28]],Crux:[[12.52,-57.1],[12.44,-63.1]],
Gemini:[[7.58,31.9],[7.76,28],[6.63,16.4]],Taurus:[[5.44,28.6],[4.6,16.5],[5.63,21.1]],
'Canis Major':[[6.75,-16.7],[7.14,-26.4],[6.98,-29]],Pegasus:[[23.08,15.2],[23.06,28.1],[.14,29.1],[.22,15.2],[23.08,15.2]],
Sagittarius:[[18.4,-34.4],[18.35,-29.8],[18.92,-26.3],[19.04,-29.9],[18.4,-34.4]]};
function sky(){stage('The sky from Kerala (11° N) on the 15th of each month, about 9 pm IST. Hold the chart overhead with North pointing north.',1,12,1,1,m=>{
 const lst=(m-3)*2-.4+8.5,f=11*Math.PI/180,x=320,y=300,R=270;dot(x,y,R,'#0c1737');
 text('N',x-4,20);text('S',x-4,592);text('E',28,y);text('W',600,y);
 for(const [name,stars] of Object.entries(CON)){let prev,shown;
  for(const [ra,d] of stars){const H=(lst-ra)*Math.PI/12,D=d*Math.PI/180,alt=Math.asin(Math.sin(D)*Math.sin(f)+Math.cos(D)*Math.cos(f)*Math.cos(H));
   const E=-Math.cos(D)*Math.sin(H),N=Math.sin(D)*Math.cos(f)-Math.cos(D)*Math.sin(f)*Math.cos(H),h=Math.hypot(E,N),r=(1-alt*2/Math.PI)*R;
   const p=alt>0?[x-r*E/h,y-r*N/h]:null;if(p){dot(...p,3,'#fff');if(prev)line(...prev,...p,'#6b83c9');if(!shown){text(name,p[0]+6,p[1]-6);shown=true;}}prev=p;}}
 out.textContent=MON[m-1];},600);}

const QUIZ=[ // first option is correct
['Who proposed the Sun-centred model in 1543?','Copernicus','Ptolemy','Aristotle'],['Kepler found that planetary orbits are','ellipses','perfect circles','parabolas'],
['A solar eclipse can happen only at','new moon','full moon','first quarter'],['One cycle of Moon phases takes about','29.5 days','7 days','365 days'],
['Seasons are mainly caused by','the tilt of Earth’s axis','distance from the Sun','the Moon’s gravity'],['The solar system formed from','a collapsing cloud of gas and dust','a split galaxy','a single giant planet'],
['Orion is best seen in the evening around','January','July','September'],['The Milky Way is a','barred spiral galaxy','nebula','star cluster']];
function quiz(){main.innerHTML='<h2>Revision quiz</h2><p id="score"></p>';let score=0,done=0;
 for(const [q,...o] of QUIZ){const box=document.createElement('div');box.innerHTML=`<p>${q}</p>`;
  for(const a of [...o].sort(()=>Math.random()-.5)){const b=document.createElement('button');b.textContent=a;b.onclick=()=>{
   box.querySelectorAll('button').forEach(k=>k.disabled=true);done++;const ok=a===o[0];score+=ok;
   b.textContent=a+(ok?' ✓ correct':' ✗ answer: '+o[0]);main.querySelector('#score').textContent=`Score ${score} of ${done}`;};box.append(b);}
  main.append(box);}}

const TABS={'Models':models,'Moon phases':moon,'Seasons':seasons,'Solar eclipse':eclipse,'Formation':formation,'Sky map':sky,'Quiz':quiz};
function show(name){cancelAnimationFrame(frame);[...nav.children].forEach(b=>b.classList.toggle('on',b.textContent===name));TABS[name]();}
for(const name in TABS){const b=document.createElement('button');b.textContent=name;b.onclick=()=>show(name);nav.append(b);}
document.getElementById('open').onclick=()=>{root.hidden=false;show('Models');};
document.getElementById('x').onclick=()=>{cancelAnimationFrame(frame);root.hidden=true;};
