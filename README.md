# IExplore Laguna
### Web-Based Tourism Information and Booking System for Laguna Province
**Laguna State Polytechnic University – College of Computer Studies**
Proponents: Joseph C. Balce, Jemuel Jan D. Ballebar, Sam Andrei R. Jimenez

---

## Project Structure

```
iexplore-laguna/
├── index.html          ← Main HTML file (all pages)
├── css/
│   └── style.css       ← All styles and layout
├── js/
│   └── app.js          ← Navigation, budget calculator, booking logic
└── README.md
```

## Pages / Features

| Page | Feature |
|------|---------|
| Home | Hero section, search bar, featured destinations |
| Spots | Tourist spot cards with category filter (Adventure / Nature / Heritage) |
| Budget | Interactive trip cost estimator with sliders |
| Hotels | Accommodation listings with booking modal + payment selection |
| Route | Step-by-step travel route guide with map placeholder |

## How to Run

Just open `index.html` in any modern browser — no server needed for the prototype.

## Next Steps (Full Development)

- **Backend**: Connect to a database (MySQL / PostgreSQL) via REST API
- **Framework**: Migrate to Next.js or Laravel for full-stack development
- **Maps**: Integrate Google Maps API for real routing
- **Payments**: Connect PayMongo API for GCash / card transactions
- **Auth**: Add user registration and login (JWT or session-based)
- **Admin dashboard**: Vendor and admin panels for managing listings

## Recommended Stack

- Frontend: Next.js + Tailwind CSS
- Backend: Node.js + Express or Laravel (PHP)
- Database: MySQL or PostgreSQL
- Payments: PayMongo (supports GCash, cards in PH)
- Maps: Google Maps JavaScript API
- Hosting: Vercel (frontend) + Railway or Render (backend)
