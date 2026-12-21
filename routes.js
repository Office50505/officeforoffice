import{residences}from'./residences.js';

const routeViews=[...document.querySelectorAll('.route-view')];
routeViews.forEach(view=>view.setAttribute('data-lenis-prevent',''));
const main=document.querySelector('main'),wipe=document.querySelector('.route-wipe');
const apartmentsView=document.querySelector('.apartments-view'),detailView=document.querySelector('.detail-view');
let homeScroll=0,selectedResidence=residences[0];
const filterState={type:'all',beds:'all',sort:'relevant'};
const typeLabels={all:'All residences',basement:'Ground + basement',ground:'Ground floor',penthouse:'Penthouse duplex'};
const routeHash=()=>location.hash.slice(1),isRouteHash=hash=>hash==='apartments'||hash.startsWith('apartment-');

function cardMarkup(unit){return `<a class="apartment-card" href="#apartment-${unit.id}" data-unit="${unit.id}"><small>${unit.label}<br>Completion: ${unit.completion}</small><div class="card-plan"><img src="${unit.plan}" loading="lazy" decoding="async" alt="Floor plan for apartment ${unit.id}"></div><h2>No. ${unit.id}</h2><dl><dt>Bedrooms</dt><dd>${unit.beds}</dd><dt>Total area</dt><dd>${unit.total} m²</dd></dl></a>`}

function renderCatalogue(){
  let units=residences.filter(unit=>(filterState.type==='all'||unit.type===filterState.type)&&(filterState.beds==='all'||unit.beds===Number(filterState.beds)));
  if(filterState.sort==='area-up')units=[...units].sort((a,b)=>a.total-b.total);
  if(filterState.sort==='area-down')units=[...units].sort((a,b)=>b.total-a.total);
  apartmentsView.querySelector('.apartment-grid').innerHTML=units.length?units.map(cardMarkup).join(''):'<div class="empty-results"><strong>No matching residences</strong><p>Reset the filters to see all available homes.</p></div>';
  apartmentsView.querySelector('.results-count').textContent=`${units.length} ${units.length===1?'residence':'residences'}`;
  apartmentsView.querySelector('.filter-summary').textContent=filterState.type==='all'&&filterState.beds==='all'?'All residences':`${typeLabels[filterState.type]}${filterState.beds==='all'?'':` · ${filterState.beds} bedrooms`}`;
}

function renderDetail(unit){
  selectedResidence=unit;
  detailView.innerHTML=`<button class="route-home" type="button">Solenne Residences</button><div class="exact-unit"><div class="unit-title"><h1>No. ${unit.id}</h1><span>${unit.label}<br>Completion: ${unit.completion}</span></div><div class="exact-plans"><figure><img src="${unit.plan}" alt="Floor plan for apartment ${unit.id}"><figcaption>${unit.label} plan</figcaption></figure><button class="plan-plus" type="button" aria-label="Expand floor plan" aria-expanded="false">+</button></div></div><aside><dl><dt>Bedrooms</dt><dd>${unit.beds}</dd><dt>Interior area</dt><dd>${unit.interior} m²</dd><dt>Terrace</dt><dd>${unit.terrace} m²</dd>${unit.garden?`<dt>Garden</dt><dd>${unit.garden} m²</dd>`:''}<dt>Total area</dt><dd>${unit.total} m²</dd></dl><div class="unit-diagram"><img src="/assets/era/blocks.svg" alt="Building diagram"><img src="/assets/era/block-1.svg" alt="Selected building"></div><div class="detail-tabs"><button class="active" type="button" data-detail="info">Info</button><button type="button" data-detail="benefits">Benefits</button></div><p class="detail-copy">${unit.info}</p><div class="detail-actions"><button class="request-button" type="button">Submit a request</button><a class="download-plan" href="${unit.plan}" download="Solenne-Residences-${unit.id}-plan.webp">Download plan</a></div></aside><div class="detail-gallery"><img src="/assets/era/interior-1.webp" loading="lazy" decoding="async" alt="Interior of apartment ${unit.id}"></div>`;
}

function applyRoute(hash,{restore=true}={}){
  if(hash==='apartments'){
    routeViews.forEach(view=>view.classList.toggle('active',view===apartmentsView));apartmentsView.scrollTo(0,0);main.style.visibility='hidden';document.body.classList.add('route-open');return;
  }
  if(hash.startsWith('apartment-')){
    const id=hash.replace('apartment-','');renderDetail(residences.find(unit=>unit.id===id)||residences[0]);routeViews.forEach(view=>view.classList.toggle('active',view===detailView));detailView.scrollTo(0,0);main.style.visibility='hidden';document.body.classList.add('route-open');return;
  }
  routeViews.forEach(view=>view.classList.remove('active'));main.style.visibility='';document.body.classList.remove('route-open');if(restore)requestAnimationFrame(()=>scrollTo(0,homeScroll));
}

function navigate(hash){
  if(!isRouteHash(routeHash()))homeScroll=scrollY;
  wipe.classList.add('cover');setTimeout(()=>{history.pushState({route:hash},'',`#${hash}`);applyRoute(hash);requestAnimationFrame(()=>wipe.classList.remove('cover'))},360);
}
function returnHome(){wipe.classList.add('cover');setTimeout(()=>{history.pushState({},'',`${location.pathname}${location.search}`);applyRoute('',{restore:true});requestAnimationFrame(()=>wipe.classList.remove('cover'))},360)}

function openRequestDialog(){
  const dialog=document.querySelector('.request-dialog');dialog.querySelector('[name="unit"]').value=`Apartment ${selectedResidence.id}`;dialog.querySelector('.request-status').textContent='';dialog.showModal();dialog.querySelector('[name="name"]').focus();
}

function init(){
  apartmentsView.insertAdjacentHTML('afterbegin','<img class="apartments-flower" src="/assets/era/flowers-1.avif" loading="lazy" decoding="async" alt="">');
  apartmentsView.querySelector('.apartments-head em').textContent=String(residences.length);
  apartmentsView.querySelector('.filters').innerHTML=`<label><span>Typology</span><select data-filter="type"><option value="all">All residences</option><option value="basement">Ground + basement</option><option value="ground">Ground floor</option><option value="penthouse">Penthouse duplex</option></select></label><label><span>Bedrooms</span><select data-filter="beds"><option value="all">All bedrooms</option><option value="2">2 bedrooms</option><option value="3">3 bedrooms</option></select></label><label><span>Sort by</span><select data-filter="sort"><option value="relevant">Relevant</option><option value="area-up">Area: low to high</option><option value="area-down">Area: high to low</option></select></label><button class="filter-reset" type="button">Reset</button>`;
  apartmentsView.querySelector('.filters').insertAdjacentHTML('beforebegin','<button class="filters-toggle" type="button" aria-expanded="false"><span>Filter & sort</span><b class="filter-summary">All residences</b></button><div class="results-count" aria-live="polite"></div>');
  renderCatalogue();renderDetail(residences[0]);
  document.body.insertAdjacentHTML('beforeend',`<dialog class="request-dialog"><button class="dialog-close" type="button" aria-label="Close request form">×</button><form method="dialog"><span>Apartment enquiry</span><h2>Request information</h2><input type="hidden" name="unit"><label>Name<input name="name" autocomplete="name" required></label><label>Email<input name="email" type="email" autocomplete="email" required></label><label>Phone<input name="phone" type="tel" autocomplete="tel"></label><label>Message<textarea name="message" rows="4">I would like to receive more information about this residence.</textarea></label><button class="form-submit" type="submit">Prepare email request</button><p class="request-status" aria-live="polite"></p></form></dialog>`);

  document.addEventListener('click',event=>{
    const routeLink=event.target.closest('[data-route]');if(routeLink){event.preventDefault();navigate(routeLink.dataset.route);return}
    const unitLink=event.target.closest('[data-unit]');if(unitLink){event.preventDefault();navigate(`apartment-${unitLink.dataset.unit}`);return}
    if(event.target.closest('.route-home')){returnHome();return}
    const toggle=event.target.closest('.filters-toggle');if(toggle){const open=apartmentsView.classList.toggle('filters-open');toggle.setAttribute('aria-expanded',String(open));return}
    if(event.target.closest('.filter-reset')){Object.assign(filterState,{type:'all',beds:'all',sort:'relevant'});apartmentsView.querySelectorAll('select[data-filter]').forEach(select=>select.value=filterState[select.dataset.filter]);renderCatalogue();return}
    const detailTab=event.target.closest('.detail-tabs button');if(detailTab){detailView.querySelectorAll('.detail-tabs button').forEach(button=>button.classList.toggle('active',button===detailTab));detailView.querySelector('.detail-copy').textContent=selectedResidence[detailTab.dataset.detail];return}
    const planButton=event.target.closest('.plan-plus');if(planButton){const expanded=detailView.querySelector('.exact-plans').classList.toggle('expanded');planButton.textContent=expanded?'×':'+';planButton.setAttribute('aria-expanded',String(expanded));planButton.setAttribute('aria-label',expanded?'Close expanded floor plan':'Expand floor plan');return}
    if(event.target.closest('.request-button')){openRequestDialog();return}
    if(event.target.closest('.dialog-close'))document.querySelector('.request-dialog').close();
  });
  apartmentsView.addEventListener('change',event=>{const select=event.target.closest('select[data-filter]');if(!select)return;filterState[select.dataset.filter]=select.value;renderCatalogue()});
  document.querySelector('.request-dialog form').addEventListener('submit',event=>{event.preventDefault();const form=event.currentTarget;if(!form.reportValidity())return;const data=new FormData(form),subject=encodeURIComponent(`Solenne Residences enquiry — ${data.get('unit')}`),body=encodeURIComponent(`Name: ${data.get('name')}\nEmail: ${data.get('email')}\nPhone: ${data.get('phone')}\n\n${data.get('message')}`);form.querySelector('.request-status').textContent='Opening your email application…';location.href=`mailto:sales@era-residence.com?subject=${subject}&body=${body}`});
  addEventListener('popstate',()=>applyRoute(routeHash(),{restore:true}));applyRoute(routeHash(),{restore:false});
}
init();
