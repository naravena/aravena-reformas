const menu = document.querySelector('#menuBtn');
const toggle = document.querySelector('#serviceToggle');
const navigation = document.querySelector('#navigation');
function expand(control, open) {
  control.setAttribute('aria-expanded', open);
  document
    .getElementById(control.getAttribute('aria-controls'))
    .classList.toggle('open', open);
}
for (const control of [menu, toggle]) {
  control.onclick = () => {
    const open = control.getAttribute('aria-expanded') !== 'true';
    expand(control, open);
    if (open)
      document
        .querySelector(control === toggle ? '#catalog a' : '#mainNav a')
        .focus();
  };
}
function closeNavigation() {
  expand(menu, false);
  expand(toggle, false);
}
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (navigation.classList.contains('open')) menu.focus();
  else if (toggle.getAttribute('aria-expanded') === 'true') toggle.focus();
  closeNavigation();
});
document.addEventListener('click', (event) => {
  if (!event.target.closest('.mast') || event.target.closest('a'))
    closeNavigation();
});
document.addEventListener('focusin', (event) => {
  if (!event.target.closest('#navigation,#menuBtn')) closeNavigation();
});
matchMedia('(max-width: 1150px)').addEventListener('change', closeNavigation);
function updateContents() {
  const list = document.querySelector('.contents ol');
  if (!list) return;
  list.replaceChildren();
  for (const heading of document.querySelectorAll('main h2[id]')) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = '#' + heading.id;
    link.textContent = heading.textContent;
    item.append(link);
    list.append(item);
  }
}
document.addEventListener('aravena:language-changed', updateContents);
updateContents();
