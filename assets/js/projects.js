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
})();
