// Three-step, replayable worked examples. No live game data is changed.
(() => {
 const ink='#18201e',warm='#bb3e13',teal='#006957',linen='#ece9dd',accent='#ff6536';
 const n=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
 const g=(markup,lag=0)=>`<g class="mark" style="--lag:${lag}ms">${markup}</g>`;
 const txt=(x,y,text,size=20,color=ink)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="middle">${text}</text>`;
 const box=(x,y,w,h,color=linen,r=6)=>`<rect x="${x}" y="${y}" rx="${r}" width="${w}" height="${h}" fill="${color}"/>`;
 const dot=(x,y,r,color)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
 const line=(x,y,a,b,color=warm,w=3)=>`<path class="draw" pathLength="1" d="M${x} ${y}L${a} ${b}" stroke="${color}" stroke-width="${w}" fill="none"/>`;
 const math=(s)=>g(txt(260,193,s,21,teal),360);
 const examples=[
 [ ['Sort 3524 from largest to smallest and then reverse that order. Subtract.','Keep the zero in 0378. Repeat with the new four-digit result.','One more subtraction leaves the number unchanged. That makes 6174 a fixed point.'],
   s=>n(s+1,i=>g(box(35,12+i*48,450,40,i===s?ink:linen)+txt(260,40+i*48,['5432 − 2345 = 3087','8730 − 0378 = 8352','8532 − 2358 = 6174'][i],25,i===s?'#d6fa8c':ink),i*110))+(s===2?math('7641 − 1467 = 6174'):math('Sort  →  subtract  →  repeat'))],
 [ ['In this fictional model, 60 minutes on the planet correspond to seven years on Earth.','Halving the planet time also halves the Earth time. Thirty minutes become 3.5 years.','A friend who started at age 19 is now 22.5. The traveller has aged just 30 minutes.'],
   s=>n(2,i=>{
     let x=139+242*i,c=i?warm:teal,angle=(s?1:2)*Math.PI*(i?7:1)-Math.PI/2;
     return txt(x,25,i?'EARTH':'PLANET',16,c)+dot(x,95,59,c)+dot(x,95,54,'#fffaf0')+
     n(12,j=>dot(x+46*Math.cos(j*Math.PI/6),95+46*Math.sin(j*Math.PI/6),2,c))+
     line(x,95,x+24*Math.cos(angle),95+24*Math.sin(angle),c,5)+dot(x,95,5,c)+txt(x,134,i?(s?'3.5 yr':'7 yr'):(s?'30 min':'60 min'),16,c)
   })+math(['60 min   ↔   7 years','½ × 7 = 3.5 years','19 + 3.5 = 22.5 years'][s])],
 [ ['Start with piles of 3, 5 and 7 stones. Each group of three digits shows a pile in binary.','Remove three from C. The XOR is 010, so the second binary column has an odd count.','Take two from A. Each column now contains an even number of ones. The XOR is zero.'],
   s=>{let a=[[3,5,7],[3,5,4],[1,5,4]][s];return a.map((v,j)=>g(txt(48,46+48*j,'ABC'[j])+n(v,i=>dot(85+31*i,39+48*j,12,j===1?warm:teal))+txt(321,46+48*j,v)+n(3,i=>box(365+38*i,20+48*j,33,36,i===1&&s===1?'#ffd5b9':linen)+txt(382+38*i,46+48*j,(v>>(2-i))&1,22)),j*90)).join('')+math('XOR = '+a.reduce((x,y)=>x^y,0).toString(2).padStart(3,'0'))}],
 [ ['Rearranging a number keeps its digit sum. Both numbers have the same remainder when divided by nine.','After subtracting, the result is a multiple of nine. Add the visible digits in 35?1.','The missing digit must complete another multiple of nine. Since zero is excluded, the answer is nine.'],
   s=>txt(260,42,'9630 − 6039 = 3591',26)+n(4,i=>g(box(91+86*i,61,77,83,i===2?'#8d2335':linen)+txt(130+86*i,118,(s===1?'35?1':'3591')[i],42,i===2?'#fff7e1':ink),i*90))+math(['9 + 6 + 3 + 0 = 18','3 + 5 + 1 = 9','9 + 9 = 18'][s])],
 [ ['The border was chosen so every row and column contained an even number of dark squares.','One flip changes the parity of exactly one row. Follow the orange horizontal line.','The odd column crosses the odd row at the changed square.'],
   (s,grid)=>{
    const cells=grid.state.slice(),{row,col}=grid;
    if(!s)cells[row*6+col]^=1;
    return n(36,i=>{const r=Math.floor(i/6),c=i%6;return box(32+c*30,16+r*30,26,26,cells[i]?ink:r===5||c===5?'#eed5a1':'#e1ded1',4)})+
    (s?line(20,29+30*row,222,29+30*row,accent,5):'')+(s===2?line(45+30*col,8,45+30*col,201,accent,5)+dot(45+30*col,29+30*row,7,'#fff8e4'):'')+
    g(txt(361,80,s?'Odd row '+(row+1):'Even rows',23,warm)+txt(361,118,s===2?'Odd column '+(col+1):s?'Find the column':'Even columns',21,teal),180)
   }],
 [ ['Five cards and four suits guarantee at least one repeated suit. Three hearts appear here. Pick 4♥ and 6♥.','Use 4♥ as the first clue. Counting forward two ranks leads to 6♥. One direction around a 13-rank circle always takes at most six steps.','The three remaining cards have six orders. Small, large, middle is order 2, so advance two from the first clue.'],
   s=>txt(260,32,'FIVE CARDS   /   FOUR SUITS',17)+n(5,i=>{
     const v=['4♥','3♥','Q♣','J♦','6♥'][i];
     return g(box(37+91*i,52,80,85,i===0||i===4?'#ffe0c8':linen)+txt(77+91*i,104,v,26,i===2?ink:warm)+txt(77+91*i,157,s===2?['Start','S','L','M','Hidden'][i]:'',14),i*99)
   })+math(['Choose 4♥ and 6♥','4 → 5 → 6','S L M   →   +2   →   6♥'][s])],
 [ ['Look at the last four presses: F J F J. The Oracle checks every earlier time that four-press window appeared.','In these five examples, F followed FJFJ three times. Predict F before seeing the next press.','Hits divided by total presses give the accuracy. A score of 49 hits wins for you. At 50 hits the Oracle wins.'],
   s=>s<2?n(5,i=>g(box(36+92*i,27,82,53,linen)+txt(77+92*i,60,'FJFJ',19)+txt(77+92*i,123,s?'FJFFJ'[i]:'?',30,s&&'FJFFJ'[i]==='F'?teal:warm),i*100))+math(s?'3 × F    vs    2 × J':'What came after FJFJ?'):
   txt(260,39,'ORACLE ACCURACY',17)+box(52,77,416,23,linen)+box(52,77,416*.49,23,teal)+line(260,57,260,123,warm,4)+txt(260,145,'50% cutoff',17,warm)+math('49 / 100 = 49%')],
 [ ['The selected column goes between the other two. Your card must be in one of seven positions from 8 through 14.','Redeal in rows. The seven possibilities fit in just three rows. Collect the named column in the middle again.','After the third collection only position 11 remains. Counting positions starts at one.'],
   s=>{const lo=[8,10,11][s],hi=[14,12,11][s];return n(21,i=>{let active=i+1>=lo&&i+1<=hi,x=50+(i%7)*61,y=14+Math.floor(i/7)*48;return g(box(x,y,54,40,active?teal:linen)+txt(x+27,y+27,i+1,19,active?'white':ink),i*17)})+math(['7 possible positions','3 possible positions','Position 11'][s])}],
 [ ['Each move halves the distance to one randomly chosen corner.','The three possible choices map the triangle into three copies at half size. The middle stays empty.','Repeating the same rule leaves smaller gaps inside each copy. Random steps build the Sierpiński triangle.'],
   s=>{let x=260,y=105,seed=711;const pts=[[260,10],[152,196],[368,196]];return pts.map(([a,b],j)=>line(a,b,...pts[(j+1)%3],'#999687',1.8)).join('')+(s===0?dot(260,105,6,ink)+line(260,105,314,150)+dot(314,150,6,warm)+txt(394,144,'½ jump',17):n(s===1?63:840,i=>{seed=seed*16807%2147483647;let k=seed%3;x=(x+pts[k][0])/2;y=(y+pts[k][1])/2;return g(dot(x,y,s===1?2.7:1.75,[warm,teal,'#6352aa'][k]),i*(s===1?14:1.45))}))}]
 ];
 window.QEDProof=(holder,index,reduced)=>{
   const [labels,render]=examples[index],old=holder.innerHTML;
   const state=[...document.querySelectorAll('.matrix button')].map(b=>Number(b.getAttribute('aria-pressed')==='true'));
   let row=-1,col=-1;
   if(state.length===36)for(let i=0;i<6;i++){
     const odd=x=>x.reduce((s,v)=>s^v,0);
     if(odd(state.slice(i*6,i*6+6)))row=i;
     if(odd(state.filter((_,j)=>j%6===i)))col=i;
   }
   const sample=row<0||col<0;
   const grid=sample?{state:Array.from({length:36},(_,i)=>Number(i===20)),row:3,col:2}:{state,row,col};
   holder.innerHTML=`<section class="proof"><header>WORKED EXAMPLE<span></span></header><div class="proof-stage" aria-hidden="true"></div><p aria-live="polite"></p><div class="proof-controls"><button>Previous</button><button>Pause</button><button class="advance">Next</button></div><details><summary>Read the rule</summary><div>${old}</div></details></section>`;
   const [prev,play,next]=holder.querySelectorAll('.proof-controls button');
   let step=0,timer,auto=!reduced,opening=true;
   function controls(){
     prev.disabled=step===0;play.textContent=auto?'Pause':'Play';
     next.textContent=step===2?'Replay':'Next';
   }
   function show(){
     clearTimeout(timer);
     holder.querySelector('header span').textContent='0'+(step+1)+' / 03';
     holder.querySelector('.proof-stage').innerHTML='<svg viewBox="0 0 520 210">'+render(step,grid)+'</svg>';
     holder.querySelector('p').textContent=labels[step];
     // Never emit 'unlock' inside the proof dialog; suppress 'step' on initial open
     // so the single deliberate unlock cue from the bottom button stands alone.
     if(!opening)window.QEDSound?.play('step',.58,1+step*.08);
     opening=false;
     if(step===2)auto=false;
     controls();
     if(auto)timer=setTimeout(()=>{step++;show()},4500);
   }
   prev.onclick=()=>{auto=false;step=Math.max(0,step-1);show()};
   play.onclick=()=>{auto=!auto;if(!auto){clearTimeout(timer);controls()}else{if(step===2)step=0;show()}};
   next.onclick=()=>{auto=step===2&&!reduced;step=(step+1)%3;show()};
   show();return ()=>clearTimeout(timer);
 };
})();
