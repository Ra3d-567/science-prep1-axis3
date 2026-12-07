/* ============================================================
   المحور الثالث: الكائنات الحية — منطق الموقع التفاعلي
   موقع ثابت: بدون خادم أو قاعدة بيانات. التقدم محفوظ في المتصفح.
   ============================================================ */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- حالة التقدم ---------- */
  var STORE_KEY = 'axis3_progress_v1';
  var state = { done: [], quiz: null };
  try {
    var saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    if (saved && typeof saved === 'object') {
      state.done = Array.isArray(saved.done) ? saved.done : [];
      state.quiz = saved.quiz || null;
    }
  } catch (e) { /* التخزين غير متاح: نكمل بدون حفظ */ }

  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  var SCREENS = [
    { n: 1, short: 'المقدمة', title: 'مقدمة وأهداف المحور' },
    { n: 2, short: 'التصنيف', title: 'تصنيف الكائنات الحية' },
    { n: 3, short: 'الخلية', title: 'الخلية وأنواعها' },
    { n: 4, short: 'الخلايا الجذعية', title: 'الخلايا الجذعية وتحولها لخلايا متخصصة' },
    { n: 5, short: 'الميكروبات', title: 'الميكروبات النافعة والضارة والوقاية' },
    { n: 6, short: 'الاختبار', title: 'الاختبار البعدي' }
  ];
  var current = 1;

  /* ---------- شريط التقدم ---------- */
  function renderSteps() {
    var steps = $('#steps');
    steps.innerHTML = '';
    SCREENS.forEach(function (s) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = '<span class="dot">' + s.n + '</span><span>' + s.short + '</span>';
      b.setAttribute('data-goto', String(s.n));
      b.setAttribute('data-state', state.done.indexOf(s.n) > -1 ? 'done' : 'todo');
      if (s.n === current) b.setAttribute('aria-current', 'true');
      b.setAttribute('aria-label', 'الشاشة ' + s.n + ': ' + s.title);
      li.appendChild(b);
      steps.appendChild(li);
    });
  }

  function updateProgress() {
    var pct = Math.round((state.done.length / SCREENS.length) * 100);
    $('#progressPct').textContent = pct + '%';
    $('#progressFill').style.width = pct + '%';
    var track = $('.progress-track');
    if (track) track.setAttribute('aria-valuenow', String(pct));
    renderSteps();
  }

  function markDone(n) {
    if (state.done.indexOf(n) === -1) {
      state.done.push(n);
      save();
      updateProgress();
    }
  }

  /* ---------- التنقل بين الشاشات ---------- */
  function goTo(n, opts) {
    n = Math.max(1, Math.min(SCREENS.length, n));
    if (n > current || opts && opts.mark) markDone(current);
    current = n;
    $$('.screen').forEach(function (sec) {
      sec.classList.toggle('active', Number(sec.dataset.screen) === n);
    });
    $('#pageLabel').textContent = 'الشاشة ' + n + ' من ' + SCREENS.length;
    $('#prevBtn').disabled = n === 1;
    $('#nextBtn').textContent = n === SCREENS.length ? 'العودة للمقدمة' : 'التالي';
    updateProgress();
    var top = $('.site-header').offsetHeight + 6;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.title = SCREENS[n - 1].title + ' — الكائنات الحية: تركيبها وعملياتها';
    if (location.hash !== '#s' + n) {
      try { history.replaceState(null, '', '#s' + n); } catch (e) {}
    }
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-goto]');
    if (t) { goTo(Number(t.getAttribute('data-goto')), { mark: true }); }
  });

  $('#prevBtn').addEventListener('click', function () { goTo(current - 1); });
  $('#nextBtn').addEventListener('click', function () {
    markDone(current);
    goTo(current === SCREENS.length ? 1 : current + 1);
  });

  /* ---------- أيقونات صغيرة (SVG أصلية) ---------- */
  var ICONS = {
    amoeba: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 22c-2-6 2-12 8-13 5-1 8 2 12 1 4-1 7 2 6 6-1 5-4 6-4 10 0 4-4 6-8 5-3-1-4-4-8-4-3 0-5-2-6-5z" fill="#d9f0e6" stroke="#0d7d74" stroke-width="2"/><circle cx="17" cy="21" r="4" fill="#0d7d74" opacity=".8"/></svg>',
    bacteria: '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="8" y="14" width="24" height="12" rx="6" fill="#e6efff" stroke="#3b6fd4" stroke-width="2"/><path d="M4 20h4M32 17l4-3M32 23l4 3" stroke="#3b6fd4" stroke-width="2" stroke-linecap="round"/><circle cx="15" cy="20" r="1.6" fill="#3b6fd4"/><circle cx="21" cy="20" r="1.6" fill="#3b6fd4"/><circle cx="27" cy="20" r="1.6" fill="#3b6fd4"/></svg>',
    euglena: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M24 6c6 5 6 15 0 22-3 3-8 3-10 0-3-5 0-10 3-14 2-3 4-6 7-8z" fill="#e2f7d8" stroke="#4f9b2e" stroke-width="2"/><path d="M16 30c-3 3-7 4-11 3" stroke="#4f9b2e" stroke-width="2" stroke-linecap="round" fill="none"/><circle cx="20" cy="15" r="3" fill="#4f9b2e" opacity=".7"/></svg>',
    yeast: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="17" cy="22" r="9" fill="#fdeee2" stroke="#c97b2b" stroke-width="2"/><circle cx="28" cy="14" r="5" fill="#fdeee2" stroke="#c97b2b" stroke-width="2"/><circle cx="15" cy="21" r="2" fill="#c97b2b" opacity=".7"/></svg>',
    plant: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 34V16" stroke="#2f7d32" stroke-width="2.5" stroke-linecap="round"/><path d="M20 20c-8 1-11-4-11-9 6-1 11 3 11 9z" fill="#a5dfa0" stroke="#2f7d32" stroke-width="2"/><path d="M20 26c7 1 10-3 10-8-6-1-10 2-10 8z" fill="#a5dfa0" stroke="#2f7d32" stroke-width="2"/><path d="M13 34h14" stroke="#2f7d32" stroke-width="2.5" stroke-linecap="round"/></svg>',
    animal: '<svg viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="25" rx="9" ry="8" fill="#fbe6ef" stroke="#b3547f" stroke-width="2"/><circle cx="10" cy="15" r="4" fill="#fbe6ef" stroke="#b3547f" stroke-width="2"/><circle cx="20" cy="11" r="4" fill="#fbe6ef" stroke="#b3547f" stroke-width="2"/><circle cx="30" cy="15" r="4" fill="#fbe6ef" stroke="#b3547f" stroke-width="2"/><circle cx="16" cy="24" r="1.6" fill="#b3547f"/><circle cx="24" cy="24" r="1.6" fill="#b3547f"/></svg>',
    mold: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M6 32c4-10 6-6 8-14M16 32c2-8 6-6 7-12M26 32c3-6 5-5 6-10" stroke="#6b8f3a" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="14" cy="16" r="3" fill="#8fbf4f"/><circle cx="23" cy="18" r="3" fill="#8fbf4f"/><circle cx="32" cy="20" r="3" fill="#8fbf4f"/><path d="M4 34h32" stroke="#6b8f3a" stroke-width="2" stroke-linecap="round"/></svg>',
    virus: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="9" fill="#fdeaea" stroke="#c0392b" stroke-width="2"/><g stroke="#c0392b" stroke-width="2" stroke-linecap="round"><path d="M20 5v4M20 31v4M5 20h4M31 20h4M9 9l3 3M28 28l3 3M31 9l-3 3M12 28l-3 3"/></g><circle cx="20" cy="20" r="3" fill="#c0392b" opacity=".6"/></svg>',
    algae: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="11" cy="20" r="5" fill="#c9f0c0" stroke="#2f7d32" stroke-width="2"/><circle cx="20" cy="14" r="5" fill="#c9f0c0" stroke="#2f7d32" stroke-width="2"/><circle cx="20" cy="26" r="5" fill="#c9f0c0" stroke="#2f7d32" stroke-width="2"/><circle cx="29" cy="20" r="5" fill="#c9f0c0" stroke="#2f7d32" stroke-width="2"/></svg>',
    protozoa: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M6 24c-1-7 4-12 11-12 5 0 7 3 11 2 4-1 7 3 6 7-1 5-5 6-6 9-1 4-6 6-10 4-4-2-11-4-12-10z" fill="#e8e3fb" stroke="#5b4bb8" stroke-width="2"/><circle cx="17" cy="22" r="3.5" fill="#5b4bb8" opacity=".75"/><g stroke="#5b4bb8" stroke-width="1.6" stroke-linecap="round"><path d="M8 14l-3-3M13 10l-1-4M24 9l2-3"/></g></svg>',
    fungus: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M6 20c0-8 6-13 14-13s14 5 14 13z" fill="#f6e0d2" stroke="#a2532a" stroke-width="2"/><path d="M16 20v10c0 3 8 3 8 0V20" fill="#fff" stroke="#a2532a" stroke-width="2"/><circle cx="13" cy="15" r="2" fill="#a2532a" opacity=".6"/><circle cx="21" cy="12" r="2" fill="#a2532a" opacity=".6"/></svg>'
  };

  /* ---------- الشاشة 2: الصفات العامة ---------- */
  var ICON_TRAITS = {
    food: '<svg viewBox="0 0 24 24" fill="none" stroke="#0d7d74" stroke-width="1.7" stroke-linecap="round"><path d="M7 3v8a2 2 0 0 0 4 0V3"/><path d="M9 11v10"/><path d="M17 3c-1.5 1.5-2 3.5-2 6s.5 3 2 3 2-.5 2-3-.5-4.5-2-6z"/><path d="M17 12v9"/></svg>',
    breath: '<svg viewBox="0 0 24 24" fill="none" stroke="#0d7d74" stroke-width="1.7" stroke-linecap="round"><path d="M12 3v7"/><path d="M8 10c-2.5 1-4 3-4 5.5C4 19 7 21 12 21s8-2 8-5.5C20 13 18.5 11 16 10"/><path d="M9.5 13.5c0 2 1 3.5 2.5 3.5s2.5-1.5 2.5-3.5"/></svg>',
    water: '<svg viewBox="0 0 24 24" fill="none" stroke="#0d7d74" stroke-width="1.7" stroke-linejoin="round"><path d="M12 3s6 6.5 6 10.5A6 6 0 0 1 6 13.5C6 9.5 12 3 12 3z"/></svg>',
    move: '<svg viewBox="0 0 24 24" fill="none" stroke="#0d7d74" stroke-width="1.7" stroke-linecap="round"><circle cx="14" cy="4.5" r="2"/><path d="M13 9l-3 3 3 3v6"/><path d="M10 12l-4 1"/><path d="M13 15l4 2"/><path d="M16 8l-3 1"/></svg>',
    grow: '<svg viewBox="0 0 24 24" fill="none" stroke="#0d7d74" stroke-width="1.7" stroke-linecap="round"><path d="M12 21V9"/><path d="M12 12c-4 0-6-2-6-6 4 0 6 2 6 6z"/><path d="M12 15c4 0 6-2 6-6-4 0-6 2-6 6z"/></svg>',
    repro: '<svg viewBox="0 0 24 24" fill="none" stroke="#0d7d74" stroke-width="1.7"><circle cx="9" cy="9" r="5"/><circle cx="16" cy="16" r="5"/></svg>',
    respond: '<svg viewBox="0 0 24 24" fill="none" stroke="#0d7d74" stroke-width="1.7" stroke-linecap="round"><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/></svg>'
  };

  var TRAITS = [
    { icon: ICON_TRAITS.food, title: 'التغذية', body: 'يحصل الكائن الحي على الغذاء الذي يمدّه بالطاقة ومواد النمو. <b>ذاتية التغذية:</b> تصنع غذاءها بنفسها مثل النبات الأخضر. <b>غير ذاتية التغذية:</b> تحصل على غذائها من كائنات أخرى مثل الحيوان.' },
    { icon: ICON_TRAITS.breath, title: 'التنفس', body: 'يحصل الكائن الحي على الطاقة اللازمة لكل أنشطته الحيوية من خلال عملية التنفس.' },
    { icon: ICON_TRAITS.water, title: 'الإخراج', body: 'يتخلص الكائن الحي من الفضلات الناتجة عن العمليات الحيوية داخل جسمه.' },
    { icon: ICON_TRAITS.move, title: 'الحركة', body: 'تتحرك الكائنات الحية بطرق مختلفة: الأميبا بالأقدام الكاذبة، واليوجلينا بالسوط، والبراميسيوم بالأهداب.' },
    { icon: ICON_TRAITS.grow, title: 'النمو', body: 'يزداد حجم الكائن الحي وعدد خلاياه مع مرور الوقت.' },
    { icon: ICON_TRAITS.repro, title: 'التكاثر', body: 'ينتج الكائن الحي كائنات جديدة تشبهه، فيستمر نوعه ولا ينقرض.' },
    { icon: ICON_TRAITS.respond, title: 'الاستجابة للمؤثرات', body: 'يستجيب الكائن الحي للتغيرات في بيئته مثل الضوء والحرارة والماء، بما يساعده على التكيف مع بيئته.' }
  ];

  function renderTraits() {
    var grid = $('#traitGrid');
    grid.innerHTML = '';
    TRAITS.forEach(function (t) {
      var wrap = document.createElement('div');
      wrap.className = 'trait';
      wrap.innerHTML =
        '<button class="trait-head" type="button" aria-expanded="false">' +
          '<span class="ic" aria-hidden="true">' + t.icon + '</span>' +
          '<span>' + t.title + '</span>' +
          '<span class="caret" aria-hidden="true">▼</span>' +
        '</button>' +
        '<div class="trait-body">' + t.body + '</div>';
      var head = $('.trait-head', wrap);
      head.addEventListener('click', function () {
        var open = wrap.classList.toggle('open');
        head.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      grid.appendChild(wrap);
    });
  }

  /* ---------- الشاشة 2: المخطط التفاعلي ---------- */
  var TREE = {
    root: {
      label: 'الكائنات الحية',
      title: 'الكائنات الحية',
      text: 'تنتشر ملايين الكائنات الحية المختلفة، ونصنّفها في مجموعات حسب أوجه التشابه والاختلاف بينها، لتسهيل دراستها والتعرف عليها ومقارنتها.',
      tags: ['تصنيف', 'صفات مشتركة']
    },
    pro: {
      label: 'أوليات النواة',
      title: 'أوليات النواة',
      text: 'كائنات حية جميعها وحيدة الخلية، بسيطة التركيب وصغيرة الحجم نسبيًا. مادتها الوراثية توجد في السيتوبلازم غير محاطة بغشاء نووي.',
      tags: ['البكتيريا']
    },
    euk: {
      label: 'حقيقيات النواة',
      title: 'حقيقيات النواة',
      text: 'كائنات حية قد تكون وحيدة الخلية أو عديدة الخلايا، أكثر تعقيدًا وكبيرة الحجم نسبيًا، ولها نواة حقيقية تحاط مادتها الوراثية بغشاء نووي.',
      tags: ['وحيدة الخلية', 'عديدة الخلايا']
    },
    uni: {
      label: 'وحيدة الخلية',
      title: 'حقيقيات النواة وحيدة الخلية',
      text: 'يتكون جسمها من خلية واحدة تقوم بجميع العمليات الحيوية، ولا تُرى بالعين المجردة.',
      tags: ['الأميبا', 'البراميسيوم', 'اليوجلينا']
    },
    multi: {
      label: 'عديدة الخلايا',
      title: 'حقيقيات النواة عديدة الخلايا',
      text: 'يتكون جسمها من عديد من الخلايا التي تتخصص في وظائف محددة، وهي كبيرة الحجم نسبيًا وتُرى بالعين المجردة.',
      tags: ['الفطريات', 'النباتات', 'الحيوانات']
    },
    bact: {
      label: 'البكتيريا',
      title: 'البكتيريا',
      text: 'كائنات وحيدة الخلية من أوليات النواة، مادتها الوراثية في السيتوبلازم دون غشاء نووي. بعضها نافع مثل بكتيريا العقد الجذرية وبكتيريا اللبن الزبادي، وبعضها ضار يسبب الأمراض.',
      tags: ['أوليات النواة', 'وحيدة الخلية']
    }
  };

  function renderTree() {
    var tree = $('#tree');
    tree.innerHTML =
      '<button class="tnode root" type="button" data-node="root">الكائنات الحية</button>' +
      '<div class="branch">' +
        '<button class="tnode" type="button" data-node="pro">أوليات النواة</button>' +
        '<div class="branch">' +
          '<button class="tnode" type="button" data-node="bact">البكتيريا</button>' +
        '</div>' +
        '<button class="tnode" type="button" data-node="euk">حقيقيات النواة</button>' +
        '<div class="branch">' +
          '<button class="tnode" type="button" data-node="uni">وحيدة الخلية</button>' +
          '<button class="tnode" type="button" data-node="multi">عديدة الخلايا</button>' +
        '</div>' +
      '</div>';

    $$('.tnode', tree).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.tnode', tree).forEach(function (x) { x.classList.remove('sel'); });
        b.classList.add('sel');
        showNode(b.getAttribute('data-node'));
      });
    });
  }

  function showNode(key) {
    var d = TREE[key];
    if (!d) return;
    var box = $('#treeInfo');
    box.innerHTML = '<h3>' + d.title + '</h3><p>' + d.text + '</p>' +
      d.tags.map(function (t) { return '<span class="tag">' + t + '</span>'; }).join('');
  }

  /* ---------- الشاشة 2: نشاط التصنيف ---------- */
  var SORT_ITEMS = [
    { id: 'amoeba', name: 'أميبا', type: 'unicellular', icon: ICONS.amoeba, why: 'الأميبا كائن وحيد الخلية من حقيقيات النواة.' },
    { id: 'bacteria', name: 'بكتيريا', type: 'unicellular', icon: ICONS.bacteria, why: 'البكتيريا وحيدة الخلية من أوليات النواة.' },
    { id: 'euglena', name: 'يوجلينا', type: 'unicellular', icon: ICONS.euglena, why: 'اليوجلينا كائن وحيد الخلية يتحرك بالسوط.' },
    { id: 'yeast', name: 'فطر الخميرة', type: 'unicellular', icon: ICONS.yeast, why: 'فطر الخميرة وحيد الخلية، بخلاف عفن الخبز الذي هو عديد الخلايا.' },
    { id: 'plant', name: 'نبات', type: 'multicellular', icon: ICONS.plant, why: 'النبات كائن عديد الخلايا، وخلاياه متخصصة.' },
    { id: 'animal', name: 'حيوان', type: 'multicellular', icon: ICONS.animal, why: 'الحيوان كائن عديد الخلايا، وخلاياه متخصصة.' },
    { id: 'mold', name: 'فطر عفن الخبز', type: 'multicellular', icon: ICONS.mold, why: 'عفن الخبز فطر عديد الخلايا، أما الخميرة فوحيدة الخلية.' }
  ];
  var sortPlaced = 0, sortSelected = null;

  function renderSort() {
    var pool = $('#sortPool');
    pool.innerHTML = '';
    sortPlaced = 0;
    sortSelected = null;
    $('#binUni .bin-drop').innerHTML = '';
    $('#binMulti .bin-drop').innerHTML = '';
    $('#sortStatus').textContent = '';
    $('#sortStatus').className = 'status';

    SORT_ITEMS.forEach(function (it) {
      var card = document.createElement('div');
      card.className = 'sort-card';
      card.setAttribute('data-id', it.id);
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('draggable', 'true');
      card.innerHTML = it.icon + '<span>' + it.name + '</span>';
      card.addEventListener('click', function () { selectCard(card); });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectCard(card); }
      });
      card.addEventListener('dragstart', function (e) {
        if (card.classList.contains('correct')) { e.preventDefault(); return; }
        e.dataTransfer.setData('text/plain', it.id);
        e.dataTransfer.effectAllowed = 'move';
      });
      pool.appendChild(card);
    });

    $$('.bin').forEach(function (bin) {
      bin.addEventListener('click', function () {
        if (!sortSelected) return;
        placeCard(sortSelected, bin);
      });
      bin.addEventListener('dragover', function (e) {
        e.preventDefault();
        bin.classList.add('over');
      });
      bin.addEventListener('dragleave', function () { bin.classList.remove('over'); });
      bin.addEventListener('drop', function (e) {
        e.preventDefault();
        bin.classList.remove('over');
        var id = e.dataTransfer.getData('text/plain');
        var card = $('.sort-card[data-id="' + id + '"]');
        if (card) placeCard(card, bin);
      });
    });
  }

  function selectCard(card) {
    if (card.classList.contains('correct')) return;
    if (sortSelected === card) {
      card.classList.remove('sel');
      sortSelected = null;
      return;
    }
    if (sortSelected) sortSelected.classList.remove('sel');
    sortSelected = card;
    card.classList.add('sel');
    var bin = $('#binUni');
    bin.classList.add('hint');
    setTimeout(function () { bin.classList.remove('hint'); }, 1200);
    $('#sortStatus').className = 'status';
    $('#sortStatus').textContent = 'اخترت «' + card.textContent.trim() + '» — الآن اضغط على الصندوق المناسب.';
  }

  function placeCard(card, bin) {
    if (card.classList.contains('correct')) return;
    var item = SORT_ITEMS.filter(function (x) { return x.id === card.getAttribute('data-id'); })[0];
    var target = bin.getAttribute('data-bin');
    var status = $('#sortStatus');

    if (item.type === target) {
      card.classList.remove('sel', 'wrong');
      card.classList.add('correct');
      card.removeAttribute('draggable');
      card.setAttribute('tabindex', '-1');
      $('.bin-drop', bin).appendChild(card);
      sortSelected = null;
      sortPlaced++;
      status.className = 'status ok';
      status.textContent = '✔ صحيح: ' + item.name + ' — ' + item.why;
      if (sortPlaced === SORT_ITEMS.length) {
        status.textContent = 'أحسنت! صنّفت الكائنات السبعة كلها بشكل صحيح.';
        markDone(2);
      }
    } else {
      card.classList.add('wrong');
      card.classList.remove('sel');
      sortSelected = null;
      status.className = 'status bad';
      status.textContent = '✘ حاول مرة أخرى: ' + item.name + ' ليست من هذه المجموعة.';
      setTimeout(function () { card.classList.remove('wrong'); }, 700);
    }
  }

  $('#sortReset').addEventListener('click', renderSort);

  /* ---------- الشاشة 3: رسوم الخلايا ---------- */
  function marker(part, n, x, y) {
    return '<g class="hot" data-part="' + part + '">' +
      '<circle cx="' + x + '" cy="' + y + '" r="14" fill="#ffffff" opacity="0.92"/>' +
      '<circle class="marker" cx="' + x + '" cy="' + y + '" r="11" fill="#1f2a44"/>' +
      '<text x="' + x + '" y="' + (y + 4) + '" text-anchor="middle">' + n + '</text></g>';
  }

  var CELLS = {
    plant: {
      title: 'خلية نباتية',
      parts: [
        { id: 'wall', n: 1, name: 'الجدار الخلوي', desc: 'غلاف قوي يحيط بالخلية النباتية ويدعمها ويحافظ على شكلها.' },
        { id: 'membrane', n: 2, name: 'الغشاء البلازمي', desc: 'يحيط بالخلية وينظّم دخول المواد وخروجها منها.' },
        { id: 'cytoplasm', n: 3, name: 'السيتوبلازم', desc: 'مادة هلامية تملأ الخلية وتحدث فيها معظم التفاعلات الحيوية.' },
        { id: 'nucleus', n: 4, name: 'النواة', desc: 'تحتوي على المادة الوراثية، وتنظّم أنشطة الخلية.' },
        { id: 'chloroplast', n: 5, name: 'البلاستيدات الخضراء', desc: 'تحتوي على الكلوروفيل، وفيها يصنع النبات غذاءه بعملية البناء الضوئي.' },
        { id: 'vacuole', n: 6, name: 'الفجوة العصارية', desc: 'فجوة كبيرة تحتوي على العصارة الخلوية، وتحافظ على امتلاء الخلية.' },
        { id: 'mitochondria', n: 7, name: 'الميتوكوندريا', desc: 'تُنتج الطاقة اللازمة لأنشطة الخلية.' }
      ],
      svg: function () {
        return '<svg viewBox="0 0 420 320" role="img" aria-label="رسم توضيحي لخلية نباتية">' +
          '<rect class="part" data-part="wall" x="14" y="14" width="392" height="292" rx="34" fill="#eaf6dc" stroke="#6ea33f" stroke-width="10"/>' +
          '<rect class="part" data-part="cytoplasm" x="29" y="29" width="362" height="262" rx="26" fill="#f8fcf2"/>' +
          '<rect class="part" data-part="membrane" x="29" y="29" width="362" height="262" rx="26" fill="none" stroke="#9ecb6f" stroke-width="4"/>' +
          '<ellipse class="part" data-part="vacuole" cx="232" cy="162" rx="116" ry="86" fill="#d6eefb" stroke="#63a9cc" stroke-width="3"/>' +
          '<circle class="part" data-part="nucleus" cx="100" cy="102" r="42" fill="#ded1fb" stroke="#7c5cd6" stroke-width="3"/>' +
          '<circle cx="100" cy="102" r="14" fill="#7c5cd6" opacity="0.75"/>' +
          '<ellipse class="part" data-part="chloroplast" cx="300" cy="74" rx="26" ry="14" fill="#86c94a" stroke="#4e8a24" stroke-width="2" transform="rotate(-18 300 74)"/>' +
          '<ellipse class="part" data-part="chloroplast" cx="330" cy="212" rx="24" ry="13" fill="#86c94a" stroke="#4e8a24" stroke-width="2" transform="rotate(22 330 212)"/>' +
          '<ellipse class="part" data-part="chloroplast" cx="152" cy="252" rx="24" ry="13" fill="#86c94a" stroke="#4e8a24" stroke-width="2" transform="rotate(-8 152 252)"/>' +
          '<ellipse class="part" data-part="mitochondria" cx="330" cy="140" rx="22" ry="12" fill="#f7b267" stroke="#d98a2b" stroke-width="2"/>' +
          '<ellipse class="part" data-part="mitochondria" cx="120" cy="200" rx="20" ry="11" fill="#f7b267" stroke="#d98a2b" stroke-width="2" transform="rotate(30 120 200)"/>' +
          marker('wall', 1, 210, 22) + marker('membrane', 2, 60, 60) + marker('cytoplasm', 3, 210, 285) +
          marker('nucleus', 4, 100, 102) + marker('chloroplast', 5, 300, 74) + marker('vacuole', 6, 246, 160) +
          marker('mitochondria', 7, 330, 140) +
        '</svg>';
      }
    },
    animal: {
      title: 'خلية حيوانية',
      parts: [
        { id: 'membrane', n: 1, name: 'الغشاء البلازمي', desc: 'يحيط بالخلية الحيوانية وينظّم دخول المواد وخروجها.' },
        { id: 'nucleus', n: 2, name: 'النواة', desc: 'تحتوي على المادة الوراثية محاطة بغشاء نووي، وتنظّم أنشطة الخلية.' },
        { id: 'cytoplasm', n: 3, name: 'السيتوبلازم', desc: 'مادة هلامية تملأ الخلية وتحدث فيها معظم التفاعلات الحيوية.' },
        { id: 'mitochondria', n: 4, name: 'الميتوكوندريا', desc: 'تُنتج الطاقة اللازمة لأنشطة الخلية.' },
        { id: 'vacuole', n: 5, name: 'فجوات صغيرة', desc: 'توجد فجوات صغيرة ومؤقتة في الخلية الحيوانية، بخلاف الفجوة الكبيرة في الخلية النباتية.' },
        { id: 'centriole', n: 6, name: 'الجسم المركزي', desc: 'تركيب يوجد في الخلية الحيوانية ويساعد في انقسام الخلية.' }
      ],
      svg: function () {
        return '<svg viewBox="0 0 420 320" role="img" aria-label="رسم توضيحي لخلية حيوانية">' +
          '<circle class="part" data-part="cytoplasm" cx="210" cy="160" r="142" fill="#fdf2f7"/>' +
          '<circle class="part" data-part="membrane" cx="210" cy="160" r="142" fill="none" stroke="#d2739b" stroke-width="5"/>' +
          '<circle class="part" data-part="nucleus" cx="152" cy="120" r="46" fill="#ded1fb" stroke="#7c5cd6" stroke-width="3"/>' +
          '<circle cx="152" cy="120" r="15" fill="#7c5cd6" opacity="0.75"/>' +
          '<ellipse class="part" data-part="mitochondria" cx="290" cy="92" rx="24" ry="12" fill="#f7b267" stroke="#d98a2b" stroke-width="2" transform="rotate(-20 290 92)"/>' +
          '<ellipse class="part" data-part="mitochondria" cx="300" cy="180" rx="22" ry="11" fill="#f7b267" stroke="#d98a2b" stroke-width="2" transform="rotate(15 300 180)"/>' +
          '<circle class="part" data-part="vacuole" cx="240" cy="230" r="22" fill="#d6eefb" stroke="#63a9cc" stroke-width="3"/>' +
          '<circle class="part" data-part="vacuole" cx="196" cy="256" r="14" fill="#d6eefb" stroke="#63a9cc" stroke-width="3"/>' +
          '<g class="part" data-part="centriole"><rect x="126" y="222" width="26" height="7" rx="3" fill="#8b8f9a"/><rect x="135" y="234" width="7" height="24" rx="3" fill="#8b8f9a"/></g>' +
          marker('membrane', 1, 210, 22) + marker('nucleus', 2, 152, 120) + marker('cytoplasm', 3, 330, 260) +
          marker('mitochondria', 4, 290, 92) + marker('vacuole', 5, 240, 230) + marker('centriole', 6, 140, 236) +
        '</svg>';
      }
    },
    bacteria: {
      title: 'خلية بكتيرية (أوليات النواة)',
      parts: [
        { id: 'wall', n: 1, name: 'الجدار الخلوي', desc: 'يحيط بالخلية البكتيرية ويدعمها.' },
        { id: 'membrane', n: 2, name: 'الغشاء البلازمي', desc: 'ينظّم دخول المواد وخروجها من الخلية.' },
        { id: 'cytoplasm', n: 3, name: 'السيتوبلازم', desc: 'مادة هلامية تملأ الخلية وتحدث فيها التفاعلات الحيوية.' },
        { id: 'dna', n: 4, name: 'المادة الوراثية', desc: 'توجد في السيتوبلازم غير محاطة بغشاء نووي؛ ولهذا تُسمى البكتيريا من أوليات النواة.' },
        { id: 'ribosomes', n: 5, name: 'الريبوسومات', desc: 'تراكيب دقيقة تساعد الخلية في بناء البروتينات.' },
        { id: 'flagella', n: 6, name: 'الأسواط', desc: 'تستخدمها بعض البكتيريا في الحركة.' }
      ],
      svg: function () {
        return '<svg viewBox="0 0 420 240" role="img" aria-label="رسم توضيحي لخلية بكتيرية">' +
          '<path class="part" data-part="flagella" d="M44 120c-14-12-26 12-40 0" fill="none" stroke="#3b6fd4" stroke-width="4" stroke-linecap="round"/>' +
          '<rect class="part" data-part="wall" x="56" y="46" width="308" height="148" rx="74" fill="#e8f1fb" stroke="#4a7fb5" stroke-width="8"/>' +
          '<rect class="part" data-part="cytoplasm" x="66" y="56" width="288" height="128" rx="64" fill="#f7fbff"/>' +
          '<rect class="part" data-part="membrane" x="66" y="56" width="288" height="128" rx="64" fill="none" stroke="#7fa8cf" stroke-width="4"/>' +
          '<path class="part" data-part="dna" d="M150 120c10-26 34-26 44 0s34 26 44 0 34-26 44 0" fill="none" stroke="#8a4fd6" stroke-width="6" stroke-linecap="round"/>' +
          '<circle class="part" data-part="ribosomes" cx="120" cy="96" r="5" fill="#4a7fb5"/>' +
          '<circle class="part" data-part="ribosomes" cx="140" cy="158" r="5" fill="#4a7fb5"/>' +
          '<circle class="part" data-part="ribosomes" cx="290" cy="150" r="5" fill="#4a7fb5"/>' +
          '<circle class="part" data-part="ribosomes" cx="300" cy="92" r="5" fill="#4a7fb5"/>' +
          marker('wall', 1, 210, 48) + marker('membrane', 2, 92, 60) + marker('cytoplasm', 3, 210, 172) +
          marker('dna', 4, 240, 120) + marker('ribosomes', 5, 140, 158) + marker('flagella', 6, 24, 118) +
        '</svg>';
      }
    }
  };

  var currentCell = 'plant';

  function renderCell(key) {
    currentCell = key;
    var cell = CELLS[key];
    $('#cellStage').innerHTML = cell.svg();
    var legend = $('#cellLegend');
    legend.innerHTML = '';
    cell.parts.forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'leg';
      b.setAttribute('data-part', p.id);
      b.innerHTML = '<span class="n">' + p.n + '</span>' + p.name;
      legend.appendChild(b);
    });
    $('#cellInfo').innerHTML = '<p class="muted">اضغط على رقم داخل الرسم أو على اسم المكوّن لعرض وظيفته.</p>';
    bindCellParts();
    $$('#cellTabs .tab').forEach(function (t) {
      var on = t.getAttribute('data-cell') === key;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  function bindCellParts() {
    $$('#cellStage .hot').forEach(function (g) {
      g.addEventListener('click', function () { selectPart(g.getAttribute('data-part')); });
    });
    $$('#cellLegend .leg').forEach(function (b) {
      b.addEventListener('click', function () { selectPart(b.getAttribute('data-part')); });
    });
  }

  function selectPart(id) {
    var cell = CELLS[currentCell];
    var part = cell.parts.filter(function (p) { return p.id === id; })[0];
    if (!part) return;
    $$('#cellStage .part').forEach(function (el) {
      el.classList.toggle('hi', el.getAttribute('data-part') === id);
      el.classList.toggle('dim', el.getAttribute('data-part') !== id);
    });
    $$('#cellLegend .leg').forEach(function (b) {
      b.classList.toggle('sel', b.getAttribute('data-part') === id);
    });
    $('#cellInfo').innerHTML = '<h3>' + part.n + '. ' + part.name + '</h3><p>' + part.desc + '</p>' +
      '<span class="tag">' + cell.title + '</span>';
  }

  $$('#cellTabs .tab').forEach(function (t) {
    t.addEventListener('click', function () { renderCell(t.getAttribute('data-cell')); });
  });

  /* ---------- الشاشة 3: نشاط المقارنة ---------- */
  var CMP_ROWS = [
    { id: 'wall', feature: 'الجدار الخلوي', answer: 'plant', note: 'الجدار الخلوي يوجد في الخلية النباتية ولا يوجد في الخلية الحيوانية.' },
    { id: 'membrane', feature: 'الغشاء البلازمي', answer: 'both', note: 'الغشاء البلازمي يوجد في الخلية النباتية والحيوانية معًا.' },
    { id: 'nucleus', feature: 'النواة', answer: 'both', note: 'النواة الحقيقية توجد في الخلية النباتية والحيوانية معًا.' },
    { id: 'cytoplasm', feature: 'السيتوبلازم', answer: 'both', note: 'السيتوبلازم يوجد في الخلية النباتية والحيوانية معًا.' },
    { id: 'chloroplast', feature: 'البلاستيدات الخضراء', answer: 'plant', note: 'البلاستيدات الخضراء توجد في الخلية النباتية فقط.' },
    { id: 'vacuole', feature: 'فجوة عصارية كبيرة', answer: 'plant', note: 'الخلية النباتية بها فجوة عصارية كبيرة، أما الحيوانية فبها فجوات صغيرة.' },
    { id: 'centriole', feature: 'الجسم المركزي', answer: 'animal', note: 'الجسم المركزي يوجد في الخلية الحيوانية.' },
    { id: 'mito', feature: 'الميتوكوندريا', answer: 'both', note: 'الميتوكوندريا توجد في الخلية النباتية والحيوانية معًا.' }
  ];
  var cmpDone = 0, cmpRight = 0;

  function renderCmp() {
    var box = $('#cmpRows');
    box.innerHTML = '';
    cmpDone = 0; cmpRight = 0;
    updateCmpScore();
    CMP_ROWS.forEach(function (row) {
      var div = document.createElement('div');
      div.className = 'cmp-row';
      div.innerHTML =
        '<div class="cmp-q"><strong>' + row.feature + '</strong>' +
          '<div class="cmp-btns">' +
            '<button class="cmp-btn" type="button" data-ans="plant">نباتية فقط</button>' +
            '<button class="cmp-btn" type="button" data-ans="animal">حيوانية فقط</button>' +
            '<button class="cmp-btn" type="button" data-ans="both">الاثنان معًا</button>' +
          '</div>' +
        '</div>' +
        '<p class="cmp-note">' + row.note + '</p>';
      $$('.cmp-btn', div).forEach(function (b) {
        b.addEventListener('click', function () {
          var chosen = b.getAttribute('data-ans');
          var ok = chosen === row.answer;
          $$('.cmp-btn', div).forEach(function (x) {
            x.disabled = true;
            if (x.getAttribute('data-ans') === row.answer) x.classList.add('ok');
          });
          if (!ok) b.classList.add('no');
          div.classList.add(ok ? 'done-ok' : 'done-bad');
          cmpDone++;
          if (ok) cmpRight++;
          updateCmpScore();
          if (cmpDone === CMP_ROWS.length && cmpRight === CMP_ROWS.length) markDone(3);
        });
      });
      box.appendChild(div);
    });
  }

  function updateCmpScore() {
    $('#cmpScore').textContent = cmpRight + ' من ' + CMP_ROWS.length;
  }

  $('#cmpReset').addEventListener('click', renderCmp);

  /* ---------- الشاشة 3: اختبر فهمك ---------- */
  var NUC_ITEMS = [
    { id: 'bact', name: 'بكتيريا', icon: ICONS.bacteria, answer: 'pro', note: 'البكتيريا من أوليات النواة: مادتها الوراثية غير محاطة بغشاء نووي.' },
    { id: 'amoeba', name: 'أميبا', icon: ICONS.amoeba, answer: 'euk', note: 'الأميبا من حقيقيات النواة: لها نواة حقيقية رغم أنها وحيدة الخلية.' },
    { id: 'plant', name: 'نبات', icon: ICONS.plant, answer: 'euk', note: 'النبات من حقيقيات النواة عديدة الخلايا.' }
  ];

  function renderNucQuiz() {
    var box = $('#nucQuizBody');
    box.innerHTML = '';
    NUC_ITEMS.forEach(function (it) {
      var div = document.createElement('div');
      div.className = 'qc-item';
      div.innerHTML =
        '<span class="name">' + it.icon + it.name + '</span>' +
        '<span class="cmp-btns">' +
          '<button class="cmp-btn" type="button" data-ans="pro">أوليات النواة</button>' +
          '<button class="cmp-btn" type="button" data-ans="euk">حقيقيات النواة</button>' +
          '<span class="qc-res"></span>' +
        '</span>';
      $$('.cmp-btn', div).forEach(function (b) {
        b.addEventListener('click', function () {
          var ok = b.getAttribute('data-ans') === it.answer;
          $$('.cmp-btn', div).forEach(function (x) {
            x.disabled = true;
            if (x.getAttribute('data-ans') === it.answer) x.classList.add('ok');
          });
          if (!ok) b.classList.add('no');
          var res = $('.qc-res', div);
          res.className = 'qc-res ' + (ok ? 'ok' : 'bad');
          res.textContent = ok ? '✔ ' + it.note : '✘ ' + it.note;
        });
      });
      box.appendChild(div);
    });
  }

  /* ---------- الشاشة 4: الخلايا الجذعية ---------- */
  var SPECS = [
    { id: 'neuron', name: 'خلية عصبية', where: 'المخ والأعصاب', fn: 'تنقل السيالات العصبية وتنقل الأوامر بين أجزاء الجسم.' },
    { id: 'muscle', name: 'خلية عضلية', where: 'العضلات', fn: 'تنقبض وتنبسط فتُحدث الحركة.' },
    { id: 'liver', name: 'خلية كبدية', where: 'الكبد', fn: 'تقوم بوظائف الكبد مثل تنقية الدم وتخزين المواد.' },
    { id: 'intestine', name: 'خلية معوية', where: 'الأمعاء', fn: 'تمتص الغذاء المهضوم من الأمعاء إلى الدم.' }
  ];

  function renderStem() {
    var svg =
      '<svg viewBox="0 0 460 280" role="img" aria-label="تحول الخلية الجذعية إلى خلايا متخصصة">' +
        '<g id="stemRoot">' +
          '<circle cx="72" cy="140" r="46" fill="#e3f4f1" stroke="#0d7d74" stroke-width="4" stroke-dasharray="7 6"/>' +
          '<circle cx="72" cy="140" r="30" fill="#bfe8e1" stroke="#0d7d74" stroke-width="3"/>' +
          '<circle cx="72" cy="140" r="10" fill="#0d7d74" opacity="0.75"/>' +
          '<text x="72" y="212" text-anchor="middle" font-size="13" font-weight="700" fill="#0a5f59">خلية جذعية</text>' +
          '<text x="72" y="230" text-anchor="middle" font-size="11" fill="#62788f">غير متخصصة</text>' +
        '</g>' +
        '<g stroke="#b9c7d6" stroke-width="2.5" fill="none" stroke-dasharray="5 5">' +
          '<path d="M120 140C170 140 190 52 250 52"/>' +
          '<path d="M120 140C170 140 190 110 250 110"/>' +
          '<path d="M120 140C170 140 190 178 250 178"/>' +
          '<path d="M120 140C170 140 190 236 250 236"/>' +
        '</g>' +
        '<g id="specNeuron" class="spec-cell reveal-0" data-spec="neuron" transform="translate(252 52)">' +
          '<circle cx="0" cy="0" r="19" fill="#e6e1fb" stroke="#5b4bb8" stroke-width="3"/>' +
          '<g stroke="#5b4bb8" stroke-width="2.5" stroke-linecap="round">' +
            '<path d="M-19 0h-22M19 0h22M0 -19v-18M0 19v18M-13 -13l-14-14M13 13l14 14"/>' +
          '</g>' +
          '<text x="86" y="5" text-anchor="middle" font-size="12" font-weight="700" fill="#3d5570">عصبية</text>' +
        '</g>' +
        '<g id="specMuscle" class="spec-cell reveal-0" data-spec="muscle" transform="translate(252 110)">' +
          '<rect x="-26" y="-13" width="52" height="26" rx="13" fill="#fbe0e9" stroke="#b3547f" stroke-width="3"/>' +
          '<g stroke="#b3547f" stroke-width="2"><path d="M-14 -8v16M-4 -10v20M6 -10v20M16 -8v16"/></g>' +
          '<text x="86" y="5" text-anchor="middle" font-size="12" font-weight="700" fill="#3d5570">عضلية</text>' +
        '</g>' +
        '<g id="specLiver" class="spec-cell reveal-0" data-spec="liver" transform="translate(252 178)">' +
          '<polygon points="0,-21 19,-10 19,11 0,21 -19,11 -19,-10" fill="#fdf0d5" stroke="#c98b16" stroke-width="3"/>' +
          '<circle cx="0" cy="0" r="7" fill="#c98b16" opacity="0.65"/>' +
          '<text x="86" y="5" text-anchor="middle" font-size="12" font-weight="700" fill="#3d5570">كبدية</text>' +
        '</g>' +
        '<g id="specIntestine" class="spec-cell reveal-0" data-spec="intestine" transform="translate(252 236)">' +
          '<rect x="-15" y="-20" width="30" height="40" rx="8" fill="#dff1fb" stroke="#3d7fa6" stroke-width="3"/>' +
          '<g stroke="#3d7fa6" stroke-width="2"><path d="M-10 -20v-7M-2 -20v-7M6 -20v-7M-10 20v7M-2 20v7M6 20v7"/></g>' +
          '<text x="86" y="5" text-anchor="middle" font-size="12" font-weight="700" fill="#3d5570">معوية</text>' +
        '</g>' +
      '</svg>';
    $('#stemStage').innerHTML = svg;
    $$('#stemStage .spec-cell').forEach(function (g) {
      g.addEventListener('click', function () { showSpec(g.getAttribute('data-spec')); });
    });
  }

  function growStem() {
    $$('#stemStage .spec-cell').forEach(function (g, i) {
      setTimeout(function () { g.classList.remove('reveal-0'); g.classList.add('reveal-1'); }, 120 * i);
    });
    $('#stemInfo').innerHTML = '<h3>ما الذي حدث؟</h3><p>انقسمت الخلية الجذعية وتحولت (تمايزت) إلى خلايا متخصصة، كل منها له شكل ووظيفة مختلفة. اضغط على أي خلية لتعرف وظيفتها.</p>';
    markDone(4);
  }

  function showSpec(id) {
    var s = SPECS.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    $('#stemInfo').innerHTML = '<h3>' + s.name + '</h3><p>' + s.fn + '</p><span class="tag">توجد في: ' + s.where + '</span>';
  }

  $('#stemGrow').addEventListener('click', growStem);

  var ICON_SPEC = {
    neuron: '<svg viewBox="0 0 44 44" fill="none"><circle cx="22" cy="22" r="8" fill="#e6e1fb" stroke="#5b4bb8" stroke-width="2.4"/><g stroke="#5b4bb8" stroke-width="2.2" stroke-linecap="round"><path d="M14 22H4M30 22h10M22 14V4M22 30v10M16 16l-6-6M28 28l6 6"/></g></svg>',
    muscle: '<svg viewBox="0 0 44 44" fill="none"><rect x="4" y="16" width="36" height="12" rx="6" fill="#fbe0e9" stroke="#b3547f" stroke-width="2.4"/><g stroke="#b3547f" stroke-width="1.8"><path d="M12 18v8M20 17v10M28 17v10M35 18v8"/></g></svg>',
    liver: '<svg viewBox="0 0 44 44" fill="none"><polygon points="22,6 36,14 36,30 22,38 8,30 8,14" fill="#fdf0d5" stroke="#c98b16" stroke-width="2.4"/><circle cx="22" cy="22" r="5" fill="#c98b16" opacity="0.6"/></svg>',
    intestine: '<svg viewBox="0 0 44 44" fill="none"><rect x="14" y="10" width="16" height="24" rx="6" fill="#dff1fb" stroke="#3d7fa6" stroke-width="2.4"/><g stroke="#3d7fa6" stroke-width="1.8"><path d="M18 10V5M22 10V5M26 10V5M18 34v5M22 34v5M26 34v5"/></g></svg>'
  };

  function renderSpecGrid() {
    var grid = $('#specGrid');
    grid.innerHTML = '';
    SPECS.forEach(function (s) {
      var d = document.createElement('div');
      d.className = 'spec-card';
      d.innerHTML = '<span aria-hidden="true">' + ICON_SPEC[s.id] + '</span>' +
        '<span><strong>' + s.name + '</strong><small>توجد في: ' + s.where + ' — ' + s.fn + '</small></span>';
      grid.appendChild(d);
    });
  }

  /* ---------- الشاشة 5: الميكروبات ---------- */
  var MICROBES = [
    { id: 'bacteria', name: 'بكتيريا', sub: 'أوليات النواة', icon: ICONS.bacteria, text: 'كائنات وحيدة الخلية دقيقة، مادتها الوراثية غير محاطة بغشاء نووي. منها النافع مثل بكتيريا العقد الجذرية وبكتيريا اللبن الزبادي، ومنها الضار مثل السالمونيلا التيفية.', tags: ['أوليات النواة', 'وحيدة الخلية'] },
    { id: 'virus', name: 'فيروسات', sub: 'أصغر الميكروبات', icon: ICONS.virus, text: 'أصغر أنواع الميكروبات، ولا تُرى بالميكروسكوب الضوئي. لا تُصنّف ضمن أوليات النواة أو حقيقيات النواة لأنها ليست خلايا كاملة، ولا تتكاثر إلا داخل خلية حية. تسبب أمراضًا مثل الإنفلونزا.', tags: ['ليست خلايا', 'تسبب أمراضًا'] },
    { id: 'fungi', name: 'فطريات', sub: 'حقيقيات النواة', icon: ICONS.fungus, text: 'منها النافع مثل الخميرة المستخدمة في صناعة الخبز، وفطر البنسيليوم الذي استُخلص منه البنسلين، ومنها الضار مثل الفطريات التي تصيب الجلد.', tags: ['حقيقيات النواة', 'الخميرة والبنسيليوم'] },
    { id: 'protozoa', name: 'بروتوزوا', sub: 'حقيقيات النواة', icon: ICONS.protozoa, text: 'كائنات وحيدة الخلية من حقيقيات النواة، مثل الأميبا والبراميسيوم. ومنها الضار مثل الإنتاميبا هستولوتيكا المسببة لمرض الدوسنتاريا.', tags: ['حقيقيات النواة', 'وحيدة الخلية'] },
    { id: 'algae', name: 'طحالب', sub: 'حقيقيات النواة', icon: ICONS.algae, text: 'كائنات دقيقة تحتوي على الكلوروفيل وتقوم بالبناء الضوئي، وهي مصدر مهم للغذاء والأكسجين في الماء.', tags: ['تحتوي كلوروفيل', 'مفيدة للبيئة'] }
  ];

  function renderMicrobes() {
    var grid = $('#microGrid');
    grid.innerHTML = '';
    MICROBES.forEach(function (m) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'micro-card';
      b.setAttribute('data-micro', m.id);
      b.innerHTML = m.icon + '<strong>' + m.name + '</strong><small>' + m.sub + '</small>';
      b.addEventListener('click', function () {
        $$('.micro-card').forEach(function (x) { x.classList.remove('sel'); });
        b.classList.add('sel');
        $('#microInfo').innerHTML = '<h3>' + m.name + '</h3><p>' + m.text + '</p>' +
          m.tags.map(function (t) { return '<span class="tag">' + t + '</span>'; }).join('');
      });
      grid.appendChild(b);
    });
  }

  var BENEFITS = [
    { title: 'بكتيريا العُقد الجذرية', text: 'تعيش في عُقد على جذور النباتات البقولية مثل الفول والبرسيم والبسلة، وتمدّ النبات بالنيتروجين في صورة مركبات يستطيع استخدامها.' },
    { title: 'بكتيريا التحلل', text: 'تحلّل بقايا الكائنات الحية والجذور في التربة إلى مركبات نيتروجينية تزيد خصوبة التربة.' },
    { title: 'بكتيريا اللبن الزبادي', text: 'تحوّل سكر اللاكتوز في اللبن إلى حمض لاكتيك، فيتكوّن الزبادي بمذاقه وقوامه المميزين.' },
    { title: 'فطر البنسيليوم', text: 'أوقف نمو نوع من البكتيريا، فاستخلص منه ألكسندر فلمنج المضاد الحيوي «البنسلين».' },
    { title: 'فطر الخميرة', text: 'يُستخدم في صناعة الخبز والكحول الإيثيلي، وهو مصدر لفيتامين B.' }
  ];

  var HARMS = [
    { title: 'مرض الدوسنتاريا (الزحار الأميبي)', tag: 'بروتوزوا', text: 'يسببه كائن وحيد الخلية من البروتوزوا يُسمى الإنتاميبا هستولوتيكا، وينتقل بتناول غذاء ملوث. من أعراضه إسهال متكرر مختلط بالدم وآلام بالمعدة.' },
    { title: 'مرض التيفويد', tag: 'بكتيريا', text: 'تسببه بكتيريا السالمونيلا التيفية، وينتقل بتناول أطعمة ومياه ملوثة. من أعراضه حمى شديدة قد تصل إلى 40°س وتعب وصداع وآلام بالمعدة.' },
    { title: 'الإنفلونزا', tag: 'فيروس', text: 'مرض فيروسي ينتقل عن طريق التنفس والرذاذ المتطاير من المريض.' }
  ];

  function renderBenefits() {
    var box = $('#benefitGrid');
    box.innerHTML = '';
    BENEFITS.forEach(function (b) {
      var d = document.createElement('div');
      d.className = 'b-card';
      d.innerHTML = '<span class="tag">نافع</span><h3>' + b.title + '</h3><p>' + b.text + '</p>';
      box.appendChild(d);
    });
    var box2 = $('#harmGrid');
    box2.innerHTML = '';
    HARMS.forEach(function (h) {
      var d = document.createElement('div');
      d.className = 'h-card';
      d.innerHTML = '<span class="tag">ضار · ' + h.tag + '</span><h3>' + h.title + '</h3><p>' + h.text + '</p>';
      box2.appendChild(d);
    });
  }

  var PREVENT = [
    'أغسل يديّ قبل تناول الطعام وبعد الخروج من دورة المياه.',
    'أغسل الخضروات والفاكهة جيدًا قبل تناولها.',
    'لا أترك الغذاء مكشوفًا لحمايته من التلوث.',
    'أشرب ماء نقيًا وأتأكد من نظافته.',
    'أستخدم فرشاة أسنان شخصية بعد تناول الوجبات.',
    'أطهو الطعام جيدًا قبل تناوله.'
  ];
  var preventCount = 0;

  function renderPrevent() {
    var box = $('#preventList');
    box.innerHTML = '';
    preventCount = 0;
    updatePrevent();
    PREVENT.forEach(function (txt) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'prevent-item';
      b.setAttribute('aria-pressed', 'false');
      b.innerHTML = '<span class="box" aria-hidden="true">✓</span><span>' + txt + '</span>';
      b.addEventListener('click', function () {
        var on = b.classList.toggle('on');
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        preventCount += on ? 1 : -1;
        updatePrevent();
      });
      box.appendChild(b);
    });
  }

  function updatePrevent() {
    $('#preventScore').textContent = preventCount + ' من ' + PREVENT.length;
    var msg = $('#preventMsg');
    if (preventCount === PREVENT.length) {
      msg.className = 'status ok';
      msg.textContent = 'أحسنت! هذه العادات تحميك من كثير من الأمراض.';
      markDone(5);
    } else if (preventCount >= 3) {
      msg.className = 'status ok';
      msg.textContent = 'جيد! أكمل بقية العادات لتصل إلى الوقاية الكاملة.';
    } else {
      msg.className = 'status';
      msg.textContent = '';
    }
  }

  /* ---------- الشاشة 6: الاختبار البعدي ---------- */
  var LETTERS = ['أ', 'ب', 'ج', 'د'];
  var QUIZ = [
    {
      q: 'تصنيف الكائنات الحية هو ...',
      opts: ['ترتيب الكائنات الحية في مجموعات حسب أوجه التشابه والاختلاف بينها', 'إعطاء كل كائن حي اسمًا جديدًا', 'عدّ الكائنات الحية الموجودة في البيئة', 'رسم الكائنات الحية بأشكالها المختلفة'],
      correct: 0,
      why: 'التصنيف هو ترتيب الكائنات الحية في مجموعات حسب الصفات المشتركة بينها، لتسهيل دراستها والتعرف عليها ومقارنتها.'
    },
    {
      q: 'من أهم فوائد تصنيف الكائنات الحية أنه ...',
      opts: ['يجعل جميع الكائنات الحية متشابهة', 'يسهّل دراستها والتعرف عليها ومقارنتها', 'يمنع الكائنات الحية من التكاثر', 'يقلّل عدد الكائنات الحية في البيئة'],
      correct: 1,
      why: 'التصنيف يسهّل دراسة الكائنات الحية والتعرف عليها والمقارنة بينها.'
    },
    {
      q: 'الكائنات الحية التي توجد مادتها الوراثية في السيتوبلازم غير محاطة بغشاء نووي تُسمى ...',
      opts: ['حقيقيات النواة', 'كائنات عديدة الخلايا', 'أوليات النواة', 'خلايا متخصصة'],
      correct: 2,
      why: 'أوليات النواة كائنات بسيطة التركيب، مادتها الوراثية في السيتوبلازم دون غشاء نووي، ومثالها البكتيريا.'
    },
    {
      q: 'أي مما يلي جميع أفراده كائنات وحيدة الخلية؟',
      opts: ['النبات والحيوان والفطر', 'الأميبا والبراميسيوم واليوجلينا', 'البكتيريا والنبات والحيوان', 'الإنسان والخميرة والبرسيم'],
      correct: 1,
      why: 'الأميبا والبراميسيوم واليوجلينا حقيقيات نواة وحيدة الخلية، والبكتيريا كذلك وحيدة الخلية.'
    },
    {
      q: 'الخلية هي ...',
      opts: ['أصغر جزء في الذرة', 'نوع من الميكروبات الضارة', 'وحدة بناء الكائن الحي ووظيفته', 'نسيج يتكون من عدة أعضاء'],
      correct: 2,
      why: 'الخلية هي وحدة البناء والوظيفة في الكائن الحي، وتتكون منها الأنسجة ثم الأعضاء ثم الأجهزة.'
    },
    {
      q: 'أي التراكيب الآتية يوجد في الخلية النباتية ولا يوجد في الخلية الحيوانية؟',
      opts: ['النواة والسيتوبلازم', 'الجدار الخلوي والبلاستيدات الخضراء', 'الغشاء البلازمي والميتوكوندريا', 'النواة والغشاء البلازمي'],
      correct: 1,
      why: 'الخلية النباتية تتميز بوجود الجدار الخلوي والبلاستيدات الخضراء والفجوة العصارية الكبيرة.'
    },
    {
      q: 'في الخلية البكتيرية توجد المادة الوراثية ...',
      opts: ['داخل نواة حقيقية محاطة بغشاء نووي', 'في السيتوبلازم دون غشاء نووي', 'داخل البلاستيدات الخضراء', 'في الجدار الخلوي'],
      correct: 1,
      why: 'البكتيريا من أوليات النواة؛ لذلك توجد مادتها الوراثية في السيتوبلازم غير محاطة بغشاء نووي.'
    },
    {
      q: 'الخلايا الجذعية هي خلايا ...',
      opts: ['متخصصة ولا تنقسم أبدًا', 'غير متخصصة يمكنها التحول إلى أنواع مختلفة من الخلايا المتخصصة', 'توجد في النباتات فقط', 'لا تحتوي على مادة وراثية'],
      correct: 1,
      why: 'الخلايا الجذعية خلايا غير متخصصة، لها القدرة على الانقسام والتحول إلى خلايا متخصصة.'
    },
    {
      q: 'أي مما يلي مثال على خلية متخصصة ناتجة عن تحول الخلايا الجذعية؟',
      opts: ['الخلية العصبية', 'البكتيريا', 'الأميبا', 'فطر الخميرة'],
      correct: 0,
      why: 'الخلايا العصبية والعضلية والكبدية والمعوية أمثلة لخلايا متخصصة ناتجة عن تحول الخلايا الجذعية.'
    },
    {
      q: 'تنتقل بكتيريا السالمونيلا التيفية إلى الإنسان عن طريق ...',
      opts: ['استنشاق الهواء النقي', 'تناول أطعمة ومياه ملوثة', 'ممارسة الرياضة', 'النوم مبكرًا'],
      correct: 1,
      why: 'مرض التيفويد ينتقل بتناول الأطعمة والمياه الملوثة ببكتيريا السالمونيلا التيفية.'
    },
    {
      q: 'تفيد بكتيريا العُقد الجذرية النبات بـ ...',
      opts: ['تزويده بالنيتروجين في صورة مركبات يستطيع استخدامها', 'إنتاج البلاستيدات الخضراء', 'حمايته من الحشرات', 'زيادة نسبة الماء في التربة'],
      correct: 0,
      why: 'تعيش بكتيريا العقد الجذرية في عُقد على جذور البقوليات، وتمدّ النبات بالنيتروجين في صورة مركبات يستطيع استخدامها.'
    },
    {
      q: 'أي مما يلي من طرق الوقاية من الميكروبات الضارة؟',
      opts: ['تناول الطعام المكشوف خارج المنزل', 'شرب الماء من أي مصدر دون التأكد من نظافته', 'غسل اليدين والخضروات وعدم ترك الغذاء مكشوفًا', 'استخدام فرشاة أسنان مشتركة مع الآخرين'],
      correct: 2,
      why: 'النظافة الشخصية ونظافة الغذاء والماء تحمي من كثير من الأمراض التي تسببها الميكروبات الضارة.'
    }
  ];

  var quiz = { i: 0, answers: [], started: false };

  function quizTop() {
    var answered = quiz.answers.length;
    $('#quizCount').textContent = 'تم ' + answered + ' من ' + QUIZ.length;
    $('#quizFill').style.width = Math.round((answered / QUIZ.length) * 100) + '%';
    $('#quizScore').textContent = '✔ ' + quiz.answers.filter(function (a) { return a.ok; }).length;
  }

  function startQuiz() {
    quiz = { i: 0, answers: [], started: true };
    $('#quizIntro').hidden = true;
    $('#quizWrap').hidden = false;
    $('#quizResult').innerHTML = '';
    quizTop();
    renderQuestion();
  }

  function renderQuestion() {
    var item = QUIZ[quiz.i];
    var list = $('#quizList');
    list.innerHTML = '';
    var card = document.createElement('div');
    card.className = 'q-card';
    card.innerHTML =
      '<div class="q-head"><span class="q-num">' + (quiz.i + 1) + '</span><span class="q-text">' + item.q + '</span></div>' +
      '<div class="opts">' + item.opts.map(function (o, k) {
        return '<button class="opt" type="button" data-k="' + k + '"><span class="ltr">' + LETTERS[k] + '</span><span>' + o + '</span></button>';
      }).join('') + '</div>' +
      '<div class="explain"></div>';
    list.appendChild(card);

    $$('.opt', card).forEach(function (b) {
      b.addEventListener('click', function () { answer(Number(b.getAttribute('data-k')), card, item); });
    });
    quizTop();
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function answer(k, card, item) {
    if (card.getAttribute('data-locked') === '1') return;
    card.setAttribute('data-locked', '1');
    var ok = k === item.correct;
    $$('.opt', card).forEach(function (b) {
      b.disabled = true;
      var idx = Number(b.getAttribute('data-k'));
      if (idx === item.correct) b.classList.add('correct');
      if (idx === k && !ok) b.classList.add('wrong');
    });
    var ex = $('.explain', card);
    ex.className = 'explain show' + (ok ? '' : ' bad');
    ex.innerHTML = '<strong>' + (ok ? '✔ إجابة صحيحة' : '✘ إجابة غير صحيحة') + '</strong>' + item.why;
    quiz.answers.push({ ok: ok, k: k });
    quizTop();

    var next = document.createElement('div');
    next.className = 'result-actions';
    var isLast = quiz.i === QUIZ.length - 1;
    next.innerHTML = '<button class="btn btn-primary" type="button">' + (isLast ? 'عرض النتيجة' : 'السؤال التالي') + '</button>';
    $('button', next).addEventListener('click', function () {
      if (isLast) { finishQuiz(); } else { quiz.i++; renderQuestion(); }
    });
    card.appendChild(next);
  }

  function finishQuiz() {
    var score = quiz.answers.filter(function (a) { return a.ok; }).length;
    var total = QUIZ.length;
    var pct = Math.round((score / total) * 100);
    var msg = pct === 100 ? 'ممتاز! أتقنت المحور بالكامل.'
      : pct >= 83 ? 'ممتاز! نتيجة عالية جدًا، راجع فقط ما أخطأت فيه.'
      : pct >= 58 ? 'جيد، لكن راجع الشاشات ثم أعد الاختبار لتحصل على نتيجة أعلى.'
      : 'تحتاج إلى مراجعة شاشات المحور ثم إعادة الاختبار.';

    var wrongs = [];
    quiz.answers.forEach(function (a, idx) {
      if (!a.ok) {
        wrongs.push('<div class="review-item"><b>' + (idx + 1) + '. ' + QUIZ[idx].q + '</b>' +
          'الإجابة الصحيحة: <span class="ans">' + QUIZ[idx].opts[QUIZ[idx].correct] + '</span></div>');
      }
    });

    $('#quizList').innerHTML = '';
    var res = $('#quizResult');
    res.innerHTML =
      '<div class="result-card">' +
        '<div class="score-ring" id="scoreRing"><span>' + pct + '%</span></div>' +
        '<h2>نتيجتك: ' + score + ' من ' + total + ' (' + pct + '%)</h2>' +
        '<p class="result-msg">' + msg + '</p>' +
        (wrongs.length ? '<div class="review"><h3>أسئلة تحتاج إلى مراجعة</h3>' + wrongs.join('') + '</div>'
          : '<p class="result-msg">أجبت عن جميع الأسئلة إجابة صحيحة. أحسنت!</p>') +
        '<div class="result-actions">' +
          '<button class="btn btn-primary" type="button" id="retryBtn">إعادة الاختبار</button>' +
          '<button class="btn btn-ghost" type="button" id="reviewBtn">مراجعة شاشات المحور</button>' +
        '</div>' +
      '</div>';

    var deg = Math.round((score / total) * 360);
    $('#scoreRing').style.background = 'conic-gradient(#0d7d74 0deg, #0d7d74 ' + deg + 'deg, #e3ecf6 ' + deg + 'deg)';
    $('#retryBtn').addEventListener('click', startQuiz);
    $('#reviewBtn').addEventListener('click', function () { goTo(2); });

    state.quiz = { score: score, total: total, at: Date.now() };
    save();
    markDone(6);
    showLastScore();
  }

  function showLastScore() {
    var box = $('#quizIntro');
    if (!state.quiz) return;
    var old = $('#lastScore');
    if (!old) {
      old = document.createElement('p');
      old.id = 'lastScore';
      old.className = 'note';
      box.appendChild(old);
    }
    old.textContent = 'آخر نتيجة لك: ' + state.quiz.score + ' من ' + state.quiz.total + '. يمكنك إعادة الاختبار في أي وقت.';
  }

  $('#quizStart').addEventListener('click', startQuiz);

  /* ---------- التشغيل ---------- */
  function init() {
    renderTraits();
    renderTree();
    renderSort();
    renderCell('plant');
    renderCmp();
    renderNucQuiz();
    renderStem();
    renderSpecGrid();
    renderMicrobes();
    renderBenefits();
    renderPrevent();
    showLastScore();

    var start = 1;
    var m = /^#s([1-6])$/.exec(location.hash || '');
    if (m) start = Number(m[1]);
    var q = /[?&]s=([1-6])/.exec(location.search || '');
    if (q) start = Number(q[1]);
    goTo(start);
    setTimeout(function () { window.scrollTo(0, 0); }, 80);
  }

  window.addEventListener('hashchange', function () {
    var m = /^#s([1-6])$/.exec(location.hash || '');
    if (m && Number(m[1]) !== current) goTo(Number(m[1]));
  });

  init();
})();
