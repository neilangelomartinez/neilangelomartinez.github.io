(() => {
  const controls = document.querySelector('.demo-controls');
  const captions = {
    original: 'Originals · 4:5 anniversary and 1:1 Mama',
    square: 'Square · 1:1 · 1080 × 1080',
    portrait: 'Portrait · 9:16 · 1080 × 1920'
  };
  const concepts = document.querySelector('.concepts');
  const images = concepts.querySelectorAll('img');
  images.forEach(image => { image.dataset.original = image.getAttribute('src'); });
  controls.hidden = false;
  controls.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', () => {
      const crop = button.dataset.crop;
      controls.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-pressed', 'true');
      images.forEach(image => {
        // The original Mama artwork is already square.
        image.src = image.dataset[crop] || image.dataset.original;
      });
      concepts.dataset.frame = crop;
      const note = document.querySelector('#crop-note');
      note.textContent = captions[crop];
      const bar = document.querySelector('[data-mobile-cta]:not(.hidden)');
      const bottom = window.innerHeight - (bar?.offsetHeight || 0);
      const overlap = note.getBoundingClientRect().bottom - bottom;
      if (overlap > 0 && controls.getBoundingClientRect().top - overlap > 90) {
        window.scrollBy(0, overlap + 12);
      }
    });
  });

  const name = document.querySelector('#campaign-name');
  const preview = document.querySelector('#campaign-preview');
  function updatePreview() {
    const url = new URL('https://example.org/shop?utm_source=meta&utm_medium=paid_social');
    const campaign = name.value.trim();
    url.searchParams.set('utm_campaign', campaign);
    preview.value = campaign ? url.href : 'Enter a campaign name to preview the link.';
  }
  name.disabled = false;
  name.addEventListener('input', updatePreview);
  updatePreview();

  // Read only public PR metadata when this section comes into view.
  const status = document.querySelector('#pr-state');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      fetch('https://api.github.com/repos/sricharanreddycheruku/ml-failure-lab/pulls/177',
        { credentials: 'omit', referrerPolicy: 'no-referrer' })
        .then(response => response.ok ? response.json() : null)
        .then(pr => {
          if (pr?.user?.login !== 'neilangelomartinez') return;
          status.textContent = pr.merged_at ? 'Merged' : pr.state === 'closed' ? 'Closed' : 'Open for review';
        })
        .catch(() => {}); // Keep the dated submission when offline or rate-limited.
    });
    observer.observe(status);
  }
})();
