/* Пиццерия «Домино»: под каждой пиццей спрятана тема по математике.
   При каждой перезагрузке страницы темы раздаются заново. */
(function () {
  'use strict';

  var pizzas = window.PIZZAS || [];
  var topics = window.TOPICS || [];

  /* ---------- Раздача тем ---------- */
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // Тасуем темы и раздаём по кругу: тем меньше, чем пицц, поэтому какие-то
  // повторятся — но не по три раза подряд, как вышло бы при чистом рандоме.
  function dealTopics(n) {
    var deck = [];
    while (deck.length < n) deck = deck.concat(shuffle(topics));
    return shuffle(deck.slice(0, n));
  }

  var assignment = dealTopics(pizzas.length);

  /* ---------- Счётчик съеденного ---------- */
  var STORE_KEY = 'dominos-school:eaten';
  var counterNum = document.getElementById('counterNum');
  var counterEl = document.getElementById('counter');

  function getEaten() {
    try { return parseInt(localStorage.getItem(STORE_KEY), 10) || 0; }
    catch (e) { return 0; }
  }
  function setEaten(n) {
    try { localStorage.setItem(STORE_KEY, String(n)); } catch (e) {}
    counterNum.textContent = n;
    counterEl.classList.add('pop');
    setTimeout(function () { counterEl.classList.remove('pop'); }, 260);
  }
  counterNum.textContent = getEaten();

  /* ---------- Меню ---------- */
  var grid = document.getElementById('grid');

  pizzas.forEach(function (p, i) {
    var card = document.createElement('button');
    card.className = 'card';
    card.type = 'button';
    card.innerHTML =
      '<div class="card__img"><img src="' + p.img + '" alt="' + p.name + '" loading="lazy"></div>' +
      '<div class="card__body">' +
        '<h3 class="card__name"></h3>' +
        '<p class="card__desc"></p>' +
        '<div class="card__foot">' +
          '<span class="card__price">' + (p.price != null ? p.price.toFixed(2) + ' <small>р.</small>' : '') + '</span>' +
          '<span class="card__btn">Заказать</span>' +
        '</div>' +
      '</div>';
    card.querySelector('.card__name').textContent = p.name;
    card.querySelector('.card__desc').textContent = p.desc;
    card.addEventListener('click', function () { order(i); });
    grid.appendChild(card);
  });

  /* ---------- Модалка ---------- */
  var modal = document.getElementById('modal');
  var stageTrack = document.getElementById('stageTrack');
  var stageReceipt = document.getElementById('stageReceipt');
  var trackImg = document.getElementById('trackImg');
  var trackName = document.getElementById('trackName');
  var trackFill = document.getElementById('trackFill');
  var steps = document.querySelectorAll('#trackSteps li');
  var skipBtn = document.getElementById('skipBtn');

  var timers = [];
  var current = null;

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  function order(index) {
    var pizza = pizzas[index];
    current = { pizza: pizza, topic: assignment[index] };

    clearTimers();
    stageReceipt.hidden = true;
    stageTrack.hidden = false;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';

    trackImg.src = pizza.img;
    trackImg.alt = pizza.name;
    trackName.textContent = pizza.name;
    trackFill.style.width = '0%';
    steps.forEach(function (s) { s.classList.remove('on'); });

    // Пять шагов трекера, ~2.6 секунды на всё.
    steps.forEach(function (step, i) {
      timers.push(setTimeout(function () {
        step.classList.add('on');
        trackFill.style.width = ((i + 1) / steps.length * 100) + '%';
      }, 120 + i * 520));
    });
    timers.push(setTimeout(showReceipt, 120 + steps.length * 520));
  }

  function peppers(n) {
    return new Array(Math.max(1, n) + 1).join('🌶️');
  }
  function spiceWord(n) {
    return n <= 1 ? 'разминка' : n === 2 ? 'средне' : 'остренько';
  }

  function showReceipt() {
    clearTimers();
    if (!current) return;
    var p = current.pizza, t = current.topic;

    document.getElementById('rcpImg').src = p.img;
    document.getElementById('rcpImg').alt = p.name;
    document.getElementById('rcpPizza').textContent = p.name;
    document.getElementById('rcpPrice').textContent =
      (p.price != null ? p.price.toFixed(2) + ' р. · ' : '') + p.desc;
    document.getElementById('rcpSubject').textContent = t.subject;
    document.getElementById('rcpSpice').textContent = peppers(t.spice);
    document.getElementById('rcpSpiceText').textContent = spiceWord(t.spice);
    document.getElementById('rcpTopic').textContent = t.name;

    var parts = document.getElementById('rcpParts');
    parts.innerHTML = '';
    (t.parts || []).forEach(function (part) {
      var li = document.createElement('li');
      li.textContent = part;
      parts.appendChild(li);
    });

    stageTrack.hidden = true;
    stageReceipt.hidden = false;
  }

  function closeModal() {
    clearTimers();
    modal.hidden = true;
    document.body.style.overflow = '';
    current = null;
  }

  skipBtn.addEventListener('click', showReceipt);

  Array.prototype.forEach.call(document.querySelectorAll('[data-close]'), function (el) {
    el.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });

  /* ---------- Кнопки ---------- */
  document.getElementById('randomBtn').addEventListener('click', function () {
    order(Math.floor(Math.random() * pizzas.length));
  });

  var toast = document.getElementById('toast');
  var toastTimer;
  function showToast(text) {
    toast.textContent = text;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 2600);
  }

  document.getElementById('doneBtn').addEventListener('click', function () {
    setEaten(getEaten() + 1);
    showToast('Пицца съедена! Всего: ' + getEaten() + ' 🍕');
    closeModal();
  });
})();
