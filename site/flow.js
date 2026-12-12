const flow = document.querySelector('#how-it-works');
if (flow) {
  const panels = [...flow.querySelectorAll('[data-flow-panel]')];
  const steps = [...flow.querySelectorAll('[data-flow-step]')];
  const paths = [...flow.querySelectorAll('[data-flow-path]')];
  const play = flow.querySelector('#flow-play');
  const previous = flow.querySelector('#flow-prev');
  const next = flow.querySelector('#flow-next');
  const caption = flow.querySelector('#flow-caption');
  const announcement = flow.querySelector('#flow-announcement');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const journeys = {
    startup: { title: 'Make your startup visible.', copy: 'Add your name, services, product screenshots, and the support you need. Choose a sector through a simple onboarding flow.', label: 'Your startup', profile: 'Show what you’re building.', tags: ['Services', 'Product screenshots', 'Needs'], fit: 'Explore needs and offers by sector. Find contributors whose resources align with your startup’s next step.' },
    contributor: { title: 'Put what you can offer to work.', copy: 'Describe the resources, services, expertise, or in-kind support you can provide. Select a sector and explore the needs you could help meet.', label: 'Your contribution', profile: 'Show what you can provide.', tags: ['Capital', 'Expertise', 'In-kind support'], fit: 'Explore startup needs and find where your resources, time, or expertise could help.' },
    connect: { title: 'Find the people you want to build with.', copy: 'Explore individuals, teams, and companies. Use sector interests and shared needs to understand who could be a useful connection.', label: 'Your interests', profile: 'Find your next collaborator.', tags: ['Individuals', 'Teams', 'Companies'], fit: 'Discover people and organizations with shared interests, complementary skills, or relevant projects.' },
  };
  let step = 0;
  let timer;
  let wantsPlayback = !reducedMotion.matches;
  let visible = false;
  function stopTimer() { clearTimeout(timer); timer = undefined; }
  function schedule() {
    stopTimer();
    const running = wantsPlayback && visible && !document.hidden;
    flow.classList.toggle('flow-playing', running);
    flow.classList.toggle('flow-paused', !running);
    play.textContent = wantsPlayback ? 'Pause animation' : 'Play animation';
    if (running) timer = setTimeout(() => show((step + 1) % panels.length), 6500);
  }
  function show(index, manual = false) {
    step = (index + panels.length) % panels.length;
    panels.forEach((panel, i) => { panel.hidden = i !== step; });
    steps.forEach((button, i) => {
      button.classList.toggle('is-complete', i < step);
      if (i === step) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    caption.textContent = `Step ${step + 1} of ${panels.length}: ${panels[step].querySelector('h3').textContent}`;
    if (manual) { wantsPlayback = false; announcement.textContent = caption.textContent; }
    schedule();
  }
  function selectPath(path) {
    const journey = journeys[path];
    if (!journey) return;
    paths.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.flowPath === path)));
    flow.querySelectorAll('[data-branch]').forEach(item => item.classList.toggle('is-selected', item.dataset.branch === path));
    for (const [id, text] of Object.entries({ 'flow-share-title': journey.title, 'flow-share-copy': journey.copy, 'flow-profile-label': journey.label, 'flow-profile-title': journey.profile, 'flow-fit-copy': journey.fit })) flow.querySelector(`#${id}`).textContent = text;
    const tags = flow.querySelector('#flow-resource-tags');
    tags.replaceChildren(...journey.tags.map(text => { const tag = document.createElement('span'); tag.textContent = text; return tag; }));
  }
  steps.forEach((button, i) => button.addEventListener('click', () => show(i, true)));
  paths.forEach(button => button.addEventListener('click', () => { selectPath(button.dataset.flowPath); show(1, true); }));
  previous.addEventListener('click', () => show(step - 1, true));
  next.addEventListener('click', () => show(step + 1, true));
  play.addEventListener('click', () => { wantsPlayback = !wantsPlayback; schedule(); });
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) wantsPlayback = false; schedule(); });
  flow.addEventListener('focusin', event => { if (event.target !== play) { wantsPlayback = false; schedule(); } });
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => { visible = entries[0].isIntersecting; schedule(); }, { threshold: .15 }).observe(flow);
  else visible = true;
  flow.classList.add('flow-ready');
  play.hidden = false;
  flow.querySelector('#flow-controls').hidden = false;
  selectPath('startup');
  show(0);
}
