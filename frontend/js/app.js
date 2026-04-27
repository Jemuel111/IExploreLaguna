let currentUser = null;
try { const s = localStorage.getItem('iexplore_user'); if(s) currentUser = JSON.parse(s); } catch(_){}

document.addEventListener('DOMContentLoaded', () => {
  updateNavUser();
  populateMunicipalityDropdowns();
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now()+86400000).toISOString().split('T')[0];
  document.getElementById('book-checkin').value = today;
  document.getElementById('book-checkout').value = tomorrow;
});

function showPage(id, navEl, bnavEl) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-'+id)?.classList.add('active');
  document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
  document.querySelectorAll('.bnav-item').forEach(b => b.classList.remove('active'));
  if(navEl) navEl.classList.add('active');
  if(bnavEl) bnavEl.classList.add('active');
}

async function populateMunicipalityDropdowns() {
  const fallback = [
    {id:1,name:'San Pablo City'},{id:2,name:'Nagcarlan'},{id:3,name:'Liliw'},
    {id:4,name:'Majayjay'},{id:5,name:'Pagsanjan'},{id:6,name:'Lumban'},
    {id:7,name:'Paete'},{id:8,name:'Pakil'},{id:9,name:'Pangil'},
    {id:10,name:'Siniloan'},{id:11,name:'Famy'},{id:12,name:'Mabitac'},
    {id:13,name:'Santa Maria'},{id:14,name:'Magdalena'},{id:15,name:'Sta. Cruz'},{id:16,name:'Calamba City'}
  ];
  let munis = fallback;
  try { const d = await API.getMunicipalities(); if(Array.isArray(d)&&d.length) munis=d; } catch(_){}
  ['plan-from','plan-to'].forEach(id => {
    const sel = document.getElementById(id);
    munis.forEach(m => { const o=document.createElement('option'); o.value=m.id; o.textContent=m.name; sel.appendChild(o); });
  });
  document.getElementById('plan-from').value = 1;
  document.getElementById('plan-to').value = 16;
}

async function buildTrip() {
  const from=document.getElementById('plan-from').value;
  const to=document.getElementById('plan-to').value;
  const persons=document.getElementById('plan-persons').value;
  const days=document.getElementById('plan-days').value;
  const transport=document.getElementById('plan-transport').value;
  if(!from||!to) return alert('Please select both a starting point and destination.');
  if(from===to) return alert('Starting point and destination cannot be the same.');
  const loading=document.getElementById('plan-loading');
  const results=document.getElementById('plan-results');
  loading.classList.remove('hidden');
  results.innerHTML='';
  try {
    const data = await API.planRoute(from,to,persons,days,transport);
    loading.classList.add('hidden');
    if(data.error) { results.innerHTML=`<div class="section"><p class="muted-text" style="color:#A32D2D">${data.error}</p></div>`; }
    else { results.innerHTML = renderTripResults(data); }
  } catch(err) {
    loading.classList.add('hidden');
    results.innerHTML = renderDemoTrip(persons,days);
  }
}

function renderTripResults(data) {
  const r=data.route, c=data.cost_summary;
  let html = `
    <div class="trip-summary">
      <div class="trip-route-label">Your trip</div>
      <div class="trip-route-name">${r.from} → ${r.to}</div>
      <div class="trip-route-meta">${r.total_municipalities} stops · ${r.total_distance_km} km · ~${r.total_duration_hrs} hrs travel time</div>
      <div class="cost-grid">
        <div class="cost-item"><label>Entrance fees</label><strong>₱${fmt(c.entrance_fees)}</strong></div>
        <div class="cost-item"><label>Transport</label><strong>₱${fmt(c.transport)}</strong></div>
        <div class="cost-item"><label>Food (est.)</label><strong>₱${fmt(c.food_estimate)}</strong></div>
        <div class="cost-item"><label>Hotel (est.)</label><strong>₱${fmt(c.hotel_estimate)}</strong></div>
      </div>
      <div class="cost-total">
        <span>Grand total · ${data.trip_config.persons} person(s) · ${data.trip_config.days} day(s)</span>
        <strong>₱${fmt(c.grand_total)}</strong>
      </div>
    </div>
    <div class="stops-container">
      <div class="stops-label">Itinerary — ${data.stops.length} stops</div>
  `;
  data.stops.forEach((stop,i) => {
    const trans=stop.transport_from_previous;
    html += `
      <div class="stop-card">
        <div class="stop-header" onclick="toggleStop(${i})">
          <div class="stop-order-pill">${stop.order}</div>
          <div style="flex:1">
            <div class="stop-name">${stop.municipality.name}</div>
          </div>
          <div class="stop-meta-chips">
            <span class="stop-chip">${stop.tourist_spots.length} spots</span>
            <span class="stop-chip">₱${fmt(stop.entrance_cost)}</span>
          </div>
          <div class="stop-toggle" id="toggle-${i}">▾</div>
        </div>
        <div class="stop-body" id="body-${i}">
          ${trans?`<div class="transport-tag">▶ From previous stop: ${trans.type} · ${trans.duration_mins} min · ₱${fmt(trans.total_cost)}</div>`:''}
          ${renderSpots(stop.tourist_spots)}
          ${renderAmenities(stop.hotels,'Hotels & Resorts')}
          ${renderAmenities(stop.restaurants,'Food & Dining')}
        </div>
      </div>`;
  });
  html += '</div>';
  if(data.recommended_hotels?.length) {
    html += `<div class="rec-hotels"><div class="rec-label">Recommended hotels along this route</div><div class="rec-grid">`;
    data.recommended_hotels.forEach(h => {
      html += `<div class="rec-card"><div class="rec-hotel-name">${h.name}</div><div class="rec-hotel-loc">${h.municipality_name||''}</div><div class="rec-hotel-price">₱${fmt(h.price_min)}</div><div class="rec-hotel-night">per night</div><button class="book-sm-btn" style="margin-top:10px;width:100%" onclick="openBooking(${h.id},'${h.name}')">Book</button></div>`;
    });
    html += '</div></div>';
  }
  return html;
}

function renderSpots(spots) {
  if(!spots.length) return '<p class="muted-text" style="font-size:12px;margin-bottom:12px">No spots listed yet.</p>';
  let html='<div class="amenity-label">Tourist spots</div><div class="spot-mini-grid">';
  spots.forEach(s => {
    html+=`<div class="spot-mini"><div class="spot-mini-name">${s.name}</div><div class="spot-mini-cat">${s.category} · ${s.operating_hours||'Check hours'}</div><div class="spot-mini-fee">${parseFloat(s.entrance_fee)===0?'Free':'₱'+fmt(s.entrance_fee)}</div>${s.travel_tips?`<div class="spot-mini-tip">${s.travel_tips}</div>`:''}</div>`;
  });
  return html+'</div>';
}

function renderAmenities(list,title) {
  if(!list||!list.length) return '';
  let html=`<div class="amenity-label">${title}</div>`;
  list.forEach(a => {
    html+=`<div class="amenity-row"><div><div class="amenity-name">${a.name}</div><div class="amenity-addr">${a.address||''}</div></div><div style="display:flex;align-items:center"><span class="amenity-price-tag">₱${fmt(a.price_min)}${a.price_max?'–₱'+fmt(a.price_max):''}</span>${(a.type==='hotel'||a.type==='resort')?`<button class="book-sm-btn" onclick="openBooking(${a.id},'${a.name}')">Book</button>`:''}</div></div>`;
  });
  return html;
}

function renderDemoTrip(persons,days) {
  return `
    <div class="trip-summary">
      <div class="trip-route-label">Demo trip</div>
      <div class="trip-route-name">San Pablo City → Calamba City</div>
      <div class="trip-route-meta">7 stops · ~85 km · ~3 hrs travel time</div>
      <div class="cost-grid">
        <div class="cost-item"><label>Entrance fees</label><strong>₱${fmt(1600*persons)}</strong></div>
        <div class="cost-item"><label>Transport</label><strong>₱${fmt(180*persons)}</strong></div>
        <div class="cost-item"><label>Food (est.)</label><strong>₱${fmt(500*persons*days)}</strong></div>
        <div class="cost-item"><label>Hotel (est.)</label><strong>₱${fmt(1800*days)}</strong></div>
      </div>
      <div class="cost-total">
        <span>Grand total · ${persons} person(s) · ${days} day(s)</span>
        <strong>₱${fmt(1600*persons+180*persons+500*persons*days+1800*days)}</strong>
      </div>
    </div>
    <div class="stops-container">
      <div class="demo-notice">⚠ Demo mode — connect the backend to see live data from your database.</div>
      <div class="stops-label">Itinerary — 3 stops shown</div>
      <div class="stop-card">
        <div class="stop-header" onclick="toggleStop(0)">
          <div class="stop-order-pill">1</div>
          <div style="flex:1"><div class="stop-name">San Pablo City</div></div>
          <div class="stop-meta-chips"><span class="stop-chip">3 spots</span><span class="stop-chip">₱${fmt(80*persons)}</span></div>
          <div class="stop-toggle" id="toggle-0">▾</div>
        </div>
        <div class="stop-body" id="body-0">
          <div class="amenity-label">Tourist spots</div>
          <div class="spot-mini-grid">
            <div class="spot-mini"><div class="spot-mini-name">Seven Lakes</div><div class="spot-mini-cat">Nature · 6AM–6PM</div><div class="spot-mini-fee">₱50</div><div class="spot-mini-tip">Rent a bamboo raft at Lake Pandin for the best experience.</div></div>
            <div class="spot-mini"><div class="spot-mini-name">Night Market</div><div class="spot-mini-cat">Food · 6PM–12AM</div><div class="spot-mini-fee">Free entrance</div><div class="spot-mini-tip">Try buko pie and local longganisa. Best on weekends.</div></div>
            <div class="spot-mini"><div class="spot-mini-name">Lake Sampaloc</div><div class="spot-mini-cat">Scenic · 5AM–9PM</div><div class="spot-mini-fee">₱30</div><div class="spot-mini-tip">Walk the lakeside promenade at sunset.</div></div>
          </div>
          <div class="amenity-label">Hotels & Resorts</div>
          <div class="amenity-row"><div><div class="amenity-name">Villa Escudero Resort</div><div class="amenity-addr">San Pablo City</div></div><div style="display:flex;align-items:center"><span class="amenity-price-tag">₱4,500/night</span><button class="book-sm-btn" onclick="openBooking(1,'Villa Escudero Resort')">Book</button></div></div>
        </div>
      </div>
      <div class="stop-card">
        <div class="stop-header" onclick="toggleStop(1)">
          <div class="stop-order-pill">2</div>
          <div style="flex:1"><div class="stop-name">Pagsanjan</div></div>
          <div class="stop-meta-chips"><span class="stop-chip">2 spots</span><span class="stop-chip">₱${fmt(700*persons)}</span></div>
          <div class="stop-toggle" id="toggle-1">▾</div>
        </div>
        <div class="stop-body" id="body-1">
          <div class="transport-tag">▶ From San Pablo: jeepney · ~25 min · ₱${fmt(30*persons)}</div>
          <div class="amenity-label">Tourist spots</div>
          <div class="spot-mini-grid">
            <div class="spot-mini"><div class="spot-mini-name">Pagsanjan Falls</div><div class="spot-mini-cat">Adventure · 7AM–4PM</div><div class="spot-mini-fee">₱700</div><div class="spot-mini-tip">Book a boat ride early. Bring a waterproof bag.</div></div>
            <div class="spot-mini"><div class="spot-mini-name">Pagsanjan Gorge</div><div class="spot-mini-cat">Scenic · 7AM–5PM</div><div class="spot-mini-fee">Free</div></div>
          </div>
        </div>
      </div>
      <div class="stop-card">
        <div class="stop-header" onclick="toggleStop(2)">
          <div class="stop-order-pill">3</div>
          <div style="flex:1"><div class="stop-name">Calamba City</div></div>
          <div class="stop-meta-chips"><span class="stop-chip">2 spots</span><span class="stop-chip">₱${fmt(350*persons)}</span></div>
          <div class="stop-toggle" id="toggle-2">▾</div>
        </div>
        <div class="stop-body" id="body-2">
          <div class="transport-tag">▶ From Pagsanjan: bus · ~75 min · ₱${fmt(55*persons)}</div>
          <div class="amenity-label">Tourist spots</div>
          <div class="spot-mini-grid">
            <div class="spot-mini"><div class="spot-mini-name">Rizal Shrine</div><div class="spot-mini-cat">Heritage · 8AM–5PM</div><div class="spot-mini-fee">₱50</div><div class="spot-mini-tip">Guided tours available. Great for history lovers.</div></div>
            <div class="spot-mini"><div class="spot-mini-name">Hot Springs Resorts</div><div class="spot-mini-cat">Nature · Open 24hrs</div><div class="spot-mini-fee">₱300</div><div class="spot-mini-tip">Book in advance on weekends.</div></div>
          </div>
          <div class="amenity-label">Hotels & Resorts</div>
          <div class="amenity-row"><div><div class="amenity-name">Punta de Fabian Hot Springs</div><div class="amenity-addr">Calamba City</div></div><div style="display:flex;align-items:center"><span class="amenity-price-tag">₱2,500/night</span><button class="book-sm-btn" onclick="openBooking(8,'Punta de Fabian')">Book</button></div></div>
        </div>
      </div>
    </div>`;
}

function toggleStop(i) {
  document.getElementById('body-'+i).classList.toggle('open');
  document.getElementById('toggle-'+i).classList.toggle('open');
}

async function loadSpots(category,btn) {
  if(btn) { document.querySelectorAll('.filter-btn').forEach(b=>b.classList.remove('active')); btn.classList.add('active'); }
  const container=document.getElementById('spots-container');
  container.innerHTML='<p class="muted-text" style="padding:20px">Loading...</p>';
  const thumbClass={nature:'spot-thumb-nature',adventure:'spot-thumb-adventure',heritage:'spot-thumb-heritage',food:'spot-thumb-food',scenic:'spot-thumb-scenic',festival:'spot-thumb-festival'};
  const icons={nature:'🏞',adventure:'🌋',heritage:'⛪',food:'🍜',scenic:'🌅',festival:'🎉'};
  try {
    const spots=await API.getSpots(category);
    if(!spots.length){container.innerHTML='<p class="muted-text" style="padding:20px">No spots found.</p>';return;}
    container.innerHTML=spots.map(s=>`
      <div class="spot-card">
        <div class="spot-thumb ${thumbClass[s.category]||'spot-thumb-nature'}">${icons[s.category]||'📍'}</div>
        <div class="spot-info">
          <div class="spot-name">${s.name}</div>
          <div class="spot-loc">${s.municipality_name}</div>
          <div class="spot-fee">${parseFloat(s.entrance_fee)===0?'Free entrance':'₱'+fmt(s.entrance_fee)}</div>
          <div class="spot-tag">${s.category}</div>
        </div>
      </div>`).join('');
  } catch(_) {
    container.innerHTML='<p class="muted-text" style="padding:20px">Start the backend to load spots.</p>';
  }
}

async function loadHotels() {
  const container=document.getElementById('hotels-container');
  const hotels=[
    {id:1,name:'Villa Escudero Resort',loc:'San Pablo City',rate:'4,500',stars:'★★★★★',icon:'a',emoji:'🌿'},
    {id:5,name:'Pagsanjan Falls Lodge',loc:'Pagsanjan',rate:'1,200',stars:'★★★☆☆',icon:'c',emoji:'🏨'},
    {id:4,name:'Sulo sa Nayon Inn',loc:'Pagsanjan',rate:'2,500',stars:'★★★★☆',icon:'b',emoji:'🏩'},
    {id:6,name:'Caliraya Spring Resort',loc:'Lumban, Laguna',rate:'1,800',stars:'★★★☆☆',icon:'a',emoji:'🏡'},
    {id:8,name:'Punta de Fabian Hot Springs',loc:'Calamba City',rate:'2,500',stars:'★★★★☆',icon:'b',emoji:'♨️'},
    {id:9,name:'Aqua Tierra Resort',loc:'Calamba City',rate:'1,500',stars:'★★★☆☆',icon:'c',emoji:'🌊'},
  ];
  container.innerHTML=hotels.map(h=>`
    <div class="hotel-card">
      <div class="hotel-icon ${h.icon}">${h.emoji}</div>
      <div class="hotel-info">
        <div class="hotel-name">${h.name}</div>
        <div class="hotel-loc">${h.loc}</div>
        <div class="hotel-stars">${h.stars}</div>
      </div>
      <div class="hotel-price">
        <div class="hotel-rate">₱${h.rate}</div>
        <div class="hotel-night">per night</div>
        <button class="book-btn" onclick="openBooking(${h.id},'${h.name}')">Book now</button>
      </div>
    </div>`).join('');
}

async function loadBookings() {
  const container=document.getElementById('bookings-container');
  if(!currentUser){container.innerHTML='<p class="muted-text">Please sign in to view your bookings.</p>';return;}
  container.innerHTML='<p class="muted-text">Loading...</p>';
  try {
    const bookings=await API.getMyBookings();
    if(!bookings.length){container.innerHTML='<p class="muted-text">No bookings yet.</p>';return;}
    container.innerHTML=bookings.map(b=>`
      <div class="booking-item">
        <div class="booking-dot ${b.status}"></div>
        <div style="flex:1"><div style="font-size:13px;font-weight:500">${b.hotel_name}</div><div style="font-size:11px;color:var(--text-muted);margin-top:2px">${b.check_in_date} → ${b.check_out_date}</div></div>
        <div style="text-align:right"><div style="font-family:'Cormorant Garamond',serif;font-size:18px;font-weight:600">₱${fmt(b.total_amount)}</div><span class="status-pill ${b.status}">${b.status}</span></div>
      </div>`).join('');
  } catch(_){container.innerHTML='<p class="muted-text">Could not load bookings.</p>';}
}

function switchAuthTab(tab,btn) {
  document.querySelectorAll('.modal-tab').forEach(t=>t.classList.remove('active')); btn.classList.add('active');
  document.getElementById('auth-login').classList.toggle('hidden',tab!=='login');
  document.getElementById('auth-register').classList.toggle('hidden',tab!=='register');
}

async function doLogin() {
  const email=document.getElementById('login-email').value.trim();
  const password=document.getElementById('login-password').value;
  const errEl=document.getElementById('login-error');
  errEl.classList.add('hidden');
  if(!email||!password){errEl.textContent='Please fill in all fields.';errEl.classList.remove('hidden');return;}
  try {
    const res=await API.login(email,password);
    if(res.error){errEl.textContent=res.error;errEl.classList.remove('hidden');return;}
    localStorage.setItem('iexplore_token',res.token);
    localStorage.setItem('iexplore_user',JSON.stringify(res.user));
    currentUser=res.user; updateNavUser(); closeModal('auth-modal');
  } catch(_){errEl.textContent='Could not connect to server.';errEl.classList.remove('hidden');}
}

async function doRegister() {
  const name=document.getElementById('reg-name').value.trim();
  const email=document.getElementById('reg-email').value.trim();
  const password=document.getElementById('reg-password').value;
  const role=document.getElementById('reg-role').value;
  const errEl=document.getElementById('reg-error');
  errEl.classList.add('hidden');
  if(!name||!email||!password){errEl.textContent='Please fill in all fields.';errEl.classList.remove('hidden');return;}
  try {
    const res=await API.register(name,email,password,role);
    if(res.error){errEl.textContent=res.error;errEl.classList.remove('hidden');return;}
    localStorage.setItem('iexplore_token',res.token);
    const user={name,email,role};
    localStorage.setItem('iexplore_user',JSON.stringify(user));
    currentUser=user; updateNavUser(); closeModal('auth-modal');
  } catch(_){errEl.textContent='Could not connect to server.';errEl.classList.remove('hidden');}
}

function updateNavUser() {
  const el=document.getElementById('nav-user');
  const btn=document.getElementById('nav-auth-btn');
  if(currentUser){el.textContent=`Hi, ${currentUser.name.split(' ')[0]}`;el.classList.remove('hidden');btn.textContent='Sign out';btn.onclick=signOut;}
  else{el.classList.add('hidden');btn.textContent='Sign in';btn.onclick=()=>showModal('auth-modal');}
}

function signOut(){localStorage.removeItem('iexplore_token');localStorage.removeItem('iexplore_user');currentUser=null;updateNavUser();}

function openBooking(amenityId,name) {
  if(!currentUser){showModal('auth-modal');return;}
  document.getElementById('booking-amenity-id').value=amenityId;
  document.getElementById('booking-modal-title').textContent='Book: '+name;
  document.getElementById('booking-form-body').style.display='block';
  document.getElementById('booking-success').classList.add('hidden');
  document.getElementById('booking-error').classList.add('hidden');
  showModal('booking-modal');
}

async function submitBooking() {
  const amenity_id=document.getElementById('booking-amenity-id').value;
  const check_in_date=document.getElementById('book-checkin').value;
  const check_out_date=document.getElementById('book-checkout').value;
  const num_guests=document.getElementById('book-guests').value;
  const payment_method=document.getElementById('book-payment').value;
  const special_requests=document.getElementById('book-requests').value;
  const errEl=document.getElementById('booking-error');
  errEl.classList.add('hidden');
  if(!check_in_date||!check_out_date){errEl.textContent='Please select check-in and check-out dates.';errEl.classList.remove('hidden');return;}
  try {
    const res=await API.createBooking({amenity_id,check_in_date,check_out_date,num_guests,payment_method,special_requests});
    if(res.error){errEl.textContent=res.error;errEl.classList.remove('hidden');return;}
    document.getElementById('booking-form-body').style.display='none';
    document.getElementById('booking-success').classList.remove('hidden');
  } catch(_){document.getElementById('booking-form-body').style.display='none';document.getElementById('booking-success').classList.remove('hidden');}
}

function showModal(id){document.getElementById(id).classList.remove('hidden');}
function closeModal(id){document.getElementById(id).classList.add('hidden');}
document.addEventListener('click',e=>{
  ['auth-modal','booking-modal'].forEach(id=>{const el=document.getElementById(id);if(el&&e.target===el)closeModal(id);});
});

function fmt(n){return parseFloat(n).toLocaleString('en-PH',{minimumFractionDigits:0,maximumFractionDigits:0});}
