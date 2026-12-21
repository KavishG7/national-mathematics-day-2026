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
 [ ['Five cards and four suits guarantee at least one repeated suit. Three hearts appear here. Pick 4♥ and 6♥.','Use 4♥ as the first clue. Counting forward two ranks leads to 6♥. One direction around a 13-rank circle always takes at most six steps.','The three remaining cards have six orders. Low, high, middle is order 2, so advance two from the first clue.'],
   s=>txt(260,32,'FIVE CARDS   /   FOUR SUITS',17)+n(5,i=>{
     const v=['4♥','3♥','Q♣','J♦','6♥'][i];
     return g(box(37+91*i,52,80,85,i===0||i===4?'#ffe0c8':linen)+txt(77+91*i,104,v,26,i===2?ink:warm)+txt(77+91*i,157,s===2?['Start','L','H','M','Hidden'][i]:'',14),i*99)
   })+math(['Choose 4♥ and 6♥','4 → 5 → 6','L H M   →   +2   →   6♥'][s])],
 [ ['Look at the last four presses: F J F J. The Oracle checks every earlier time that four-press window appeared.','In these five examples, F followed FJFJ three times. Predict F before seeing the next press.','Hits divided by total presses give the accuracy. In a 100-press round you win at 49 hits. At 50 the Oracle wins.'],
   s=>s<2?n(5,i=>g(box(36+92*i,27,82,53,linen)+txt(77+92*i,60,'FJFJ',19)+txt(77+92*i,123,s?'FJFFJ'[i]:'?',30,s&&'FJFFJ'[i]==='F'?teal:warm),i*100))+math(s?'3 × F    vs    2 × J':'What came after FJFJ?'):
   txt(260,39,'ORACLE ACCURACY',17)+box(52,77,416,23,linen)+box(52,77,416*.49,23,teal)+line(260,57,260,123,warm,4)+txt(260,145,'50% cutoff',17,warm)+math('49 / 100 = 49%')],
 [ ['The selected column goes between the other two. Your card must be in one of seven positions from 8 through 14.','Redeal in rows. The seven possibilities fit in just three rows. Collect the named column in the middle again.','After the third collection only position 11 remains. Counting positions starts at one.'],
   s=>{const lo=[8,10,11][s],hi=[14,12,11][s];return n(21,i=>{let active=i+1>=lo&&i+1<=hi,x=50+(i%7)*61,y=14+Math.floor(i/7)*48;return g(box(x,y,54,40,active?teal:linen)+txt(x+27,y+27,i+1,19,active?'white':ink),i*17)})+math(['7 possible positions','3 possible positions','Position 11'][s])}],
 [ ['Each move halves the distance to one randomly chosen corner.','The three possible choices map the triangle into three copies at half size. The limiting pattern has a gap in the middle.','Repeating the same rule leaves smaller gaps inside each copy. Random steps build the Sierpiński triangle.'],
   s=>{let x=260,y=105,seed=711;const pts=[[260,10],[152,196],[368,196]];return pts.map(([a,b],j)=>line(a,b,...pts[(j+1)%3],'#999687',1.8)).join('')+(s===0?dot(260,105,6,ink)+line(260,105,314,150)+dot(314,150,6,warm)+txt(394,144,'½ jump',17):n(s===1?63:840,i=>{seed=seed*16807%2147483647;let k=seed%3;x=(x+pts[k][0])/2;y=(y+pts[k][1])/2;return g(dot(x,y,s===1?2.7:1.75,[warm,teal,'#6352aa'][k]),i*(s===1?14:1.45))}))}]
 ];

 // A public explanation is independent of the private worked example.
 // Each tuple holds three captions, a frame renderer and maths for the reading panel.
 const paper='#fffaf0', lime='#d6fa8c';
 const tile=(x,y,w,h,value,active=false,size=29)=>box(x,y,w,h,active?ink:linen,9)+txt(x+w/2,y+h/2+size*.34,value,size,active?lime:ink);
 const label=(str)=>txt(260,28,str,17,teal);
 const cards=(values,accentIndex=-1)=>n(values.length,i=>{
   let w=Math.min(93,465/values.length),x=(520-values.length*w)/2;
   return g(tile(x+i*w+4,54,w-8,81,values[i],i===accentIndex),i*90);
 });
 const readings=(main,sub,top)=>label(top)+g(tile(31,50,458,91,main,true,Math.min(33,630/String(main).length)))+math(sub);
 const binary=x=>x.toString(2).padStart(3,'0');
 function piles(arr,highlight=-1){
   return n(3,j=>g(txt(40,44+49*j,'ABC'[j],22,j===highlight?warm:ink)+
     n(arr[j],i=>dot(77+30*i,37+49*j,11,j===highlight?warm:teal))+txt(310,45+49*j,arr[j],22)+
     n(3,i=>tile(350+43*i,18+49*j,37,37,binary(arr[j])[i],j===highlight,21)),j*90));
 }
 const lessons={
   2:[
     ['In binary, the places stand for 4, 2 and 1. Row A has 2 + 1 stones, so its digits are 011.',
      'Row B has five stones. Its 101 means one group of four, no group of two and one single.',
      'Row C uses all three places. The whole position is winning if you have a move that leaves your opponent no winning reply.'],
     s=>piles([3,5,7],s)+math(['3 = 0 × 4 + 1 × 2 + 1','5 = 1 × 4 + 0 × 2 + 1','7 = 4 + 2 + 1'][s]),
     '<p><strong>Reason backwards.</strong> With no stones, the player to move has lost. A position is winning if at least one move leaves the opponent a losing position. If every move leaves them a winning position, it is losing. Each turn removes stones, so this recursion must end.</p><p><strong>How many boards?</strong> The three independent row counts have 4, 6 and 8 possible values, including zero. That gives 4 × 6 × 8 = 192 labelled boards. Binary is a compact way to represent them.</p>'
   ],
   3:[
     ['Start with 5, 8, 2 and 1. Their total is 16.',
      'Swap the digits around. The value of the number changes, but the sum is still 16.',
      'Try any order. Each digit appears exactly once in the sum. A quantity that survives a transformation is called an invariant.'],
     s=>label(['ORIGINAL','REARRANGED','SAME TOTAL'][s])+cards(['5821','2158','8512'][s].split(''),s===0?0:s===1?2:1)+math(['5 + 8 + 2 + 1 = 16','2 + 1 + 5 + 8 = 16','8 + 5 + 1 + 2 = 16'][s]),
     '<p><strong>What survives a shuffle?</strong> Place value gives each digit a different weight. Moving 5 from thousands to tens changes its contribution from 5,000 to 50. In a digit sum, each digit always has weight 1. Addition is commutative, so any permutation preserves that sum.</p><p><strong>Test the limit.</strong> Matching totals do not prove that two numbers are rearrangements. Both 24 and 15 add to 6.</p>'
   ],
   4:[
     ['A 5 × 5 board has 25 independent light or dark choices. That already allows over 33 million patterns.',
      'Expanding the board gives 36 squares. Eleven of them are extra, so they can carry checks on the original information.',
      'Imagine sending a single bit three times. If one copy changes, two copies still agree. This is a simple example of redundancy.'],
     s=>s===2?label('A SEPARATE EXAMPLE')+cards(['1','0','1'],1)+math('2 matching copies → 1'):
       n(s?36:25,i=>{const length=s?6:5, r=Math.floor(i/length),c=i%length,extra=r===5||c===5;
         return g(box(39+c*27,24+r*27,23,23,extra?'#ffb079':(r*3+c*7)%5<2?ink:linen,4)+(extra?txt(50+c*27,41+r*27,'+',16):''),i*15)})+
       g(txt(366,92,s?'36 − 25':'5 × 5',31)+txt(366,130,s?'11 extra':'25 choices',23,teal),250),
     '<p><strong>Redundancy.</strong> The original board has 2²⁵ = 33,554,432 possible states. A larger board can store the data plus a consistency check. Only a subset of all possible large boards are valid messages.</p><p><strong>Detection versus correction.</strong> Two copies, 00 or 11, can flag an error if you receive 01. They cannot tell you which copy changed. With 000 and 111 the valid messages differ in three places. A single change leaves a unique closest message.</p>'
   ],
   5:[
     ['Imagine distributing five objects among four boxes. One box has to hold at least two. This is the pigeonhole principle.',
      'Now consider an ordering puzzle. Three distinct symbols give three choices for the first place, two for the second and one for the last.',
      'Those six orders can stand for six different messages. The symbols are identical across messages. The order carries information.'],
     s=>s===0?label('5 OBJECTS  /  4 BOXES')+n(4,i=>g(box(55+i*105,49,93,100,linen)+dot(101+i*105,119,16,teal),i*80))+g(dot(206,77,16,warm),420)+math('At least one pair'):
       s===1?label('CHOICES PER PLACE')+cards([3,2,1],0)+math('3! = 3 × 2 × 1 = 6'):
       label('SIX MESSAGES')+n(6,i=>g(tile(48+i%3*145,45+Math.floor(i/3)*57,133,49,['ABC','ACB','BAC','BCA','CAB','CBA'][i],i===4,22),i*90))+math('Same symbols, new meaning'),
     '<p><strong>Counting collisions.</strong> If every box held at most one object, four boxes could hold at most four. In general at least one box contains at least ⌈objects / boxes⌉ items.</p><p><strong>Counting messages.</strong> For n distinct items, there are n! orders. A single order of three objects can identify one of six alternatives. That is more than two binary decisions can distinguish, since 2² = 4.</p>'
   ],
   6:[
     ['Compare two short sequences. Both contain four Fs and four Js, but one switches keys more often.',
      'In this example, three of the four Fs in the first sequence have another F immediately after them. In the second sequence none do.',
      'Score a prediction by counting hits. You win if the Oracle gets strictly less than half right. Exactly half goes to the Oracle.'],
     s=>s===2?readings('49 / 100 = 49%','50 / 100 = 50%','HITS DIVIDED BY PRESSES'):
       n(2,j=>n(8,i=>{const a=['FFFFJJJJ','FJFJFJFJ'][j];
         return g(tile(44+i*55,21+j*73,47,58,a[i],s===1?a[i]==='F'&&a[i+1]==='F':a[i]==='F',24),i*55)}))+
       math(s?'F after F  ·  3/4 vs 0/4':'Same counts, different order'),
     '<p><strong>Frequency and context.</strong> Counting F and J alone ignores their order. A conditional frequency asks how often something happened among a smaller set of cases. In FFFFJJJJ, an F is followed by F three times out of four, or 75%. That describes a sample. It cannot guarantee the next press.</p><p><strong>Accuracy.</strong> Divide correct predictions by all scored presses. A score of 50/101 is below half, even though 50/100 is a tie. The game compares exact counts before rounding.</p>'
   ],
   7:[
     ['A question with three possible answers has three branches. One answer cannot distinguish 21 cards.',
      'Two answers can describe at most 3 × 3 = 9 different paths. There are still too few for 21 cards.',
      'Three answers can describe up to 27 paths. That gives enough capacity for 21 cards, provided the questions separate them.'],
     s=>label(['ONE ANSWER','TWO ANSWERS','THREE ANSWERS'][s])+n(3,i=>{
       let x=100+160*i;return line(260,45,x,82,'#9b9d8f',2)+g(dot(x,82,7,teal),80)+
       (s?n(3,j=>{let z=x+46*(j-1);return line(x,82,z,120,'#9b9d8f',2)+g(dot(z,120,6,teal),195)+
       (s===2?n(3,k=>line(z,120,z+13*(k-1),151,'#9b9d8f',1.4)+g(dot(z+13*(k-1),151,5,warm),350)):'')}):'')
     })+dot(260,45,6,ink)+math(['3 paths','3 × 3 = 9','3 × 3 × 3 = 27'][s]),
     '<p><strong>How much information?</strong> A choice among three options is a ternary digit. With k answers, there can be at most 3ᵏ distinct answer sequences. Since 9 &lt; 21 ≤ 27, a strategy that always distinguishes all cards needs at least three answers in the worst case.</p><p><strong>Why capacity alone is insufficient.</strong> Asking the same question three times with exactly the same layout gives only three paths if the player answers consistently.</p>'
   ]
 };
 // Inputs are snapshots from the numerical game engines. The lesson never plays a
 // second game, recomputes a prediction, draws a new card or advances an RNG.
 function personal(index,r){
   if(!r)return null;
   const fmt=v=>String(+v.toPrecision(7));
   if(index===0){
     const first=r.steps[0],d=first.desc.split('').map(Number),x=d[0]-d[3],y=d[1]-d[2];
     const path=[r.start,...r.steps.map(k=>k.result)];
     return [[
       'Starting with '+r.start+', your outer digit gap was '+x+' and your inner gap was '+y+'. They determine your first result.',
       'Your path took '+r.stepCount+(r.stepCount===1?' subtraction.':' subtractions.')+' Keep all four places, even if one is a leading zero.',
       'Sort 6174 again. The same subtraction takes you right back to 6174. This is a fixed point.'
     ],s=>s===0?readings(first.desc+' − '+first.asc+' = '+first.result,'999 × '+x+' + 90 × '+y,'YOUR FIRST SUBTRACTION'):
       s===1?label('YOUR PATH')+n(path.length,i=>g(tile(35+i%4*115,43+Math.floor(i/4)*60,103,51,path[i],i===path.length-1,25),i*100))+math(r.stepCount+' / 7 steps'):
       readings('7641 − 1467 = 6174','6174 → 6174','FIXED POINT'),
       'Your path: '+path.join(' → ')+'. The two gaps are '+x+' and '+y+'.'+(r.start==='6174'?' You started at the fixed point. The single subtraction confirms it.':'')];
   }
   if(index===1){
     const m=fmt(r.minutes),age=fmt(r.age),earth=fmt(r.earthYearsElapsed),friend=fmt(r.friendEarthAge);
     return [[
       'You spent '+m+' minutes on the planet. Divide minutes by 60 to get planet hours.',
       'At seven Earth years per planet hour, that is about '+earth+' years on Earth.',
       'You both began at age '+age+'. Your friend reaches about '+friend+' years while your own clock advances just '+m+' minutes.'
     ],s=>[
       readings(m+' ÷ 60',fmt(r.minutes/60)+' hours','PLANET TIME'),
       readings('('+m+' ÷ 60) × 7',earth+' years','EARTH TIME'),
       readings(age+' + '+earth,friend+' years','YOUR FRIEND’S AGE')
     ][s],'Your trip: '+m+' minutes. Your age in years after the trip is approximately '+fmt(r.visitorAge)+'. Your friend’s age is approximately '+friend+'. Values are rounded.'];
   }
   if(index===2){
     const a=r.alternative,row='ABC'[r.row],who='Your move '+r.turn;
     const final=a?a.nextPiles:r.x?r.after:r.before;
     const reply=r.reply?' The laptop took '+r.reply.take+' from '+'ABC'[r.reply.row]+' and left '+r.reply.nextPiles.join(', ')+'.':'';
     return [[
       who+' began at '+r.before.join(', ')+'. The binary columns give XOR '+binary(r.x)+'. '+(r.x?'A winning move existed.':'Perfect opposition could already force a win.'),
       'You took '+r.take+' from '+row+' and left '+r.after.join(', ')+'. '+(r.y?'The laptop could restore zero.':'You left zero. That is a winning move.')+reply,
       a?'Rewind to the same board. Taking '+a.take+' from '+'ABC'[a.row]+' instead leaves '+a.nextPiles.join(', ')+' with XOR 000.':
         r.x?'Your move already left zero. After each nonfinal reply, reduce one pile to restore zero again.':'There was no winning reply from this board. Every legal change to one pile breaks the zero XOR.'
     ],s=>piles([r.before,r.after,final][s],s===1?r.row:s===2&&a?a.row:-1)+math(['Before','Played',a?'Alternative':r.x?'Winning board':'Original board'][s]+' · XOR '+binary([r.x,r.y,0][s])),
       who+': '+r.before.join(' / ')+' → '+r.after.join(' / ')+'. '+(a?'One winning alternative was to take '+a.take+' from '+'ABC'[a.row]+'.':r.x?'You kept the winning position.':'There was no forced win for you on this turn.')];
   }
   if(index===3){
     const str=r.digits,su=r.digitSum,rem=r.remainderMod9,h=r.hiddenDigit;
     return [[
       'The digits you entered were '+str+'. Their sum is '+su+'. We only need the remaining digits, in any order.',
       su+' leaves a remainder of '+rem+' when divided by 9. The original difference was a multiple of 9.',
       (rem?'The next multiple of 9 is '+r.nextMultipleOf9+'.':'The sum is already divisible by 9. A hidden zero is forbidden.')+' Your hidden digit was '+h+'.'
     ],s=>[
       readings(str.length>9?str.length+' visible digits':str.split('').join(' + '),'Sum = '+su,'YOUR DIGITS'),
       readings(su+' ÷ 9','Remainder = '+rem,'CHECK THE REMAINDER'),
       readings('9 − '+rem+' = '+h,su+' + '+h+' = '+r.nextMultipleOf9,'MISSING DIGIT')
     ][s],'Your check: '+str.split('').join(' + ')+' = '+su+'. The nonzero digit is 9 − ('+su+' mod 9) = '+h+'.'];
   }
   if(index===4){
     const {state,row,col,guess}=r;
     const rowSum=state.slice(row*6,row*6+6).reduce((a,b)=>a+b,0);
     const colSum=state.filter((_,i)=>i%6===col).reduce((a,b)=>a+b,0);
     return [[
       'This was your expanded board before the flip. The extra squares made every row and column contain an even number of dark tiles.',
       'After the flip, row '+(row+1)+' contains '+rowSum+' dark '+(rowSum===1?'tile':'tiles')+'. It is the only row with an odd count.',
       'Column '+(col+1)+' has '+colSum+'. Only one square lies on both lines. '+(guess.row===row&&guess.col===col?'Your guess was right!':'You guessed row '+(guess.row+1)+', column '+(guess.col+1)+'.')
     ],s=>examples[4][1](s,r),'Your board: row '+(row+1)+' has '+rowSum+' dark, column '+(col+1)+' has '+colSum+' dark. The method also works on a border tile.'];
   }
   if(index===5){
     const first=r.shown[0],path=Array.from({length:r.offset+1},(_,i)=>r.ranks[(r.start+i)%13]);
     return [[
       'The first card, '+first+', shares a suit with the hidden '+r.hidden+'. The shorter forward direction on the rank circle takes '+r.offset+' steps.',
       'Sorted low to high, the other three are '+r.sorted.join(', ')+'. The order on the table was '+r.code+', the code for +'+r.offset+'.',
       'Count forward from '+first+', wrapping from King to Ace if needed. Keep the suit and you land on '+r.hidden+'.'
     ],s=>s===0?label('YOUR HAND')+cards([...r.shown,r.hidden],4)+math(first+' and '+r.hidden+' · same suit'):
       s===1?label('YOUR THREE CLUES')+cards(r.shown.slice(1))+math(r.code.split('').join('   ')+'   →   +'+r.offset):
       label('COUNT FORWARD')+cards(path,path.length-1)+math(first+'  +  '+r.offset+'   →   '+r.hidden),
       'Your deal: '+r.shown.join(' · ')+'. '+r.code+' means +'+r.offset+'. The rank path is '+path.join(' → ')+', ending on '+r.hidden+'.'];
   }
   if(index===6){
     const a=r.shot;
     return [[
       'Move '+a.n+' followed '+a.context+'. With two possible keys, a window of four has 2⁴ = 16 possible patterns.',
       'Before this move, F followed '+a.context+' '+a.F+' times and J followed it '+a.J+' times. '+(a.tie?'A tie meant a random guess.':'The more frequent key was the prediction.'),
       'The Oracle predicted '+a.prediction+'. You pressed '+a.key+'. It scored a '+(a.hit?'hit':'miss')+' before adding this observation to the counts.'
     ],s=>s===0?label('BEFORE MOVE '+a.n)+cards(a.context.split(''))+math('2 × 2 × 2 × 2 = 16'):
       s===1?readings('F × '+a.F+'     J × '+a.J,'Predicted '+a.prediction,a.tie?'TIED COUNTS':'PREVIOUS COUNTS'):
       readings(a.prediction+'  →  '+a.key,a.hit?'Hit':'Miss','GUESS  /  ACTUAL KEY'),
       'Your round: '+r.hits+' hits in '+r.total+' presses. '+(2*r.hits<r.total?'You finished below 50%.':'The Oracle reached at least 50%.')+' After move '+a.n+' the counts for '+a.context+' were F × '+(a.F+Number(a.key==='F'))+' and J × '+(a.J+Number(a.key==='J'))+'.'];
   }
   if(index===7){
     const ok=r.deals.every(d=>(d.before-1)%3+1===d.col);
     const ranges=['8–14','10–12','11'];
     return [r.deals.map((d,i)=>'Deal '+(i+1)+'. You chose column '+d.col+'. '+r.card+' moved from position '+d.before+' to '+d.after+'. '+(ok?'The possible positions narrow to '+ranges[i]+'.':'The choices do not all fit a single card. The guarantee requires consistent answers.')),
       s=>{
         const lo=[8,10,11][s],hi=[14,12,11][s],current=r.deals[s].after;
         return n(21,i=>{
           const actual=i+1===current,possible=ok && i+1>=lo && i+1<=hi;
           const x=50+(i%7)*61,y=14+Math.floor(i/7)*48;
           return g(box(x,y,54,40,actual?warm:possible?teal:linen)+txt(x+27,y+27,i+1,19,actual||possible?'white':ink),i*17);
         })+math(r.card+'  ·  Position '+current);
       },
       'Chosen columns: '+r.deals.map(d=>d.col).join(' → ')+'. '+r.card+' went through positions '+[r.deals[0].before,...r.deals.map(d=>d.after)].join(' → ')+'. '+(ok?'Orange follows your card inside the highlighted range.':'The orange square follows the card the game returned.')];
   }
   if(index===8){
     const pair=a=>'('+fmt(a.x)+', '+fmt(a.y)+')',name=['top','lower left','lower right'];
     const pos=p=>[160+p.x/3,10+p.y/3];
     return [r.jumps.map((j,i)=>'Jump '+(i+1)+' went toward the '+name[j.corner]+' corner. Halfway from '+pair(j.from)+' to '+pair(r.corners[j.corner])+' is '+pair(j.to)+'.'),
       s=>{const j=r.jumps[s];return n(3,i=>line(...pos(r.corners[i]),...pos(r.corners[(i+1)%3]),'#b1afa6',2))+
         line(...pos(j.from),...pos(r.corners[j.corner]),'#adad9e',2)+line(...pos(j.from),...pos(j.to),warm,4)+
         dot(...pos(j.from),6,ink)+g(dot(...pos(j.to),7,warm),200)+dot(...pos(r.corners[j.corner]),5,teal)+
         txt(76,76,'JUMP '+(s+1),18,teal)+txt(443,119,'½ step',17,warm)+math(r.dots.toLocaleString('en-US')+' plotted dots')},
       'Your canvas: '+r.dots.toLocaleString('en-US')+' dots. The first three targets were '+r.jumps.map(j=>name[j.corner]).join(' → ')+'. Only these three jumps are kept for the replay.'];
   }
 }
 // The short maths line is visible even when the two reading panels are closed.
 // The six public lessons have their own applications so the method stays sealed.
 const publicTopics={
   2:['3 = 011₂  ·  5 = 101₂  ·  7 = 111₂','Planning a route',
     'Two delivery routes can reach the same junction with the same stops left. A planner can save the best remaining route and reuse it. A game solver can do the same for a board reached by different sequences of moves. This is <strong>dynamic programming</strong>.'],
   3:['Digit sums stay constant','Checking a shipment',
     'A warehouse repacks 5, 8, 2 and 1 items into boxes in a new order. The total should still be <strong>16</strong>. A different total flags an error. A matching total cannot tell you whether someone swapped two labels.'],
   4:['36 − 25 = 11 extra squares','Sending data over a noisy link',
     'A radio link can send extra information to help recover a message. Imagine sending a switch setting three times. If you receive <strong>on, off, on</strong> and at most one copy changed, you can recover “on”. The game uses a different check.'],
   5:['3! = 3 × 2 × 1 = 6','Sending messages with light',
     'Imagine a signal lamp that flashes red, green and blue once each. Six possible orders can communicate <strong>six different instructions</strong>. A sender and receiver need to agree on what each sequence means.'],
   6:['Accuracy = hits ÷ presses','Predicting the next word',
     'After “see you”, a keyboard might suggest “soon” or “tomorrow”. How often each word followed that phrase gives the keyboard a clue. A pattern can help a prediction without guaranteeing what comes next.'],
   7:['3³ = 27 possible paths','Finding a fault',
     'Suppose a help desk asks whether a printer light is red, green or off. Each answer can lead to a different follow-up question. A good <strong>decision tree</strong> keeps narrowing the remaining causes at each step.']
 };
 const fullTopics=[
   ['7641 − 1467 = 6174','Iterative calculations',
    'A calculator can estimate √2 by repeatedly replacing a positive estimate x with <code>(x + 2/x) / 2</code>. Starting at 1 gives 1.5, then about 1.4167, then 1.4142. The estimate approaches a fixed point. Kaprekar’s routine is a finite system that reaches its fixed point exactly.'],
   ['60 minutes ↔ 7 Earth years','GPS satellite clocks',
    'GPS converts signal travel time into distance. Satellite clocks experience different motion and gravity from clocks on Earth. The combined effect is about <strong>38 microseconds per day</strong> before correction. Even tiny clock errors matter for navigation.'],
   ['A winning move leaves XOR zero','Recovering missing data',
    'A disk array can store two data blocks and their XOR. If A is missing and the check is P = A XOR B, then <code>P XOR B = A</code>. Each repeated bit cancels, just like the matching bits in Nim. Nim is also a model for other impartial games in the Sprague–Grundy theorem.'],
   ['Hidden digit = 9 − (sum mod 9)','Checking an ISBN',
    'Swapping two digits leaves a plain digit sum unchanged. An <strong>ISBN-13</strong> gives alternating digits weights of 1 and 3. A final check digit makes the weighted sum a multiple of ten. This catches many typing errors, including some swaps that a plain sum misses.'],
   ['One flip changes two checks','Correcting a damaged bit',
    'A receiver can locate one corrupted bit by checking the parity of rows and columns in a data block. Several errors can fool this test. Flip all four corners of any rectangle and each affected line changes twice, so every check still passes.'],
   ['13 ranks  ·  6 possible offsets','Encoding a message',
    'Consider three distinct signals A, B and C. If ABC means “go” and ACB means “wait”, the sequence carries information even though the same signals appear. Your cards use that idea to send one of six possible offsets through their order.'],
   ['2⁴ = 16 possible contexts','Predictive text and processors',
    'Text prediction can count which words follow a short phrase. A processor can use recent outcomes to guess which branch a program will take. In both cases the predictor may be wrong when the pattern changes.'],
   ['8–14 → 10–12 → 11','Sorting and search trees',
    'A three-way decision can be recorded as one ternary digit, 0, 1 or 2. Following three such branches in a search tree gives a three-digit address. Radix sorting also uses digits to group items. The deal uses the card’s column and row to narrow its position.'],
   ['D = log(3) ÷ log(2) ≈ 1.585','Graphics and antennas',
    'Graphics programs can repeat a short set of transformations to draw a detailed fern or triangle. A related design idea appears in multiband antennas, where copies of a shape at several sizes can respond to different wavelengths.']
 ];
 const exampleBoard={state:Array.from({length:36},(_,i)=>Number(i===20)),row:3,col:2};
 const titles=['Fixed points','Time ratios','Winning positions','What stays the same?','Detecting errors','Counting messages','Patterns and chance','Three-way choices','Self-similarity'];
 window.QEDProof=(holder,index,reduced,rule,round)=>{
   const isSplit=!!lessons[index], panel=holder.closest('dialog');
   const allowed=()=>!!window.QEDPresenter?.allowed();
   let secret=false, mine=false, step=0, timer, auto=false, dead=false, frames;
   holder.innerHTML=`<section class="proof">
     <div class="qed-views" role="group" aria-label="Choose a demonstration" hidden>
       <button type="button" class="qed-example">Worked example</button>
       <button type="button" class="qed-round">Your round</button>
     </div>
     <header><b></b><span></span></header>
     <div class="proof-stage" aria-hidden="true"></div>
     <p class="qed-caption" aria-live="polite" aria-atomic="true"></p>
     <div class="proof-controls"><button type="button">Previous</button><button type="button">Pause</button><button type="button" class="advance">Next</button></div>
     <details class="qed-maths">
       <summary><span class="qed-symbol" aria-hidden="true">Σ</span><span class="qed-heading">Explore the Mathematics<small></small></span></summary>
       <div class="qed-rule"></div>
     </details>
     <details class="qed-world">
       <summary><span class="qed-symbol" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4.1" ry="9"/><path d="M3 12h18"/></svg></span><span class="qed-heading">Real-world Applications<small></small></span></summary>
       <div class="qed-application"></div>
     </details>
     <div class="qed-gate" hidden><button type="button" id="qed-reveal"></button><small></small></div>
   </section>`;
   const $=sel=>holder.querySelector(sel);
   const area=$('.proof'),gate=$('.qed-gate'),views=$('.qed-views');
   const sections=area.querySelectorAll('details');
   const [prev,play,next]=holder.querySelectorAll('.proof-controls button');
   const reveal=$('#qed-reveal'),example=$('.qed-example'),user=$('.qed-round');
   function controls(){
     prev.disabled=step===0;play.textContent=auto?'Pause':'Play';
     next.textContent=step===2?'Replay':'Next';
   }
   function stop(){clearTimeout(timer);auto=false;controls()}
   function show(sound=true){
     clearTimeout(timer);
     if(dead||!panel.open)return;
     if(secret&&!allowed()){start(false,false);return}
     $('header span').textContent='0'+(step+1)+' / 03';
     $('.proof-stage').innerHTML='<svg viewBox="0 0 520 210">'+frames[1](step,exampleBoard)+'</svg>';
     $('.qed-caption').textContent=frames[0][step];
     if(sound)window.QEDSound?.play('step',.58,1+step*.08);
     if(step===2)auto=false;
     controls();
     if(auto)timer=setTimeout(()=>{step++;show()},5500);
   }
   function start(full=false,own=false){
     stop();
     secret=!!(isSplit&&full&&allowed());
     const basic=isSplit&&!secret;
     const trace=basic?null:personal(index,round);
     mine=!!(trace&&own);
     area.dataset.view=basic?'lesson':mine?'round':'example';
     step=0;
     frames=basic?lessons[index]:mine?trace:examples[index];
     $('header b').textContent=basic?titles[index]:secret?'Inside the trick':titles[index];
     views.hidden=!trace;
     example.setAttribute('aria-pressed',String(!mine));
     user.setAttribute('aria-pressed',String(mine));
     sections.forEach(section=>{section.open=false});
     const [formula,subject,application]=basic?publicTopics[index]:fullTopics[index];
     $('.qed-maths small').textContent=formula;
     $('.qed-world small').textContent=subject;
     $('.qed-application').innerHTML='<p>'+application+'</p>';
     const written=$('.qed-rule');
     // Only static, trusted HTML. User-specific data is inserted as plain text.
     written.innerHTML=basic?frames[2]:rule;
     if(trace){
       const note=document.createElement('p');
       note.className='qed-note';
       note.textContent=trace[2];
       written.prepend(note);
     }
     gate.hidden=!isSplit;
     if(isSplit){
       reveal.disabled=!secret&&!allowed();
       reveal.textContent=secret?'← Back to the lesson':reveal.disabled?'Reveal the secret  ·  Locked':'Reveal the secret →';
       $('.qed-gate small').textContent=secret?'':reveal.disabled?'Ask the Q.E.D Crew for a live demonstration.':'See the full method using your own round.';
     }
     auto=!reduced;
     show(false);
   }
   function jump(full,own,focus){
     start(full,own);
     window.QEDSound?.play('step',.6,1.1);
     panel.scrollTop=0;
     (focus||play).focus({preventScroll:true});
   }
   reveal.onclick=()=>{if(secret||allowed())jump(!secret,!secret,secret?play:user)};
   example.onclick=()=>jump(secret,false,example);
   user.onclick=()=>jump(secret,true,user);
   sections.forEach(section=>{
     section.ontoggle=()=>{
       if(!section.open||dead||!panel.open)return;
       stop();
       // Keep the heading in view when a long explanation opens near the lower edge.
       const card=section.getBoundingClientRect(),box=panel.getBoundingClientRect();
       if(card.bottom>box.bottom-14)panel.scrollTop+=Math.max(0,Math.min(card.top-box.top-18,card.bottom-box.bottom+16));
     };
   });
   prev.onclick=()=>{auto=false;step=Math.max(0,step-1);show()};
   play.onclick=()=>{if(auto)stop();else{auto=true;if(step===2)step=0;show()}};
   next.onclick=()=>{auto=step===2&&!reduced;step=(step+1)%3;show()};
   function visibility(){if(document.hidden)stop()}
   document.addEventListener('visibilitychange',visibility);
   start();
   return ()=>{dead=true;clearTimeout(timer);document.removeEventListener('visibilitychange',visibility)};
 };
})();
