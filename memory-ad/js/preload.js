/* preload.js - minimal preloader */
(function(){
  function ready(cb){ if(document.readyState==='complete' || document.readyState==='interactive') cb(); else document.addEventListener('DOMContentLoaded', cb); }
  ready(function(){
    // tiny simulated preload: no external assets required for first interaction
    setTimeout(function(){
      // signal ready - in GWD you might resolve after sprite loads
      if(window.BM && typeof window.BM.init === 'function'){
        // determine size class from body
        var cls = document.body.className || 'ad-300x250';
        var key = '300x250';
        if(cls.indexOf('ad-300x600')>=0) key='300x600';
        if(cls.indexOf('ad-320x480')>=0) key='320x480';
        window.BM.init(key);
      }
      // fade-in
      document.getElementById('ad-root').style.opacity = 1;
    }, 120);
  });
})();