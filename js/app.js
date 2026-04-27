/* ============================================================
   IExplore Laguna – app.js
   Web-Based Tourism Information & Booking System
   ============================================================ */

/* ── PAGE NAVIGATION ── */
function showPage(id, navEl, bnavEl) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  // Show target page
  const target = document.getElementById('page-' + id);
  if (target) target.classList.add('active');

  // Update top nav active state
  document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
  if (navEl) navEl.classList.add('active');

  // Update bottom nav active state
  document.querySelectorAll('.bnav-item').forEach(b => b.classList.remove('active'));
  if (bnavEl) bnavEl.classList.add('active');

  // Sync bottom nav when using top nav links
  if (navEl && !bnavEl) {
    const bnavItems = document.querySelectorAll('.bnav-item');
    bnavItems.forEach(btn => {
      if (btn.getAttribute('onclick') && btn.getAttribute('onclick').includes(id)) {
        btn.classList.add('active');
      }
    });
  }
}

/* ── SPOT FILTERING ── */
function filterSpots(cat, btn) {
  // Reset all filter buttons
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  // Show/hide spot cards
  document.querySelectorAll('#spots-grid .spot-card').forEach(card => {
    if (cat === 'all' || card.dataset.cat === cat) {
      card.style.display = 'block';
    } else {
      card.style.display = 'none';
    }
  });
}

/* ── BUDGET ESTIMATOR ── */
function calcBudget() {
  const persons = parseInt(document.getElementById('sl-persons').value, 10);
  const days    = parseInt(document.getElementById('sl-days').value, 10);
  const fees    = parseInt(document.getElementById('sl-fees').value, 10);
  const trans   = parseInt(document.getElementById('sl-trans').value, 10);
  const food    = parseInt(document.getElementById('sl-food').value, 10);
  const hotel   = parseInt(document.getElementById('sl-hotel').value, 10);

  document.getElementById('v-persons').textContent = persons + ' pax';
  document.getElementById('v-days').textContent    = days + ' days';
  document.getElementById('v-fees').textContent    = '₱' + fees.toLocaleString();
  document.getElementById('v-trans').textContent   = '₱' + trans.toLocaleString();
  document.getElementById('v-food').textContent    = '₱' + food.toLocaleString();
  document.getElementById('v-hotel').textContent   = '₱' + hotel.toLocaleString();

  // Formula: (entrance + transport + food) × persons + hotel × days
  const total = (fees + trans + food) * persons + hotel * days;
  document.getElementById('total').textContent = '₱' + total.toLocaleString();
}

/* ── BOOKING MODAL ── */
function openBooking(hotelName) {
  document.getElementById('modal-hotel-name').textContent = 'Book: ' + hotelName;
  document.getElementById('booking-form').style.display = 'block';
  document.getElementById('success-msg').style.display  = 'none';
  document.getElementById('modal').classList.add('open');
}

function closeBooking() {
  document.getElementById('modal').classList.remove('open');
}

function confirmBooking() {
  // In a real system, this would POST to the backend API
  // and trigger a real-time notification to the hotel owner.
  document.getElementById('booking-form').style.display = 'none';
  document.getElementById('success-msg').style.display  = 'block';
}

// Close modal on overlay click
document.getElementById('modal').addEventListener('click', function(e) {
  if (e.target === this) closeBooking();
});

/* ── SEARCH (placeholder — connects to backend) ── */
document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.querySelector('.hero-search input');
  if (searchInput) {
    searchInput.addEventListener('keydown', function(e) {
      if (e.key === 'Enter') {
        const q = this.value.trim().toLowerCase();
        if (q) {
          // Navigate to spots and filter by query (simplified)
          showPage('spots', null);
          // In production: call search API with `q`
        }
      }
    });
  }
});
