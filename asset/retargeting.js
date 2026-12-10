(() => {
  const demo = document.querySelector('#retargeting-demo');
  const find = (selector) => demo.querySelector(selector);
  const motion = find('#retargeting-motion');
  const slider = find('#retargeting-step');
  const stepLabel = find('#retargeting-step-label');
  const play = find('#retargeting-play');
  const moving = find('.retargeting-moving');
  const intermediate = find('[data-pose="intermediate"]');
  const buttons = demo.querySelectorAll('[data-method]');
  const methodNote = find('#retargeting-method-note');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const sqpBudgets = [1, 2, 3, 5, 8, 12, 18, 24, 30];
  const methods = {
    gmr: {
      folder: 'gmr',
      last: 6,
      note: 'Five copies of frame zero precede the original frame. Each solve starts from the previous result.',
      label: (i) => i ? `Solve ${i} of 6` : 'Default robot pose',
    },
    im: {
      folder: 'interactionmesh',
      last: 9,
      note: 'Holosoma defaults to 50 SQP iterations for frame zero and 10 thereafter. The demo increases the first-frame budget up to the benchmark setting of 30.',
      label: (i) => i ? `SQP budget: ${sqpBudgets[i - 1]}` : 'Initial IK seed',
    },
    global64: {
      folder: 'global64',
      last: 64,
      note: 'Local GMR solves start from the default pose and 63 Sobol seeds. The sequence shows the best fit found so far.',
      label: (i) => i ? `Best after ${i} of 64 seeds` : 'Default robot pose',
    },
    tpose10: {
      folder: 'tpose10',
      last: 10,
      note: 'We first fit the robot to the T-pose with five successive GMR solves, then follow the interpolated poses to the first reference frame.',
      label: (i) => i === 0 ? 'Canonical T-pose' : i === 10 ? 'Original frame 0' : `Interpolation ${i} of 10`,
    },
  };

  let method = 'tpose10';
  let initialized = false;
  let visible = false;
  let playing = !reduceMotion.matches;
  let hovering = false;
  let focused = false;
  let touchInspecting = false;
  let playWhileInspecting = false;
  let timer;
  let frames = [];

  function showStep(index) {
    slider.value = index;
    const label = methods[method].label(index);
    slider.setAttribute('aria-valuetext', label);
    stepLabel.textContent = label;
    intermediate.src = frames[index];
  }

  function isPlaying() {
    const inspecting = hovering || focused || touchInspecting;
    return playing && (!inspecting || playWhileInspecting);
  }

  function schedulePlayback() {
    clearTimeout(timer);
    const running = isPlaying();
    play.textContent = running ? 'Ⅱ' : '▶';
    play.setAttribute('aria-label', running ? 'Pause initialization' : 'Play initialization');
    if (!running || !initialized || !visible || document.hidden) return;

    const current = Number(slider.value);
    const last = methods[method].last;
    const delay = current === 0 ? 450 : current === last ? 900 : method === 'global64' ? 85 : 280;
    timer = setTimeout(() => {
      showStep(current === last ? 0 : current + 1);
      schedulePlayback();
    }, delay);
  }

  function loadSequence() {
    initialized = true;
    const {folder, last} = methods[method];
    const path = `asset/retargeting/${motion.value}`;
    frames = Array.from({length: last + 1}, (_, i) =>
      `${path}/${folder}/${String(i).padStart(3, '0')}.webp`);
    find('[data-pose="start"]').src = frames[0];
    find('[data-pose="final"]').src = frames[last];
    find('[data-pose="target"]').src = `${path}/reference.png`;
    slider.max = last;
    showStep(0);
    const sequence = frames;
    const preload = () => {
      if (sequence !== frames) return;
      for (const url of sequence.slice(1, -1)) {
        const image = new Image();
        image.fetchPriority = 'low';
        image.src = url;
      }
    };
    if ('requestIdleCallback' in window) requestIdleCallback(preload, {timeout: 350});
    else setTimeout(preload, 0);
    schedulePlayback();
  }

  buttons.forEach((button) => button.addEventListener('click', () => {
    method = button.dataset.method;
    methodNote.textContent = methods[method].note;
    buttons.forEach((item) => item.setAttribute('aria-pressed', item === button));
    loadSequence();
  }));

  motion.addEventListener('change', loadSequence);
  moving.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse') return;
    hovering = true;
    playWhileInspecting = false;
    schedulePlayback();
  });
  moving.addEventListener('pointerleave', (event) => {
    if (event.pointerType !== 'mouse') return;
    hovering = false;
    schedulePlayback();
  });
  moving.addEventListener('pointerup', (event) => {
    if (event.pointerType === 'mouse' || event.target.closest('.retargeting-playback')) return;
    touchInspecting = !touchInspecting;
    moving.toggleAttribute('data-inspecting', touchInspecting);
    playWhileInspecting = false;
    schedulePlayback();
  });
  moving.addEventListener('focusin', () => {
    focused = true;
    schedulePlayback();
  });
  moving.addEventListener('focusout', (event) => {
    if (moving.contains(event.relatedTarget)) return;
    focused = false;
    playWhileInspecting = false;
    schedulePlayback();
  });
  slider.addEventListener('input', () => {
    if (!initialized) loadSequence();
    playing = false;
    showStep(Number(slider.value));
    schedulePlayback();
  });
  play.addEventListener('click', () => {
    if (!initialized) loadSequence();
    playing = !isPlaying();
    playWhileInspecting = playing;
    schedulePlayback();
  });
  document.addEventListener('visibilitychange', schedulePlayback);
  reduceMotion.addEventListener('change', () => {
    playing = !reduceMotion.matches;
    schedulePlayback();
  });

  if ('IntersectionObserver' in window) {
    const preloader = new IntersectionObserver(([entry], observer) => {
      if (!entry.isIntersecting) return;
      if (!initialized) loadSequence();
      observer.disconnect();
    }, {rootMargin: '180px 0px'});
    preloader.observe(demo);

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedulePlayback();
    });
    visibility.observe(moving);
  } else {
    visible = true;
    loadSequence();
  }
})();
