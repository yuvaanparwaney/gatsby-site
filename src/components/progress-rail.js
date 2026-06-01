export function initProgressRail(sections) {
  const rail = document.createElement('nav');
  rail.className = 'sa-rail';
  rail.setAttribute('aria-label', 'Section navigation');

  const track = document.createElement('div');
  track.className = 'sa-rail__track';
  track.style.setProperty('--notch-count', sections.length);

  const fill = document.createElement('div');
  fill.className = 'sa-rail__fill';
  track.appendChild(fill);

  const notches = sections.map((sec, i) => {
    const notch = document.createElement('button');
    notch.className = 'sa-notch';
    notch.setAttribute('aria-label', `Jump to section ${sec.number}: ${sec.title}`);
    notch.style.top = `${(i / (sections.length - 1)) * 100}%`;

    const dot = document.createElement('span');
    dot.className = 'sa-notch__dot';
    notch.appendChild(dot);

    notch.addEventListener('click', () => {
      const target = document.getElementById(`c-${sec.id}`);
      if (target && window._lenis) {
        window._lenis.scrollTo(target, { offset: 0, duration: 1.4 });
      } else if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });

    track.appendChild(notch);
    return notch;
  });

  rail.appendChild(track);
  document.body.appendChild(rail);

  function setActive(index) {
    notches.forEach((n, i) => n.classList.toggle('is-active', i === index));
    const pct = sections.length > 1 ? (index / (sections.length - 1)) * 100 : 0;
    fill.style.height = pct + '%';
  }

  setActive(0);

  return { setActive, notches };
}
