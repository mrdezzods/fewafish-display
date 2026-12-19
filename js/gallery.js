  (function(){
    var el = document.getElementById('gallery');
    if (!el) return;

    var ROTATE_MS = 7000;
    var REFRESH_MS = 6 * 60 * 60 * 1000; // re-fetch the photo list every 6h

    var slides = [];
    var current = -1;

    function buildSlide(photo){
      var wrap = document.createElement('div');
      wrap.className = 'slide';

      var img = document.createElement('img');
      img.src = '/api/photo?ref=' + encodeURIComponent(photo.ref) + '&w=1600';
      img.alt = 'Fewafish Viswinkel';
      wrap.appendChild(img);

      if (photo.attribution){
        var credit = document.createElement('div');
        credit.className = 'credit';
        credit.innerHTML = photo.attribution;
        wrap.appendChild(credit);
      }

      return wrap;
    }

    function show(i){
      if (!slides.length) return;
      slides.forEach(function(s, idx){ s.classList.toggle('active', idx === i); });
      current = i;
    }

    function advance(){
      if (slides.length < 2) return;
      show((current + 1) % slides.length);
    }

    function load(){
      fetch('/api/gallery')
        .then(function(r){ return r.json(); })
        .then(function(data){
          if (!data.photos || !data.photos.length) return;
          el.innerHTML = '';
          slides = data.photos.map(buildSlide);
          slides.forEach(function(s){ el.appendChild(s); });
          el.hidden = false;
          show(0);
        })
        .catch(function(){ /* API not configured yet or offline: keep gallery hidden */ });
    }

    load();
    setInterval(advance, ROTATE_MS);
    setInterval(load, REFRESH_MS);
  })();
