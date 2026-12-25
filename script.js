// Fill these fields with public links. Keep unused values empty.
const profile = {
  name: "Noorafsha Osman",
  email: "noorafshaosman@gmail.com",
  github: "https://github.com/noorafshaosman",
  linkedin: "https://www.linkedin.com/in/noorafsha-osman-543524438/",
  location: "Kolkata, West Bengal, India",
  resume: ""
};
const projects = [
  {kind:"Hackathon · Leave planner", url:"",
   note:"I put the overlap warning beside the dates so I can check team coverage without leaving the calendar. A teammate has booked 9 December.",
   demo:'Choose a day in December<div id="days"><button>8 Dec</button><button>9 Dec</button><button>10 Dec</button></div><output>Select a date to check availability.</output>'},
  {kind:"Layout study · HTML & CSS", url:"",
   note:"For this independent Myntra study, I practised changing a promotion without shifting the rest of the page. The banner keeps its size while the text rotates.",
   demo:'<div class="sale" aria-live="polite">Free shipping</div><button>Next offer ↻</button>'},
  {kind:"Interface study · CSS Grid", url:"",
   note:"I used named grid areas to organise balance, expenses and savings. Try this small JavaScript example of how two of those numbers relate.",
   demo:'<label>Monthly income of ₹20,000<br>Adjust expenses<input type="range" min="0" max="20000" value="11600" step="100"></label><output></output>'}
];
const $ = selector => document.querySelector(selector);
function link(target,label,url) {
  if(!url) return;
  const a = document.createElement('a');
  a.href = url;
  a.className = 'underline';
  a.textContent = label + ' ↗';
  $(target).append(a);
}
document.querySelectorAll('[data-name]').forEach(item => item.textContent = profile.name);
document.querySelectorAll('[data-location]').forEach(item => item.textContent = profile.location);
$('#email').href = 'mailto:' + profile.email;
$('#email span').textContent = profile.email;

// Reuse the footer icons so all three sets of links stay in sync.
document.querySelectorAll('[data-network]').forEach(anchor => {
  const url = profile[anchor.dataset.network];
  if (!url) {
    anchor.remove();
    return;
  }
  anchor.href = url;
  document.querySelectorAll('.compact-socials').forEach(group => {
    group.append(anchor.cloneNode(true));
  });
});
link('#links','Résumé',profile.resume);

let copyTimer;
$('#copy-email').addEventListener('click', async () => {
  const status = $('#copy-status');
  clearTimeout(copyTimer);
  status.textContent = '';
  try {
    await navigator.clipboard.writeText(profile.email);
    status.textContent = 'Email copied!';
  } catch {
    status.textContent = 'Copy unavailable. Select the address and copy it manually.';
  }
  copyTimer = setTimeout(() => status.textContent = '', 4000);
});

const form = $('#contact-form');
form.querySelector('button').disabled = false;
form.addEventListener('input', event => event.target.setCustomValidity(''));
form.addEventListener('submit', event => {
  event.preventDefault();
  for (const field of form.querySelectorAll('input, textarea')) {
    if (!field.value.trim()) {
      field.setCustomValidity('Please enter more than spaces.');
      field.reportValidity();
      return;
    }
  }
  const data = new FormData(form);
  const subject = data.get('subject').trim();
  const body = [
    'Name: ' + data.get('visitor').trim(),
    'Email: ' + data.get('email').trim(),
    '',
    data.get('message').trim().replace(/\r?\n/g, '\r\n')
  ].join('\r\n');
  const draft = $('#email').href + '?subject=' + encodeURIComponent(subject)
    + '&body=' + encodeURIComponent(body);
  window.location.href = draft;
});

function menu(open){
  $('#nav').classList.toggle('open',open);
  $('#menu').setAttribute('aria-expanded',String(open));
  $('#menu').textContent = open ? 'Close' : 'Menu';
}
$('#menu').onclick = () => menu(!$('#nav').classList.contains('open'));
document.addEventListener('click', event => {
  if (event.target !== $('#menu') && $('#nav').classList.contains('open')) menu(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('#nav').classList.contains('open')){
    menu(false);
    $('#menu').focus();
  }
});
const quick = $('#quick');
$('#quick a').onclick = event => {
  event.preventDefault();
  quick.hidePopover();
  if (location.hash !== '#work') history.pushState(null, '', '#work');
  $('#work').focus({preventScroll:true});
  $('#work').scrollIntoView();
};
document.addEventListener('focusin', event => {
  if ($('#nav').classList.contains('open') && !event.target.closest('#menu, #nav')) menu(false);
});
matchMedia('(max-width:740px)').addEventListener('change', () => menu(false));

// One shared dialog, with a different mini demo for each project.
const modal = $('dialog');
let opener;
modal.onclose = () => opener?.focus({preventScroll:true});
modal.querySelector('.close').onclick=()=>modal.close();
modal.onclick=e=>{
  const r=modal.getBoundingClientRect();
  if(e.target===modal && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) modal.close();
};
document.querySelectorAll('[data-id]').forEach(button=>{
  button.onclick=()=>{
    const index=Number(button.dataset.id);
    const project=projects[index];
    $('#kind').textContent=project.kind;
    $('#project-title').textContent=button.closest('article').querySelector('h3').textContent;
    $('#note').textContent=project.note;
    $('#demo').innerHTML=project.demo;
    $('#sources').replaceChildren();
    link('#sources','View project',project.url);
    if(index===0){
      const days=document.querySelectorAll('#days button');
      days.forEach(day => day.setAttribute('aria-pressed','false'));
      days.forEach((day,i)=>day.onclick=()=>{
        days.forEach(d=>d.setAttribute('aria-pressed',String(d===day)));
        $('output').textContent=i===1?'Overlap on 9 Dec. Check team coverage before approving.':day.textContent+' is clear. No overlapping requests.';
      });
    }else if(index===1){
      const offers=['Free shipping','Save \u20b9500','Buy 2, get 1'];
      let step=0;
      $('#demo button').onclick=()=>{
        step=(step+1)%offers.length;
        const banner=$('.sale');
        banner.textContent=offers[step];
        banner.classList.remove('flip');
        void banner.offsetWidth;
        banner.classList.add('flip');
      };
    }else{
      const input=$('#demo input');
      input.oninput=()=>{
        const cost=Number(input.value);
        $('output').textContent='Spent ₹'+cost.toLocaleString('en-IN')+' · Saved ₹'+(20000-cost).toLocaleString('en-IN');
      };
      input.oninput();
    }
    opener = button;
    modal.showModal();
  };
});

// Only animate on entry. Content stays visible if observation fails or is unavailable.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !reduced.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (!entry.target.matches(':focus-within')) entry.target.classList.add('entered');
    }
  });
  document.querySelectorAll('[data-reveal]').forEach(item => {
    if (item.getBoundingClientRect().top >= innerHeight) observer.observe(item);
    item.addEventListener('focusin', () => {
      observer.unobserve(item);
      item.classList.remove('entered');
    }, {once:true});
  });
}

const repeat = $('.track').cloneNode(true);
repeat.setAttribute('aria-hidden','true');
$('.band').append(repeat);

function updateScroll() {
  const page = document.documentElement;
  const progress = scrollY / Math.max(1, page.scrollHeight - innerHeight);
  page.style.setProperty('--read', Math.min(1, Math.max(0, progress)));
  page.style.setProperty('--drift', -Math.min(40, scrollY * .085) + 'px');
}
window.addEventListener('scroll', updateScroll, {passive:true});
window.addEventListener('resize', updateScroll);
window.addEventListener('pageshow', updateScroll);
document.addEventListener('toggle', updateScroll, true);
updateScroll();

// A small pointer-following effect for mouse users only.
const magnetic = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
document.querySelectorAll('.talk, .cta, #copy-email').forEach(button => {
  function reset() {
    button.style.translate = '';
  }
  button.addEventListener('pointermove', event => {
    if (!magnetic.matches || event.pointerType !== 'mouse') return;
    const rect = button.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    button.style.translate = (x * 8) + 'px ' + (y * 6) + 'px';
  });
  button.addEventListener('pointerleave', reset);
  magnetic.addEventListener('change', reset);
});
