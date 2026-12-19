  (function(){
    var schedule = { 0:[10,17], 1:null, 2:[10,18], 3:[10,18], 4:[10,18], 5:[10,18], 6:[10,18] };
    var dayNamesNl = ['zondag','maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag'];

    function brusselsNow(){
      var s = new Date().toLocaleString('en-US', { timeZone: 'Europe/Brussels' });
      return new Date(s);
    }

    function nextOpenLabel(from){
      for (var i = 1; i <= 7; i++){
        var d = new Date(from);
        d.setDate(d.getDate() + i);
        var sch = schedule[d.getDay()];
        if (sch){
          var label = i === 1 ? 'morgen' : 'op ' + dayNamesNl[d.getDay()];
          return 'Open ' + label + ' om ' + pad(sch[0]) + ':00';
        }
      }
      return '';
    }

    function pad(n){ return (n < 10 ? '0' : '') + n; }

    function tick(){
      var now = brusselsNow();
      var day = now.getDay();
      var h = now.getHours(), m = now.getMinutes();
      var sch = schedule[day];
      var isOpen = !!sch && (h > sch[0] || (h === sch[0] && m >= 0)) && h < sch[1];

      document.getElementById('clock').textContent = pad(h) + ':' + pad(m);

      var badge = document.getElementById('badge');
      var badgeText = document.getElementById('badge-text');
      var subline = document.getElementById('subline');

      if (isOpen){
        badge.classList.remove('closed');
        badgeText.textContent = 'NU OPEN';
        subline.innerHTML = 'Open tot <strong>' + pad(sch[1]) + ':00</strong> uur';
      } else {
        badge.classList.add('closed');
        badgeText.textContent = 'GESLOTEN';
        if (sch && h < sch[0]){
          subline.innerHTML = 'Open vandaag vanaf <strong>' + pad(sch[0]) + ':00</strong> uur';
        } else {
          subline.innerHTML = nextOpenLabel(now).replace(/(\d{2}:\d{2})/, '<strong>$1</strong>');
        }
      }

      document.querySelectorAll('.row').forEach(function(r){
        r.classList.toggle('today', Number(r.getAttribute('data-day')) === day);
      });
    }

    tick();
    setInterval(tick, 15000);
  })();
