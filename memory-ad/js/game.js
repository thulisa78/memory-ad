/* game.js - core logic */
(function(){
  var config = {
    pairsBySize: {'300x250':6,'300x600':8,'320x480':8},
    flipBackDelay:700
  };
  var boardEl, attemptsEl, timerEl, endScreenEl, replayBtn, ctaBtn, summaryText;
  var boardSizeKey = '300x250';
  var pairsCount, deck, firstFlipTime = null;
  var timerInterval = null;
  var attempts = 0;
  var pairsFound = 0;
  var flippedTiles = [];
  var inputLocked = false;

  function dispatch(name, detail){ try{ window.dispatchEvent(new CustomEvent(name,{detail:detail||{}})); }catch(e){} }

  function formatTime(ms){ var s=Math.floor(ms/1000); var mm=Math.floor(s/60).toString().padStart(2,'0'); var ss=(s%60).toString().padStart(2,'0'); return mm+':'+ss; }

  function startTimer(){
    var start = Date.now();
    timerInterval = setInterval(function(){
      var t = Date.now() - start;
      timerEl.textContent = formatTime(t);
    }, 500);
    return start;
  }
  function stopTimer(){ if(timerInterval){ clearInterval(timerInterval); timerInterval=null; } }

  function shuffle(arr){ for(var i=arr.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=arr[i]; arr[i]=arr[j]; arr[j]=t } return arr; }
  function buildDeck(pairs){ var ids=[]; for(var i=0;i<pairs;i++) ids.push(i); var full=ids.concat(ids); return shuffle(full); }

  function renderBoard(){
    boardEl.innerHTML='';
    deck.forEach(function(tileId, index){
      var tile = document.createElement('button');
      tile.className='tile';
      tile.setAttribute('data-id', tileId);
      tile.setAttribute('data-index', index);
      tile.setAttribute('aria-label','Tile');
      tile.setAttribute('role','gridcell');
      tile.tabIndex = 0;

      var inner = document.createElement('div'); inner.className='tile-inner';
      var faceFront = document.createElement('div'); faceFront.className='tile-face front'; faceFront.textContent='?';
      var faceBack = document.createElement('div'); faceBack.className='tile-face back'; faceBack.textContent=tileId+1;

      inner.appendChild(faceFront);
      inner.appendChild(faceBack);
      tile.appendChild(inner);

      tile.addEventListener('click', tileClick);
      tile.addEventListener('keydown', function(e){
        if(e.key==='Enter' || e.key===' '){ e.preventDefault(); tileClick({currentTarget:tile}); }
      });

      boardEl.appendChild(tile);
    });
  }

  function tileClick(e){
    if(inputLocked) return;
    var tile = e.currentTarget;
    if(tile.classList.contains('matched') || tile.classList.contains('is-flipped')) return;

    if(!firstFlipTime){ firstFlipTime = startTimer(); dispatch('bm_game_start', {}); }

    flipTile(tile);
    flippedTiles.push(tile);

    if(flippedTiles.length===2){
      attempts += 1;
      attemptsEl.textContent = attempts;
      var t0 = flippedTiles[0], t1 = flippedTiles[1];
      var id0 = t0.getAttribute('data-id'), id1 = t1.getAttribute('data-id');
      if(id0===id1){
        t0.classList.add('matched'); t1.classList.add('matched');
        pairsFound += 1;
        dispatch('bm_pair_match', { pairsFound: pairsFound, attempts: attempts });
        flippedTiles = [];
        if(pairsFound===pairsCount){ onComplete(); }
      } else {
        inputLocked = true;
        setTimeout(function(){
          unflipTile(t0); unflipTile(t1);
          flippedTiles = [];
          inputLocked = false;
        }, config.flipBackDelay);
      }
    }
  }
  function flipTile(tile){ tile.classList.add('is-flipped'); }
  function unflipTile(tile){ tile.classList.remove('is-flipped'); }

  function onComplete(){
    stopTimer();
    var timeMs = Date.now() - firstFlipTime;
    dispatch('bm_game_complete', { attempts: attempts, timeMs: timeMs });
    showEndScreen(attempts, timeMs);
  }
  function showEndScreen(attempts, timeMs){
    summaryText.textContent = 'Completed in ' + formatTime(timeMs) + ' • Attempts: ' + attempts;
    endScreenEl.style.display = 'flex';
  }
  function resetGame(){
    stopTimer();
    attempts = 0; attemptsEl.textContent = attempts;
    pairsFound = 0; flippedTiles = []; firstFlipTime = null;
    endScreenEl.style.display = 'none';
    deck = buildDeck(pairsCount);
    renderBoard();
  }
  function wireUI(){
    replayBtn.addEventListener('click', function(){ resetGame(); });
    ctaBtn.addEventListener('click', function(){
      dispatch('bm_exit_click', {});
      // GWD exit call if available
      try{ if(window.gwd && window.gwd.actions && typeof window.gwd.actions.exit === 'function'){ window.gwd.actions.exit('clickExit'); return; } }catch(e){}
      // fallback no-op
    });
  }

  function init(domSizeKey){
    boardSizeKey = domSizeKey || '300x250';
    pairsCount = config.pairsBySize[boardSizeKey] || 6;
    boardEl = document.getElementById('board');
    attemptsEl = document.getElementById('attempts');
    timerEl = document.getElementById('timer');
    endScreenEl = document.getElementById('end-screen');
    replayBtn = document.getElementById('replay');
    ctaBtn = document.getElementById('cta');
    summaryText = document.getElementById('summary-text');
    wireUI();
    deck = buildDeck(pairsCount);
    renderBoard();
  }

  window.BM = window.BM || {};
  window.BM.init = init;
})();