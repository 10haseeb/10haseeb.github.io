const toggle = document.querySelector('#toggle');
const menu = document.querySelector('nav');

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.textContent = open ? 'Close ×' : 'Menu ☰';
  menu.classList.toggle('open', open);
}

toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
document.addEventListener('click', event => {
  if (!event.target.closest('header')) setMenu(false);
});

const viewer = document.querySelector('#image-viewer');
const screenshot = viewer.querySelector('img');
document.querySelectorAll('.preview').forEach(link => {
  link.addEventListener('click', event => {
    if (!viewer.showModal || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    screenshot.src = link.href;
    screenshot.alt = link.querySelector('img').alt;
    viewer.showModal();
  });
});
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});

// Weekly CAD cents from assets/cash.xlsx, net of settlements.
// Columns: collections, operating expenses, suppliers plus principal and interest.
const weekly = [
  [495800,2077925,1015600],
  [327700,784000,397195],
  [4689550,1422067,257600],
  [943000,32431,876315],
  [0,2012500,471500],
  [0,1057960,1124350],
  [2816000,1421982,258205],
  [1785400,103366,256400],
  [2675300,2028000,737900],
  [2429500,884425,0],
  [0,1383416,419230],
  [2383200,96721,255200],
  [3384350,2010500,791000]
];
function forecast(delay, increase) {
  let cash = 3200000;
  return weekly.map(([, costs, fixed], week) => {
    const collected = weekly[week - delay]?.[0] ?? 0;
    cash += collected - fixed - Math.round(costs * (100 + increase) / 100);
    return cash / 100;
  });
}

const simulator = document.querySelector('#simulator');
const expense = simulator.querySelector('#expense');
const dollars = new Intl.NumberFormat('en-CA', {
  style: 'currency', currency: 'CAD', maximumFractionDigits: 0
});
const money = dollars.format;
const target = 15000;
function updateForecast() {
  const delay = Number(simulator.querySelector(':checked').value);
  const balances = forecast(delay, expense.valueAsNumber);
  const low = Math.min(...balances);
  const gap = balance => Math.max(0, target - balance);
  simulator.querySelector('#pct').textContent = expense.value + '%';
  expense.setAttribute('aria-valuetext', expense.value + '%');
  simulator.querySelector('#ending').textContent = money(balances[12]);
  simulator.querySelector('#peak').textContent = money(gap(low));
  simulator.querySelector('tbody').innerHTML = balances.map((v,i) =>
    '<tr><th scope="row">'+(i+1)+'</th><td>'+money(v)+'</td><td>'+money(gap(v))+'</td></tr>').join('');

  const step = low < -60000 ? 40000 : 20000;
  const bottom = Math.floor(Math.min(low,0)/step)*step;
  const y = v => 14 + 170*(40000-v)/(40000-bottom);
  const points = balances.map((v,i) => [62+i*37,y(v)]);
  let svg = '';
  for (let v = bottom; v <= 40000; v += step) {
    svg += `<path stroke="#d9e4eb" d="M62 ${y(v)}h444"/><text x="52" y="${y(v)+5}" text-anchor="end">${v/1000}k</text>`;
  }
  svg += `<path stroke="#b07723" stroke-dasharray="6 6" stroke-width="2" d="M62 ${y(target)}h444"/>
    <polyline points="${points.join(' ')}" stroke="#107872" fill="none" stroke-width="4"/>
    <text x="62" y="212">Week 1</text><text x="506" y="212" text-anchor="end">Week 13</text>`;
  points.forEach(([x,y],i) => {
    svg += `<circle cx="${x}" cy="${y}" r="5" fill="#107872"><title>Week ${i+1} · ${money(balances[i])}</title></circle>`;
  });
  simulator.querySelector('#plot').innerHTML = svg;
}
simulator.addEventListener('input', updateForecast);
updateForecast();
simulator.hidden = false;

// Both the project cards and existing links can open a case study.
function openProject(id) {
  const panel = document.getElementById('modal-' + id);
  if (!panel || panel.open) return;
  panel.showModal();
  panel.scrollTop = 0;
}
document.querySelectorAll('[data-project]').forEach(card => {
  card.addEventListener('click', () => openProject(card.dataset.project));
});
document.querySelectorAll('.case-modal').forEach(panel => {
  panel.addEventListener('click', event => {
    if (event.target === panel) panel.close();
  });
});
document.querySelectorAll('a[href="#simulator"]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openProject('simulator');
  });
});
function openLinkedProject() {
  const key = location.hash.slice(1);
  const card = document.querySelectorAll('[data-project]');
  const target = Array.from(card).find(item => item.dataset.project === key);
  if (target) {
    target.focus();
    openProject(key);
  }
}
window.addEventListener('hashchange', openLinkedProject);
openLinkedProject();