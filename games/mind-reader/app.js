(function () {
  'use strict';

  var Logic = window.MindReaderLogic;
  var Shell = window.QED_PAGE_SHELL;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  var crtEl = document.getElementById('mr-crt');
  var eyeEl = document.getElementById('mr-eye');
  var pupilEl = document.getElementById('mr-pupil');
  var statusEl = document.getElementById('mr-status');
  var accuracyEl = document.getElementById('mr-accuracy');
  var progressEl = document.getElementById('mr-progress');
  var countEl = document.getElementById('mr-count');
  var hitsEl = document.getElementById('mr-hits');
  var missesEl = document.getElementById('mr-misses');
  var leadEl = document.getElementById('mr-lead');
  var trailEl = document.getElementById('mr-trail');
  var btnF = document.getElementById('press-f-btn');
  var btnJ = document.getElementById('press-j-btn');
  var resetBtn = document.getElementById('reset');
  var bannerTitleEl = document.getElementById('mr-banner-title');

  var RULE_HTML =
    '<p><strong>Four-key prediction.</strong> The Oracle tracks a <strong>4-press memory window</strong> (only <code>2⁴ = 16</code> possible 4-letter contexts).</p>' +
    '<p>Before each press is recorded, it checks how often you previously pressed <strong>F</strong> versus <strong>J</strong> immediately after your last four presses. It predicts the more common choice (and guesses randomly on ties). Only <em>after</em> scoring does it update its counts.</p>' +
    '<p><strong>Scoring.</strong> The Oracle wins at or above 50% accuracy. In a 100-press game, 49 correct predictions give you the win. With more presses the same fraction decides the result.</p>';

  var secret = Shell.createSecretController({
    gameId: '07',
    buttonId: 'mr-open-secret',
    bannerId: 'mr-banner',
    ruleHtml: RULE_HTML,
    onReset: function () { resetGame(); }
  });

  var finishBtn = document.getElementById('mr-finish');
  var options = document.getElementById('mr-options');
  var keys = document.getElementById('mr-keys');
  var title = document.getElementById('mr-title');
  var label = document.getElementById('mr-label');
  var prompt = document.getElementById('mr-prompt');
  var analyse = document.getElementById('mr-analyse');
  var report = document.getElementById('mr-analysis');
  var patterns = document.getElementById('mr-patterns');
  var summary = document.getElementById('mr-summary');
  var checkpoint = document.getElementById('mr-checkpoint');
  var example = document.getElementById('mr-example');
  var replay = document.getElementById('mr-replay');
  var steps = document.getElementById('mr-steps');
  var explanation = document.getElementById('mr-explanation');
  var again = document.getElementById('mr-again-btn');
  var target = Logic.TARGET_PRESSES;
  var state, finished, firstScore, samples, selected, replayJob;
  var keyJobs = {};
  var blink;

  function stopReplay() {
    clearTimeout(replayJob);
    example.hidden = true;
    steps.replaceChildren();
    explanation.textContent = '';
  }
  function stopKeys() {
    clearTimeout(keyJobs.F);
    clearTimeout(keyJobs.J);
    btnF.classList.remove('pressed');
    btnJ.classList.remove('pressed');
    if (blink) { blink.cancel(); blink = null; }
  }
  function resetGame() {
    stopKeys();
    stopReplay();
    secret.lock();
    state = Logic.createState();
    firstScore = null;
    samples = Object.create(null);
    finished = false;
    selected = null;
    report.hidden = finishBtn.hidden = true;
    analyse.hidden = true;
    analyse.setAttribute('aria-expanded','false');
    analyse.textContent = 'Analyse my pattern';
    patterns.replaceChildren();
    summary.textContent = checkpoint.textContent = replay.textContent = '';
    keys.hidden = options.hidden = trailEl.hidden = eyeEl.hidden = false;
    crtEl.classList.remove('settled');
    pupilEl.style.transform = 'translateX(0%)';
    title.textContent = 'Beat the Oracle';
    label.textContent = '07  /  PREDICTION';
    statusEl.textContent = 'Keep the Oracle below 50%.';
    accuracyEl.textContent = '0.0%';
    progressEl.value = 0;
    countEl.textContent = '0 / '+target;
    hitsEl.textContent = missesEl.textContent = '0';
    leadEl.textContent = 'Waiting';
    prompt.textContent = 'Tap a key or press F or J on your keyboard.';
    trailEl.replaceChildren();
    btnF.disabled = btnJ.disabled = false;
  }

  function handlePress(k) {
    if (finished || (k!=='F' && k!=='J')) return;
    var res = Logic.recordPress(state,k);
    state = res.state;
    var n = state.total;
    // Only one authentic example per context. Never recalculate a historical guess.
    if (res.contextKey.length === Logic.WINDOW_SIZE) {
      samples[res.contextKey] = {
        n:n, context:res.contextKey, F:res.countsBefore.F, J:res.countsBefore.J,
        prediction:res.prediction, key:res.key, hit:res.hit, tie:res.isTie
      };
    }
    Shell.sound('pad-'+k);
    if (!reduce.matches) {
      var btn = k==='F'?btnF:btnJ;
      clearTimeout(keyJobs[k]);
      btn.classList.add('pressed');
      keyJobs[k] = setTimeout(function () { btn.classList.remove('pressed'); },110);
      if (n%7===0 && eyeEl.animate) {
        if (blink) blink.cancel();
        blink = eyeEl.animate([{transform:'scaleY(1)'},{transform:'scaleY(.08)'},{transform:'scaleY(1)'}],{duration:165});
      }
    }
    pupilEl.style.transform = 'translateX('+(k==='F'?-24:24)+'%)';
    var pct = state.hits*100/n;
    // Preserve which side of the winning threshold a long session occupies.
    var display = pct.toFixed(1);
    if (display==='50.0' && state.hits*2!==n) display = state.hits*2<n?'<50':'>50';
    accuracyEl.textContent = display+'%';
    progressEl.value = pct;
    hitsEl.textContent = state.hits;
    missesEl.textContent = n-state.hits;
    leadEl.textContent = state.hits*2<n?'You lead':'Oracle ≥50%';
    countEl.textContent = n<target ? n+' / '+target : n.toLocaleString('en-US')+' presses';
    statusEl.textContent = 'Oracle guessed '+res.prediction+(res.hit?' · Hit!':' · Miss');
    var chip = document.createElement('span');
    chip.className = res.hit?'hit':'miss';
    chip.textContent = k+(res.hit?'✓':'×');
    trailEl.appendChild(chip);
    while (trailEl.childElementCount>10) trailEl.firstChild.remove();
    if (n===target) {
      firstScore = state.hits;
      finishBtn.hidden = false;
      prompt.textContent = 'Keep playing or finish to see your patterns.';
    }
  }

  function selectPattern(item) {
    stopReplay();
    selected = samples[item.key];
    Array.from(patterns.children).forEach(function (button) {
      button.setAttribute('aria-pressed',String(button.dataset.pattern===item.key));
    });
    if (item.F===item.J) {
      summary.textContent = 'After '+item.key+' you used F and J equally often. Neither key was more common.';
    } else {
      var frequent = item.F>item.J?'F':'J';
      summary.textContent = 'After '+item.key+' you pressed '+frequent+' on '+Math.max(item.F,item.J)+' of '+item.total+' occasions.';
    }
    replay.textContent = 'Replay move '+selected.n;
  }

  function renderReport() {
    patterns.replaceChildren();
    var top = Logic.patterns(state);
    top.forEach(function (item) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'mr-pattern';
      button.dataset.pattern = item.key;
      button.setAttribute('aria-label',item.key+' was followed by F '+item.F+' times and J '+item.J+' times. Select this pattern.');
      // Values are four F/J characters and integer counters from the predictor.
      button.innerHTML = '<strong>'+item.key+'</strong><span class="mr-bar" aria-hidden="true"><i></i></span>'+
        '<span class="mr-totals"><b>F × '+item.F+'</b><b>J × '+item.J+'</b></span>';
      button.querySelector('i').style.width = (100*item.F/item.total)+'%';
      button.onclick = function () { selectPattern(item); };
      patterns.appendChild(button);
    });
    patterns.classList.toggle('mr-single',top.length===1);
    selectPattern(top[0]);
  }

  function replayMove() {
    if (!finished || !selected) return;
    stopReplay();
    var shot = selected;
    example.hidden = false;
    shot.context.split('').forEach(function (k,i) {
      var tile = document.createElement('b');
      tile.textContent = k;
      tile.style.setProperty('--pulse',i*115+'ms');
      steps.appendChild(tile);
    });
    var guess = document.createElement('span');
    guess.textContent = 'Predicted '+shot.prediction;
    guess.style.setProperty('--pulse','490ms');
    steps.appendChild(guess);
    var why = 'Before move '+shot.n+', '+shot.context+' had led to F '+shot.F+' times and J '+shot.J+' times. ';
    why += shot.tie?'It was a tie, so I guessed '+shot.prediction+' at random. ':'I predicted '+shot.prediction+'. ';
    explanation.textContent = why;
    function showActual() {
      var actual = document.createElement('span');
      actual.textContent = 'You · '+shot.key;
      actual.className = shot.hit?'mr-hit':'mr-miss';
      steps.appendChild(actual);
      explanation.textContent = why+'You pressed '+shot.key+' — '+(shot.hit?'hit.':'miss.');
    }
    example.scrollIntoView({block:'nearest'});
    if (reduce.matches) showActual();
    else replayJob=setTimeout(showActual,960);
  }

  function finish() {
    if (finished || state.total<target) return;
    finished = true;
    stopKeys();
    btnF.disabled = btnJ.disabled = true;
    keys.hidden = options.hidden = trailEl.hidden = eyeEl.hidden = true;
    var win = Logic.evaluateOutcome(state.hits,state.total).visitorWins;
    crtEl.classList.add('settled');
    label.textContent='07  /  FINAL SCORE';
    title.textContent=win?'You win!':'Oracle wins!';
    leadEl.textContent=win?'You won':'Oracle won';
    statusEl.textContent='The Oracle called '+state.hits+' of '+state.total+' correctly.';
    checkpoint.textContent='First '+target+' · '+firstScore+' correct';
    analyse.hidden=false;
    renderReport();
    bannerTitleEl.textContent=title.textContent+' Oracle score · '+state.hits+' / '+state.total;
    secret.unlock(function(){return {shot:selected, hits:state.hits, total:state.total};});
    Shell.sound(win?'success':'retry');
    analyse.focus({preventScroll:true});
    analyse.scrollIntoView({block:'nearest'});
  }
  analyse.addEventListener('click',function(){
    if (!finished) return;
    report.hidden = !report.hidden;
    analyse.setAttribute('aria-expanded',String(!report.hidden));
    analyse.textContent = report.hidden ? 'Analyse my pattern' : 'Hide my analysis';
    if (report.hidden) { stopReplay(); return; }
    report.tabIndex=-1;
    report.focus({preventScroll:true});
    report.scrollIntoView({block:'nearest'});
  });
  finishBtn.addEventListener('click',finish);
  replay.addEventListener('click',replayMove);
  btnF.addEventListener('click',function(){handlePress('F');});
  btnJ.addEventListener('click',function(){handlePress('J');});
  document.addEventListener('keydown',function(e) {
    if (finished || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
    if (document.querySelector('dialog[open],#panel[open]') || window.QEDMotion?.busy) return;
    if (e.target.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    var key = e.key.toUpperCase();
    if (key==='F' || key==='J') {e.preventDefault();handlePress(key);}
  });
  resetBtn.addEventListener('click',function(){
    Shell.stopSound();
    Shell.sound('tile');
    resetGame();
  });
  again.addEventListener('click',function(){
    resetBtn.click();
    btnF.focus({preventScroll:true});
    keys.scrollIntoView({block:'nearest'});
  });
  window.addEventListener('pagehide',function(){stopKeys();stopReplay();});
  resetGame();
})();
