(() => {
  const $ = id => document.getElementById(id);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  // map value from [a,b] -> [0,1]
  const seg = (v, a, b) => clamp((v - a) / (b - a));

  // set scene heights from data-height (vh)
  document.querySelectorAll('.scene').forEach(s => s.style.height = s.dataset.height + 'vh');

  // scene progress 0..1 while its sticky stage is pinned
  const prog = el => {
    const r = el.getBoundingClientRect();
    return clamp(-r.top / (r.height - innerHeight));
  };

  /* ---------- bubbles in pour glass ---------- */
  const bubbles = $('bubbles'), NS = 'http://www.w3.org/2000/svg';
  const bub = [];
  for (let i = 0; i < 40; i++) {
    const c = document.createElementNS(NS, 'circle');
    const b = { el: c, x: 50 + Math.random() * 100, y: 290 * Math.random(), r: 1.5 + Math.random() * 3.5, v: .25 + Math.random() * .7 };
    c.setAttribute('fill', '#fff'); c.setAttribute('opacity', '.6');
    bubbles.appendChild(c); bub.push(b);
  }

  const drops = $('drops');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const mixGlass = document.querySelector('.m-glass');
  const ingredients = {
    lemon: { label: 'Lemon', color: '#f7e682', count: 9, duration: 1350 },
    salt: { label: 'Black salt', color: '#e5d5cb', count: 20, duration: 850 },
    masala: { label: 'Chaat masala', color: '#dc925e', count: 26, duration: 900 },
    ice: { label: 'Ice', color: '#c7eee9', count: 3, duration: 850 }
  };
  const added = new Set();

  function animateIngredient(element, frames, duration, delay = 0) {
    drops.append(element);
    const animation = element.animate(frames, {
      duration, delay, easing: 'ease-in-out', fill: 'both'
    });
    animation.finished.then(() => element.remove(), () => element.remove());
  }

  function addIngredient(name) {
    added.add(name);
    const amber = added.has('masala') ? 1 : 0;
    $('mLiquid').setAttribute('fill', amber === 1 ? '#c9741a' : '#cdeedd');
    const hasIce = added.has('ice');
    mixGlass.classList.toggle('has-ice', hasIce);
    mixGlass.style.setProperty('--masala-tint-opacity', amber);
    $('masalaGlassPhoto').style.opacity = hasIce ? amber : 0;
    $('ice').style.opacity = hasIce ? '1' : '0';
    $('mixStatus').textContent = `${ingredients[name].label} added.`;
  }

  function mix(name, button) {
    if (button.dataset.mixing) return;
    if (reducedMotion.matches) {
      addIngredient(name);
      return;
    }
    button.dataset.mixing = 'true';
    const ingredient = ingredients[name];
    const stage = drops.getBoundingClientRect();
    const glass = mixGlass.getBoundingClientRect();
    const bowl = button.getBoundingClientRect();
    const x = glass.left + glass.width / 2 - stage.left;
    const rim = glass.top + glass.height * .05 - stage.top;
    const lift = Math.min(90, Math.max(36, rim * .35));
    const startX = bowl.left + bowl.width / 2 - stage.left;
    const startY = bowl.top + bowl.height * .35 - stage.top;
    const above = rim - lift;

    if (name === 'lemon') {
      const squeeze = document.createElement('img');
      squeeze.className = 'lemon-squeeze';
      squeeze.src = 'assets/lemon-squeeze.webp';
      squeeze.alt = '';
      animateIngredient(squeeze, [
        { transform: `translate(${startX}px,${startY}px) translate(-28%,-95%) scale(.4) rotate(-24deg)`, opacity: 0 },
        { transform: `translate(${x}px,${above}px) translate(-28%,-95%) scale(1) rotate(-10deg)`, opacity: 1, offset: .33 },
        { transform: `translate(${x}px,${above + 7}px) translate(-28%,-95%) scale(1.06,.77) rotate(-18deg)`, opacity: 1, offset: .56 },
        { transform: `translate(${x}px,${above + 3}px) translate(-28%,-95%) scale(.98,.88) rotate(-12deg)`, opacity: 1, offset: .77 },
        { transform: `translate(${x + 70}px,${above - 36}px) translate(-28%,-95%) scale(.78)`, opacity: 0 }
      ], 1350);
    }

    for (let index = 0; index < ingredient.count; index++) {
      const particle = document.createElement('span');
      particle.className = `mix-particle ${name}`;
      particle.style.setProperty('--particle-color', ingredient.color);
      const scatter = ((index * 13) % 19) - 9;
      const spread = name === 'lemon' ? scatter * .6 : scatter * 1.9;
      const wait = name === 'lemon' ? 475 + index * 42 : index * (name === 'ice' ? 95 : 15);
      const originX = name === 'lemon' ? x + scatter * .35 : startX + scatter;
      const originY = name === 'lemon' ? above + 9 : startY;
      const drift = name === 'ice' ? 180 + index * 65 : scatter * 9;
      animateIngredient(particle, [
        { transform: `translate(${originX}px,${originY}px) scale(.65)`, opacity: 0 },
        { transform: `translate(${x + spread * 1.6}px,${above + Math.abs(scatter) * 1.4}px) rotate(${drift * .45}deg)`, opacity: 1, offset: name === 'lemon' ? .20 : .58 },
        { transform: `translate(${x + spread}px,${rim + 13}px) rotate(${drift}deg)`, opacity: .9, offset: .88 },
        { transform: `translate(${x + spread}px,${rim + 28}px) scale(.48)`, opacity: 0 }
      ], name === 'lemon' ? 440 : 545, wait);
    }

    setTimeout(() => {
      addIngredient(name);
      const ripple = document.createElement('span');
      ripple.className = 'mix-ripple';
      animateIngredient(ripple, [
        { transform: `translate(${x}px,${rim + 14}px) translateX(-50%) scale(.25)`, opacity: .9 },
        { transform: `translate(${x}px,${rim + 14}px) translateX(-50%) scale(1)`, opacity: 0 }
      ], 440);
    }, name === 'lemon' ? 850 : 540);

    setTimeout(() => delete button.dataset.mixing, ingredient.duration);
  }

  document.querySelectorAll('.bowl').forEach(button => {
    button.addEventListener('click', () => mix(button.dataset.ingredient, button));
  });

  const el = {
    hero: $('hero'), pour: $('pour'), masala: $('masala'),
    heroTitle: $('heroTitle'), heroBottle: $('heroBottle'),
    marble: $('marble'), hint: $('hint'),
    pourMover: $('pourMover'), glassWrap: $('glassWrap'),
    stream: $('stream'), liquid: $('liquid'), mouth: $('mouth'),
    mSub: $('mSub'), bar: $('bar')
  };

  for (const id of ['heroPhoto', 'pourPhoto']) {
    const photo = $(id);
    const showPhoto = () => {
      if (photo.naturalWidth) photo.classList.add('is-loaded');
    };
    photo.addEventListener('load', showPhoto, { once: true });
    showPhoto();
  }

  for (const glass of document.querySelectorAll('.glass-wrap')) {
    const photo = glass.querySelector('.glass-photo');
    if (!photo) continue;
    const showGlass = () => {
      if (photo.naturalWidth) glass.classList.add('has-photo');
    };
    photo.addEventListener('load', showGlass, { once: true });
    showGlass();
  }

  const soundToggle = $('soundToggle');
  const bottleSound = $('bottleSound');
  let soundEnabled = false;
  let bottleOpened = false;

  function playBottleSound() {
    bottleSound.currentTime = 0;
    bottleSound.play().catch(() => {});
  }

  soundToggle.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundToggle.textContent = soundEnabled ? 'Sound on' : 'Sound off';
    soundToggle.setAttribute('aria-pressed', String(soundEnabled));
    if (soundEnabled) playBottleSound();
    else bottleSound.pause();
  });

  /* ---------- SCENE 1 ---------- */
  function hero(p) {
    const e = ease(p);
    // big title scales/fades, bottle drifts up & slightly rotates
    el.heroTitle.style.transform = `scale(${lerp(.95, 1.03, e)})`;
    el.heroTitle.style.opacity = seg(p, .03, .27) * (1 - seg(p, .7, .99));
    el.hint.style.opacity = .6 * (1 - seg(p, 0, .1));
    el.heroBottle.style.transform = `translateY(${lerp(0, -4, e) + Math.sin(Math.PI * p) * 2.5}vh) scale(${lerp(1, 1.12, e)}) rotate(${lerp(0, 8, seg(p, .6, 1))}deg)`;
    $('heroPhoto').style.transform = el.heroBottle.style.transform;
    $('bottleRim').style.transform = el.heroBottle.style.transform;
    $('bottleLip').style.transform = el.heroBottle.style.transform;
    const reach = ease(seg(p, .19, .34));
    const press = ease(seg(p, .34, .47));
    const withdraw = ease(seg(p, .51, .71));
    if (p < .30) bottleOpened = false;
    if (!bottleOpened && press >= .29) {
      bottleOpened = true;
      if (soundEnabled) playBottleSound();
    }
    const bottlebox = $('heroPhoto').getBoundingClientRect();
    const hand = $('pressHand');
    const stage = hand.parentElement.getBoundingClientRect();
    // Register the tip of the hand cutout with the center of the bottle opening.
    const mouthX = bottlebox.left + bottlebox.width * .50 - stage.left;
    const mouthY = bottlebox.top + bottlebox.height * .009 - stage.top;
    const handLeft = mouthX - hand.offsetWidth * .06;
    const handTop = mouthY - hand.offsetHeight + press * bottlebox.height * .052;
    hand.style.left = `${handLeft}px`;
    hand.style.top = `${handTop}px`;
    hand.style.opacity = reach * (1 - withdraw);
    hand.style.transform = `translate(${lerp(stage.width * .3, 0, reach) + withdraw * stage.width * .35}px,${(1 - reach) * -65 - withdraw * 75}px)`;
    el.marble.setAttribute('cy', lerp(62, 96, press));
  }

  /* ---------- SCENE 2 ---------- */
  function pour(p) {
    // bottle: rises into view, tips, pours
    const enter = ease(seg(p, 0, .2));
    const tip = ease(seg(p, .15, .5));
    const rot = -tip * 112;
    el.pourMover.style.opacity = enter;
    el.pourMover.style.transform = `translate(0,0) rotate(${rot}deg)`;

    // align mouth horizontally over glass centre as it tips
    const g = el.glassWrap.getBoundingClientRect();
    const m = el.mouth.getBoundingClientRect();
    const dx = (g.left + g.width / 2) - (m.left + m.width / 2);
    const dy = (g.top - 70) - (m.top + m.height / 2);
    el.pourMover.style.transform = `translate(${dx * tip}px,${dy * tip}px) rotate(${rot}deg)`;

    const stage = el.stream.parentElement.getBoundingClientRect();
    el.stream.setAttribute('viewBox', `0 0 ${stage.width} ${stage.height}`);
    const fill = ease(seg(p, .48, .92));
    const mover = el.pourMover;
    const photo = $('pourPhoto');
    const pivotX = mover.offsetWidth / 2;
    const pivotY = mover.offsetHeight / 2;
    const transform = new DOMMatrix(getComputedStyle(mover).transform);
    const outlet = new DOMPoint(
      photo.offsetLeft + photo.offsetWidth / 2 - pivotX,
      photo.offsetTop + photo.offsetHeight * .011 - pivotY
    ).matrixTransform(transform);
    const startX = mover.offsetLeft + pivotX + outlet.x;
    const startY = mover.offsetTop + pivotY + outlet.y;
    const endX = g.left + g.width / 2 - stage.left;
    $('pourSoda').style.setProperty('--fill', fill);
    const endY = $('pourSoda').getBoundingClientRect().top - stage.top;
    const span = Math.max(0, endY - startY);
    const flow = seg(p, .42, .52) * (1 - seg(p, .88, .98));
    const turn = startX - 16;
    const width = 2 + flow * (4 + Math.sin(performance.now() / 85) * .8);
    const left = `C ${turn} ${startY + span * .18}, ${endX - 3} ${endY - span * .26}, ${endX - 2} ${endY}`;
    const right = `C ${endX + 4} ${endY - span * .28}, ${turn + width} ${startY + span * .16}, ${startX + width} ${startY}`;
    $('flow-body').setAttribute('d', `M ${startX} ${startY} ${left} L ${endX + 2} ${endY} ${right} Z`);
    $('flow-glint').setAttribute('d', `M ${startX + 2} ${startY} ${left}`);
    $('flow-glint').setAttribute('stroke-dashoffset', -performance.now() / 8);
    const ripple = $('pour-ripple');
    const wave = (performance.now() % 440) / 440;
    ripple.setAttribute('cx', endX);
    ripple.setAttribute('cy', endY);
    ripple.setAttribute('rx', lerp(3, 22, wave));
    ripple.setAttribute('ry', lerp(1, 5, wave));
    ripple.style.opacity = (1 - wave) * flow;
    el.stream.style.opacity = span > 0 ? flow : 0;
    el.liquid.setAttribute('y', lerp(290, 40, fill));

    // bubbles rise
    bub.forEach(b => {
      b.y -= b.v; if (b.y < 30) b.y = 290;
      b.el.setAttribute('cx', b.x + Math.sin(b.y / 12) * 3);
      b.el.setAttribute('cy', b.y);
      b.el.setAttribute('r', b.r);
      b.el.style.opacity = fill > .05 ? .6 : 0;
    });
  }

  /* ---------- SCENE 3 ---------- */
  function masala(progress) {
    el.mSub.style.opacity = seg(progress, 0, .1);
  }

  /* ---------- loop ---------- */
  function frame() {
    if (reducedMotion.matches) {
      el.heroTitle.style.opacity = 1;
      el.liquid.setAttribute('y', 55);
      $('pourSoda').style.setProperty('--fill', 1);
    } else {
      hero(prog(el.hero));
      pour(prog(el.pour));
      masala(prog(el.masala));
    }
    el.bar.style.width = (scrollY / (document.documentElement.scrollHeight - innerHeight) * 100) + '%';
    requestAnimationFrame(frame);
  }
  frame();

  // smooth anchor nav
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = document.querySelector(a.getAttribute('href')); if (!t) return;
    e.preventDefault(); scrollTo({ top: t.offsetTop, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  }));
})();
