// Plain JS version of the Nimbus Flight Dashboard
const sampleFlights = [
  { id: 'AA101', from: 'Lagos (LOS)', to: 'London (LHR)', depart: '2025-11-03 09:00', price: 450 },
  { id: 'KL404', from: 'Lagos (LOS)', to: 'Amsterdam (AMS)', depart: '2025-11-04 14:30', price: 420 },
  { id: 'ET202', from: 'Lagos (LOS)', to: 'Addis Ababa (ADD)', depart: '2025-11-05 06:20', price: 320 },
  { id: 'BA233', from: 'Lagos (LOS)', to: 'New York (JFK)', depart: '2025-11-06 21:45', price: 880 },
];

let flights = sampleFlights.slice();
let bookings = [];

const flightsList = document.getElementById('flightsList');
const bookingsList = document.getElementById('bookingsList');
const ticketPreview = document.getElementById('ticketPreview');
const bookingsCount = document.getElementById('bookingsCount');
const avgFareEl = document.getElementById('avgFare');
const minFareEl = document.getElementById('minFare');
const maxFareEl = document.getElementById('maxFare');

const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modalTitle');
const modalInfo = document.getElementById('modalInfo');
const modalPrice = document.getElementById('modalPrice');
const passengerNameInput = document.getElementById('passengerName');
const closeModalBtn = document.getElementById('closeModal');
const confirmBookingBtn = document.getElementById('confirmBooking');

let selectedFlight = null;

function renderFlights(){
  flightsList.innerHTML = '';
  flights.forEach(f => {
    const li = document.createElement('li');
    li.className = 'flight-item';
    li.innerHTML = `
      <div class="flight-meta">
        <div class="id">${f.id} <span class="depart small muted">${f.depart}</span></div>
        <div class="depart">${f.from} → ${f.to}</div>
      </div>
      <div class="row gap">
        <div class="price">$${f.price}</div>
        <button class="btn btn-primary" data-id="${f.id}">Book</button>
      </div>
    `;
    flightsList.appendChild(li);
  });

  // attach listeners
  document.querySelectorAll('[data-id]').forEach(btn=>{
    btn.addEventListener('click', (e)=>{
      const id = btn.getAttribute('data-id');
      openBookingModal(flights.find(x=>x.id===id));
    });
  });

  updateStats();
}

function updateStats(){
  const prices = flights.map(f=>f.price);
  const avg = Math.round(prices.reduce((s,p)=>s+p,0)/prices.length);
  avgFareEl.textContent = '$' + avg;
  minFareEl.textContent = '$' + Math.min(...prices);
  maxFareEl.textContent = '$' + Math.max(...prices);
}

function openBookingModal(flight){
  selectedFlight = flight;
  modalTitle.textContent = 'Book ' + flight.id;
  modalInfo.textContent = flight.from + ' → ' + flight.to + ' • ' + flight.depart;
  modalPrice.textContent = '$' + flight.price;
  passengerNameInput.value = '';
  modal.classList.remove('hidden');
  passengerNameInput.focus();
}

function closeModal(){
  selectedFlight = null;
  modal.classList.add('hidden');
}

function bookFlight(){
  const name = passengerNameInput.value.trim();
  if(!selectedFlight) return;
  if(!name){ alert('Enter passenger name'); return; }
  const booking = {
    bookingId: selectedFlight.id + '-' + Date.now().toString().slice(-5),
    flightId: selectedFlight.id,
    from: selectedFlight.from,
    to: selectedFlight.to,
    depart: selectedFlight.depart,
    price: selectedFlight.price,
    passenger: name,
    createdAt: new Date().toISOString(),
  };
  bookings.unshift(booking);
  renderBookings();
  closeModal();
}

function renderBookings(){
  bookingsCount.textContent = bookings.length;
  if(bookings.length===0){
    bookingsList.innerHTML = 'No bookings yet — pick a flight to get started.';
    ticketPreview.textContent = 'No ticket to preview. Generate after booking.';
    return;
  }
  bookingsList.innerHTML = '';
  bookings.forEach(b=>{
    const div = document.createElement('div');
    div.className = 'booking';
    div.innerHTML = `
      <div>
        <div class="bold">${b.passenger}</div>
        <div class="small muted">${b.flightId} • ${b.from} → ${b.to}</div>
      </div>
      <div class="row gap">
        <button class="btn btn-light" data-action="gen" data-id="${b.bookingId}">Generate</button>
        <button class="btn btn-primary" data-action="cancel" data-id="${b.bookingId}" style="background:#ef4444;color:#fff">Cancel</button>
      </div>
    `;
    bookingsList.appendChild(div);
  });

  // preview first
  const first = bookings[0];
  ticketPreview.innerHTML = `
    <div style="padding:10px;background:linear-gradient(90deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01));border-radius:10px">
      <div style="display:flex;justify-content:space-between">
        <div>
          <div class="small muted">Passenger</div>
          <div class="bold">${escapeHtml(first.passenger)}</div>
        </div>
        <div style="text-align:right">
          <div class="small muted">Boarding</div>
          <div class="bold">${first.depart}</div>
        </div>
      </div>
    </div>
  `;

  // attach listeners
  document.querySelectorAll('[data-action]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const id = btn.getAttribute('data-id');
      const action = btn.getAttribute('data-action');
      if(action==='cancel') cancelBooking(id);
      if(action==='gen') downloadTicket(bookings.find(x=>x.bookingId===id));
    });
  });
}

function cancelBooking(id){
  if(!confirm('Cancel this booking?')) return;
  bookings = bookings.filter(b=>b.bookingId!==id);
  renderBookings();
}

function escapeXml(s){
  return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&apos;");
}
function escapeHtml(s){ return escapeXml(s); }

function createTicketSVG(b){
  const w = 1200, h = 500;
  const left = `
    <rect x="0" y="0" width="100%" height="100%" rx="26" fill="#0f172a" />
    <rect x="40" y="40" width="520" height="420" rx="16" fill="#0ea5e9" opacity="0.12" />
    <text x="70" y="110" fill="#fff" font-size="36" font-family="Arial" font-weight="700">${escapeHtml(b.passenger)}</text>
    <text x="70" y="160" fill="#e6f0ff" font-size="20" font-family="Arial">Passenger</text>

    <text x="70" y="230" fill="#fff" font-size="28" font-family="Arial" font-weight="700">${escapeHtml(b.from)} → ${escapeHtml(b.to)}</text>
    <text x="70" y="270" fill="#e6f0ff" font-size="18" font-family="Arial">${escapeHtml(b.depart)}</text>

    <text x="70" y="340" fill="#fff" font-size="24" font-family="Arial" font-weight="700">Fare: $${b.price}</text>

    <g transform="translate(660,60)">
      <rect x="0" y="0" width="480" height="360" rx="12" fill="#fff" />
      <text x="30" y="70" fill="#0f172a" font-size="22" font-family="Arial" font-weight="700">Booking ID</text>
      <text x="30" y="110" fill="#0f172a" font-size="20" font-family="Arial">${escapeHtml(b.bookingId)}</text>

      <text x="30" y="170" fill="#0f172a" font-size="18" font-family="Arial">Flight</text>
      <text x="30" y="200" fill="#0f172a" font-size="20" font-family="Arial" font-weight="700">${escapeHtml(b.flightId)}</text>

      <text x="30" y="260" fill="#0f172a" font-size="18" font-family="Arial">Issued</text>
      <text x="30" y="290" fill="#0f172a" font-size="14" font-family="Arial">${new Date(b.createdAt).toLocaleString()}</text>

      <rect x="260" y="20" width="180" height="80" rx="8" fill="#0ea5e9" />
      <text x="300" y="70" fill="#fff" font-size="18" font-family="Arial" font-weight="700">BOARDING</text>
    </g>
  `;
  return `<?xml version="1.0" encoding="UTF-8"?>
    <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <style>text{dominant-baseline:middle}</style>
      ${left}
    </svg>`;
}

function downloadTicket(b){
  const svg = createTicketSVG(b);
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = ()=>{
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(img,0,0);
    canvas.toBlob((blob2)=>{
      const link = document.createElement('a');
      link.download = b.bookingId + '_ticket.png';
      link.href = URL.createObjectURL(blob2);
      link.click();
      URL.revokeObjectURL(link.href);
      URL.revokeObjectURL(url);
    }, 'image/png');
  };
  img.src = url;
}

closeModalBtn.addEventListener('click', closeModal);
confirmBookingBtn.addEventListener('click', bookFlight);
document.getElementById('modal').addEventListener('click', (e)=>{
  if(e.target===modal) closeModal();
});

renderFlights();
renderBookings();
