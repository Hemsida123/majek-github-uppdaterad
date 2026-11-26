(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#navigation');
  const setMenu = open => {
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Stäng meny' : 'Öppna meny');
    navigation.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
  };
  menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  navigation.addEventListener('click', e => { if(e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {setMenu(false); menuButton.focus();}
    if (e.key === 'Tab' && menuButton.getAttribute('aria-expanded') === 'true') {
      const items = [menuButton, ...navigation.querySelectorAll('a')];
      if (e.shiftKey && document.activeElement === items[0]) {e.preventDefault();items.at(-1).focus();}
      else if (!e.shiftKey && document.activeElement === items.at(-1)) {e.preventDefault();items[0].focus();}
    }
  });
  matchMedia('(min-width:951px)').addEventListener('change', e => {if(e.matches)setMenu(false);});
  const dock=document.querySelector('.mobile-dock');
  const anchor=document.querySelector('.hero') || document.querySelector('.page-intro');
  if(anchor && 'IntersectionObserver' in window) new IntersectionObserver(entries => {
    dock.classList.toggle('visible', !entries[0].isIntersecting);
  }, {threshold:0}).observe(anchor);
  document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
    const chosen=button.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    let count=0;
    document.querySelectorAll('[data-category]').forEach(card=>{card.hidden=chosen!=='all'&&card.dataset.category!==chosen;if(!card.hidden)count++;});
    document.querySelector('#filter-status').textContent=`${count} arbeten visas.`;
  }));
  const dialog=document.querySelector('#lightbox');
  let lastPhoto;
  document.querySelectorAll('[data-lightbox]').forEach(button=>button.addEventListener('click',()=>{
    lastPhoto=button;
    dialog.querySelector('img').src=button.dataset.lightbox;
    dialog.querySelector('img').alt=button.querySelector('img').alt;
    dialog.querySelector('p').textContent=button.dataset.caption;
    document.body.classList.add('modal-open');
    dialog.showModal();
  }));
  dialog.querySelector('button').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>{document.body.classList.remove('modal-open');if(lastPhoto)lastPhoto.focus();});
})();
// Quote requests are posted to FormSubmit, never reported as delivered locally.
(() => {
  const form = document.querySelector('#quote-form');
  if (!form) return;
  const fields = [...form.querySelectorAll('input[type="file"]')];
  const status = document.querySelector('#file-status');
  const formStatus = document.querySelector('#form-status');
  const submit = form.querySelector('button[type="submit"]');
  const extensions = /\.(jpe?g|png|webp|pdf)$/i;
  const mimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
  const validateFiles = () => {
    fields.forEach(field => field.setCustomValidity(''));
    const files = fields.flatMap(field => [...field.files]);
    const badField = fields.find(field => [...field.files].some(file => !extensions.test(file.name) || (file.type && !mimeTypes.includes(file.type))));
    const total = files.reduce((sum, file) => sum + file.size, 0);
    let error = '';
    if (badField) error = 'Välj en bild i JPG, PNG eller WebP, eller en ritning i PDF.';
    else if (total > 8 * 1024 * 1024) error = 'Filerna är större än 8 MB tillsammans. Välj mindre filer eller mejla bilagorna separat till info@majek.se.';
    const invalid = badField || fields.find(field => field.files.length);
    if (error && invalid) invalid.setCustomValidity(error);
    status.textContent = error || (files.length ? `${files.length} ${files.length === 1 ? 'fil vald' : 'filer valda'} · ${total < 1024 * 1024 ? Math.ceil(total / 1024) + ' kB' : (total / 1024 / 1024).toFixed(1).replace('.', ',') + ' MB'}` : '');
    status.classList.toggle('form-error', !!error);
    if (error && invalid) invalid.closest('details')?.setAttribute('open', '');
    return !error;
  };
  fields.forEach(field => field.addEventListener('change', validateFiles));
  const script = document.querySelector('script[src*="script.js"]');
  form.querySelector('[name="_next"]').value = new URL('tack.html', script.src).href;
  let submitting = false;
  form.addEventListener('submit', event => {
    if (!validateFiles() || !form.reportValidity()) { event.preventDefault(); return; }
    if (['localhost','127.0.0.1',''].includes(location.hostname)) {
      event.preventDefault();
      formStatus.textContent = 'Förhandsvisning: uppgifterna är korrekt ifyllda. Inget har skickats. Formuläret skickar via FormSubmit när sidan är publicerad och info@majek.se har aktiverats.';
      formStatus.focus();
      return;
    }
    if (submitting) { event.preventDefault(); return; }
    submitting = true;
    submit.textContent = 'Går vidare till säkerhetskontroll…';
    form.setAttribute('aria-busy', 'true');
  });
  window.addEventListener('pageshow', () => {
    submitting = false;
    submit.textContent = 'Skicka offertförfrågan';
    form.removeAttribute('aria-busy');
  });
})();
