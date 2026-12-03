function getLocalTodayStr() {
      const d = new Date();
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    }
    let TODAY = getLocalTodayStr();
    const STORAGE_KEY = 'trytrabby_salesops_v1';
    const HOTEL_CATALOG = {"Port Blair": {"AR Pride": ["Deluxe", "Super Deluxe"], "Hotel Shreesh": ["Deluxe", "Super Deluxe"], "Island Tourister": ["Standard Room", "Deluxe", "Honey Moon", "Standard Luxuary"], "Hotel Seagull": ["Deluxe Room"], "The Pearl": ["Deluxe", "Super Deluxe", "Suite", "Family Deluxe"], "The Marina Manor": ["Deluxe", "Family Room"], "Sampat Regency": ["Standard Room", "Deluxe Room", "Triple Room", "Suite Room"], "Bell Elite": ["P.Deluxe without Balcony", "P.Deluxe with Balcony", "P.Suite with Bathtub"], "Beyond Blu": ["Harmony Hideout", "Elegance Retreat", "Zen Executive", "Zen Premium"], "Darwin City": ["Darwin Deluxe", "Darwin Suite"], "Hotel Atlanta": ["Deluxe Room (No View)", "Family Room (No View)", "Signature Sea View with Bathtub", "Premium Sea View with Balcony"], "Driftwood": ["Deluxe Room", "Royal Suite", "Honeymoon Suite"], "Hotel Silver Spring": ["Deluxe", "Luxuary"], "Sea Deck": ["Executive Room", "Superior Room (Bistro Balcony & Bathtub)", "Semi Deluxe Room (Sea facing & Bathtub)", "Deluxe Room (Sea Facing with Balcony & Bath Tub)"], "Olive Hotel & Suites": ["Studio Room", "Classic Seaview", "Privileged Seaview"], "Reef Atlantis": ["Deluxe Room", "Family Room", "Suite Room"], "Star Paradise": ["Basic Deluxe Room", "Deluxe Room", "Sea Facing Deluxe Room"], "Adhvasaha Beach Spa Resort": ["Premium Cottage with Bathtub & Balcony", "Executive Room with Bathtub", "Premium Luxuary Cottage with Balcony", "Premium Beach Cottage with Balcony", "Deluxe Suite Cottage with Balcony"], "Eastern Gate": ["Superior Room", "Premium Room", "Executive Room"], "Mansha Palace": ["Deluxe Room", "Executive Room", "Elegant Suite Room", "Palace Suite", "Royal Suite"], "Mansha Regency": ["Deluxe Room", "Suite Room"], "Sand Heaven": ["Super Deluxe Room"], "Sea Shell Marine Hill": ["Standard Room", "Executive Room", "Deluxe Room"], "Sea Shell Coral Cove": ["Standard Room", "Executive Room", "Deluxe Room", "Club Room"], "Hill Top International": ["Premium Room", "Superior Room"], "Coral Reef Port Blair": ["Coral Premium", "Coral Deluxe", "Coral Suite"], "Sandhya Residency": ["Standard", "Deluxe", "Deluxe Family", "Premium Room", "Premium Bathtub"], "Grand Paradise": ["Deluxe"], "GKM Grand Hotel": ["Deluxe", "Standard"], "Bay Leaf Inn": ["Standard", "Deluxe", "Premium"], "Coral Inn": ["Standard", "Deluxe", "Deluxe King", "Twin Family Room"], "Seven Sea's Dream Castle": ["Double Bed Room", "Triple Bed Room", "4 Bedded Room"], "Hotel Rain Bird": ["Deluxe", "Super Deluxe", "Family Deluxe"], "Haywizz": ["Premium", "Deluxe"], "TSG Emerald View": ["Cozy Room", "Standard Room", "Deluxe Room", "Suite"], "TSG Grand": ["Cozy Room", "Deluxe Room"], "LemonTree Hotels": ["Superior Room", "Studio Room", "Suite Room"], "Silver Sand Sentinal": ["Premiere Room", "Deluxe Room", "Luxuary Room", "Royal Suite"], "Silver Sand Sea Princess Beach Resort": ["Deluxe Room (Partial Sea Facing)", "Superior (Ocean View)", "Premiere Room (Beach-front)", "Luxuary Room (Beachfront with Jacuzzi)"], "Symphony Samudra": ["Casa Tropicana (Tropical Rainforest)", "Casa Tropicana (Lake with Resort View)", "Sky Villa(Sea View & Sunset View)", "Aqua Villa(Lake View with Direct Access)", "Hill Villa(Lake View)", "Garden Suit Villa"], "Peerless Beach Resort": ["Superior Room", "Deluxe Room", "Cottage"], "Sea Scape": ["Deluxe Room", "Deluxe King Room", "Deluxe Triple Bed Room", "Family Room"], "6IX Sea Shores": ["Deluxe Ocean View", "Superior Ocean View (Double Sized Jacuzzi)", "Suite Ocean View (Double Sized Jacuzzi)"], "Hotel Kings": ["Standard Room", "Deluxe Room", "Suite Room", "Family Room"], "Seahills Hotel": ["Standard Room", "Premium Deluxe Room", "Premium Suite Pool View Room", "Premium Suite Sea VIew Room", "VIP Lounge"]}, "Havelock": {"Havelock Gateway": ["Deluxe Room", "Super Deluxe"], "Havelock Exotic Beach Resort": ["Sea View Deluxe Cottage", "Sea View Cottage + Bathtub", "Sea View Luxuary Pool Cottage", "Sea Facing Cottage with Jacuzzi"], "Holiday N Holiday Beach Resort": ["Studio Room", "Modern Margin", "Royal Reins", "Suite Rooms with 2 Beds"], "White Coral Beach Resort": ["Deluxe Room", "Deluxe Room with Bath Tub", "Family Room"], "Arina Island Resort": ["Barren", "Red Skin Villa", "Ross Villa", "Smith Villa"], "Aquays Resort": ["Havelock Plaza", "Lagoon Plaza (Bath Tub)", "Family Plaza (2 King Beds + Bath Tub)"], "Havelock Island Beach Resort": ["Deluxe Cottage", "Super Deluxe Cottage", "Premium Cottage", "Suite Cottage Garden Facing", "Suite Cottage Partial Beach Facing", "Luxuary Suit Cottage", "Family Cottage"], "Shangrilas Beach Resort": ["Deluxe Room", "Family Room", "Cottage Room"], "Radha Krishna Resort": ["Deluxe Room", "Super Deluxe Room", "Cottage Room", "Family Cottage Room"], "Lemon Grass Beach Resort": ["Cottage Room", "Lagoon Room", "Lagoon Suite", "Honeymoon Suite", "Executive Suite"], "Barefoot Resort": ["Nicobari Cottage", "Andaman Villa", "Duplex Cottage", "Nicobari Villa", "Tented Cottage"], "Placid Garden": ["Cottage Room", "Cottage Plus Room", "Villa Room"], "De Havelock Queen": ["Coral Room", "Whistling Water Pool Access", "Havelock Queen Suite", "Coral Family Room", "Coral Family Room + Bathtub"], "Silver Sand Beach Resort": ["Andaman Villa", "Andaman Pearl", "Andaman Exotica (Sea Side)", "Andaman Lagoon (Beach Front)", "Pool Villa (Pool & Sea View)", "Indulgence Suite (Ocean View)"], "Coral Bently": ["Platinum Deluxe", "Signature Stay", "Family Nest"], "Golden Pebbles": ["Wooden Deluxe Room"], "Moonlit Sands": ["Standard Room", "Family Room"], "Symphony Palms Beach Resort": ["Havelock Casa Forest View", "Havelock Casa Pool View", "Havelock Cottage Pool Access Pool View", "Havelock Lagoon Beach View+Beach Access", "Havelock Garden Suite", "Havelock Water Villa", "Havelock Pool Villa", "Presidential Palm Suite"], "Sea Hills Resort Havelock": ["Bamboo Saa Room", "La Bougain Villa Room"], "Ocean Blue Resort": ["Deluxe Room", "Super Deluxe Room", "Family Room"], "Haywizz Havelock": ["Premium Pool View", "Deluxe with Private Pool"], "Honey Moon Beach Resort": ["Standard Room", "Premium Deluxe"], "Dolphin Beach Resort": ["Standard Cottage", "Executive Cottage", "Deluxe Cottage", "Deluxe Suite Cottage", "VIP Cottage"], "Satya Resort": ["Villa Koko", "Villa Pyima", "Villa Mahua", "Villa Cirrus", "Villa Saal"], "De Foret": ["De Tropical", "De Standing Duplex", "De Belle VIlla (Bathtub)", "De Belle Villa (Private Pool)"], "Wild Orchid Resort": ["Classic Room", "Style Room", "Suite Room"], "Sandy Waves": ["Premium Room", "Superior Room (Bathtub)", "Family Suite (Bathtub)"], "Ocean Pearl Beach Resort": ["Deluxe", "Executive", "Cottage"]}, "Neil": {"Deep Sea Resort": ["Standard Cottage", "Standard Triple Bed Cottage", "Deluxe Room", "Deluxe Family Room"], "Save Green Resort": ["AC Deluxe Room", "AC Super Deluxe Room"], "CS Empire": ["Premium Room", "Deluxe Room", "Super Deluxe Room", "Suite Room with B.Tub"], "Reef Valley Resort": ["AC Deluxe Cottage", "AC Deluxe Villa", "AC Family Executive Villa"], "Coco N Huts Resort": ["Deluxe Room", "Family Room", "Semi Deluxe Room", "Building / Garden VIew", "New Standard AC Cottage", "Standard AC Cottage"], "Symphony Summer Sands Beach Resort": ["Casa Earth", "Casa Air", "Casa Aqua", "Neil Ocean Suite", "The Beach Mansion"], "Lakshmi Continental": ["Double Bedroom", "Triple Bedroom"], "Seven Seas Dream Casstle": ["Double Bedroom", "Triple Bedroom", "Four Bedded Room"], "Hotel Shreesh": ["Deluxe Double Bed", "Deluxe Triple Bed"], "Purnima Resorts": ["Deluxe Double Bed", "Deluxe Triple Bed"], "Hotel Exotica Squares": ["Premium AC Room", "Deluxe AC Room"], "Neil Banjara": ["Deluxe Cottage"], "Coral Garden Resort": ["Garden Suite", "Grand Suite", "Royal Suite", "Fancy Suite"], "Silver Sand Beach Resort Neil": ["Neil Panaroma", "Luxuary Bliss", "Neil Exotica"], "Aquas Neil": ["Neil Plaza", "Family Suite", "Lagoon VIsta", "Crane Sea Villa (Bath Tub)", "Vinsons Sea Villa (Private Pool+Bathtub+Beachside)"], "Sandy Ridge Resort": ["Deluxe Cottage", "Family Villa Triple", "Suite with Bathtub"], "Neha Palace": ["Deluxe AC Room", "Cottage AC Room"], "Tango Beach Resort": ["Semi Deluxe Room", "Deluxe Room", "Lagoon Room", "Suite Villa"], "TSG Aura": ["Seaside Room with Balcony"]}};

    function addDays(dateStr, days) {
      const d = new Date(dateStr + 'T00:00:00');
      d.setDate(d.getDate() + days);
      return d.toISOString().slice(0, 10);
    }

    function diffDays(fromStr, toStr) {
      const a = new Date(fromStr + 'T00:00:00');
      const b = new Date(toStr + 'T00:00:00');
      return Math.round((b - a) / (1000 * 60 * 60 * 24));
    }

    function formatINR(num) {
      const n = Number(num) || 0;
      return '₹' + n.toLocaleString('en-IN');
    }

    function formatDateShort(dateStr) {
      if (!dateStr) return '—';
      const d = new Date(dateStr + 'T00:00:00');
      return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    }

    function getSeedState() {
      return {
        bookings: [
          {
            id: 'TT-2611-01',
            clientName: 'Rohan & Priya Deshmukh',
            clientPhone: '+91 98201 44312',
            packageTitle: '2 Pax • 5N/6D Honeymoon Andaman Special',
            startDate: '2026-12-02',
            sellingPrice: 78500,
            clientPaid: 78500,
            createdAt: '2026-11-18',
            vendors: [
              {
                id: 'V-101',
                type: 'hotel',
                name: 'Silver Sand Beach Resort, Havelock',
                email: 'reservations@silversandhavelock.com',
                location: 'Swaraj Dweep (Havelock)',
                checkIn: '2026-12-02',
                nightsOrRoute: '2 Nights • 1 Andaman Lagoon Room (CP)',
                totalCost: 26000,
                paidAmount: 13000,
                status: 'balance_due',
                advanceDueDate: '2026-11-20',
                balanceDueDate: '2026-11-29',
                confRef: 'SS-HL-4419'
              },
              {
                id: 'V-102',
                type: 'hotel',
                name: 'SeaShell Neil, Shaheed Dweep',
                email: 'booking@seashellhotels.net',
                location: 'Shaheed Dweep (Neil)',
                checkIn: '2026-12-04',
                nightsOrRoute: '1 Night • 1 Neil Cottage (CP)',
                totalCost: 11000,
                paidAmount: 5500,
                status: 'balance_due',
                advanceDueDate: '2026-11-21',
                balanceDueDate: '2026-12-01',
                confRef: 'SH-NL-1108'
              },
              {
                id: 'V-103',
                type: 'ferry',
                name: 'Makruzz (Premium Class)',
                email: 'ops@makruzz.com',
                location: 'Port Blair → Havelock → Neil → PB',
                checkIn: '2026-12-02',
                nightsOrRoute: '3 Sectors × 2 Pax',
                totalCost: 9600,
                paidAmount: 9600,
                status: 'settled',
                advanceDueDate: '2026-11-19',
                balanceDueDate: '2026-11-19',
                confRef: 'MKZ-993102'
              }
            ]
          },
          {
            id: 'TT-2611-02',
            clientName: 'Vikramjit Singh & Family',
            clientPhone: '+91 98112 77890',
            packageTitle: '4 Pax • 6N/7D Islands & Beyond Expedition',
            startDate: '2026-12-03',
            sellingPrice: 142000,
            clientPaid: 85000,
            createdAt: '2026-11-22',
            vendors: [
              {
                id: 'V-201',
                type: 'hotel',
                name: 'Coral Reef Resort & Spa, Havelock',
                email: 'sales@coralreefandaman.com',
                location: 'Swaraj Dweep (Havelock)',
                checkIn: '2026-12-03',
                nightsOrRoute: '3 Nights • 2 Coral Villa Rooms (MAP)',
                totalCost: 54000,
                paidAmount: 27000,
                status: 'balance_due',
                advanceDueDate: '2026-11-24',
                balanceDueDate: '2026-11-30',
                confRef: 'CR-8120'
              },
              {
                id: 'V-202',
                type: 'hotel',
                name: 'SeaShell Coral Cove, Port Blair',
                email: 'reservations@seashellhotels.net',
                location: 'Sri Vijaya Puram (Port Blair)',
                checkIn: '2026-12-06',
                nightsOrRoute: '2 Nights • 2 Deluxe Rooms (CP)',
                totalCost: 24000,
                paidAmount: 0,
                status: 'advance_due',
                advanceDueDate: '2026-11-30',
                balanceDueDate: '2026-12-03',
                confRef: 'SH-PB-3029'
              },
              {
                id: 'V-203',
                type: 'ferry',
                name: 'Nautika (Luxury Class)',
                email: 'bookings@gonautika.com',
                location: 'Port Blair → Havelock → PB',
                checkIn: '2026-12-03',
                nightsOrRoute: '2 Sectors × 4 Pax',
                totalCost: 13600,
                paidAmount: 0,
                status: 'advance_due',
                advanceDueDate: '2026-12-01',
                balanceDueDate: '2026-12-01',
                confRef: ''
              }
            ]
          },
          {
            id: 'TT-2611-03',
            clientName: 'IMFA Bhubaneswar Corporate Offsite',
            clientPhone: '+91 94370 55421',
            packageTitle: '35 Pax • 3N/4D Corporate Retreat',
            startDate: '2026-12-14',
            sellingPrice: 3203013,
            clientPaid: 1600000,
            createdAt: '2026-11-28',
            vendors: [
              {
                id: 'V-301',
                type: 'hotel',
                name: 'Silver Sand Beach Resort, Havelock',
                email: 'groups@silversandhavelock.com',
                location: 'Swaraj Dweep (Havelock)',
                checkIn: '2026-12-14',
                nightsOrRoute: '2 Nights • 15 Dbl + 5 Sgl (CP)',
                totalCost: 555900,
                paidAmount: 0,
                status: 'pending_verification',
                advanceDueDate: '2026-12-02',
                balanceDueDate: '2026-12-11',
                confRef: ''
              },
              {
                id: 'V-302',
                type: 'hotel',
                name: 'SeaShell Coral Cove, Port Blair',
                email: 'groups@seashellhotels.net',
                location: 'Sri Vijaya Puram (Port Blair)',
                checkIn: '2026-12-16',
                nightsOrRoute: '1 Night • 15 Dbl + 5 Sgl (AP)',
                totalCost: 330000,
                paidAmount: 0,
                status: 'pending_verification',
                advanceDueDate: '2026-12-03',
                balanceDueDate: '2026-12-13',
                confRef: ''
              }
            ]
          },
          {
            id: 'TT-2611-04',
            clientName: 'Ananya & Karthik Nair',
            clientPhone: '+91 99001 33410',
            packageTitle: '2 Pax • 4N/5D Quick Andaman Escape',
            startDate: '2026-12-08',
            sellingPrice: 64000,
            clientPaid: 32000,
            createdAt: '2026-11-29',
            vendors: [
              {
                id: 'V-401',
                type: 'hotel',
                name: 'Symphony Palms Beach Resort, Havelock',
                email: 'reservations@symphonypalms.com',
                location: 'Swaraj Dweep (Havelock)',
                checkIn: '2026-12-08',
                nightsOrRoute: '2 Nights • 1 Havelock Cottage (CP)',
                totalCost: 19000,
                paidAmount: 0,
                status: 'pending_verification',
                advanceDueDate: '2026-12-01',
                balanceDueDate: '2026-12-05',
                confRef: ''
              },
              {
                id: 'V-402',
                type: 'ferry',
                name: 'Green Ocean (Deluxe)',
                email: 'support@greenoceanseaways.com',
                location: 'Port Blair → Havelock → PB',
                checkIn: '2026-12-08',
                nightsOrRoute: '2 Sectors × 2 Pax',
                totalCost: 6200,
                paidAmount: 0,
                status: 'advance_due',
                advanceDueDate: '2026-12-02',
                balanceDueDate: '2026-12-02',
                confRef: ''
              }
            ]
          }
        ],
        cabSheets: [
          {
            id: 'CAB-2611-01',
            bookingId: 'TT-2611-02',
            clientName: 'Vikramjit Singh & Family',
            island: 'Port Blair',
            vendorName: 'Andaman Island Cabs',
            vendorPhone: '+91 94742 33110',
            status: 'sent_for_payment',
            submittedAt: '2026-11-30',
            dueBy: '2026-12-03',
            driverInfo: 'AN-01-M-8821 (Suresh)',
            duties: [
              { date: '2026-12-03', route: 'Port Blair Airport Pickup → Haddo Jetty', vehicle: 'AC Ertiga', cost: 1800 },
              { date: '2026-12-03', route: 'Havelock Jetty → Coral Reef Resort + Radhanagar', vehicle: 'AC Ertiga', cost: 2600 },
              { date: '2026-12-06', route: 'Port Blair Cellular Jail + Corbyn Cove', vehicle: 'AC Ertiga', cost: 2400 }
            ],
            totalCost: 6800
          }
        ],
        ledger: [
          { id: 'TXN-901', date: '2026-11-30', type: 'inflow', bookingId: 'TT-2611-04', party: 'Ananya & Karthik Nair', description: '50% Package Advance', mode: 'Razorpay', ref: 'RZP_882190', amount: 32000 },
          { id: 'TXN-902', date: '2026-11-30', type: 'outflow', bookingId: 'TT-2611-01', party: 'Makruzz Ferry', description: 'Full Ticket Issuance (3 Sectors)', mode: 'Corporate Card', ref: 'MKZ_44019', amount: 9600 },
          { id: 'TXN-903', date: '2026-11-28', type: 'inflow', bookingId: 'TT-2611-03', party: 'IMFA Bhubaneswar', description: '50% Corporate Retreat Advance', mode: 'NEFT/IMPS', ref: 'UTR55019283', amount: 1600000 },
          { id: 'TXN-904', date: '2026-11-24', type: 'outflow', bookingId: 'TT-2611-02', party: 'Coral Reef Resort & Spa', description: '50% Hotel Advance', mode: 'NEFT/IMPS', ref: 'UTR44901221', amount: 27000 },
          { id: 'TXN-905', date: '2026-11-21', type: 'outflow', bookingId: 'TT-2611-01', party: 'SeaShell Neil', description: '50% Hotel Advance', mode: 'UPI', ref: 'UPI6112109', amount: 5500 },
          { id: 'TXN-906', date: '2026-11-20', type: 'outflow', bookingId: 'TT-2611-01', party: 'Silver Sand Beach Resort', description: '50% Hotel Advance', mode: 'NEFT/IMPS', ref: 'UTR4481029', amount: 13000 }
        ]
      };
    }

    const FERRY_CATALOG = {"Nautika": {"classes": ["Luxury", "Royal", "Business"], "routes": {"Port Blair → Havelock (PB-HL)": ["(Nautika) 06:15 AM", "(Nautika Pro) 07:30 AM", "(Nautika) 11:00 AM", "(Nautika Pro) 12:00 PM", "(Nautika Pro) 12:30 PM"], "Havelock → Neil (HL-NL)": ["(Nautika) 08:15 AM", "(Nautika Pro) 09:25 AM", "(Nautika Pro) 03:00 PM"], "Neil → Port Blair (NL-PB)": ["(Nautika) 09:30 AM", "(Nautika Pro) 10:25 AM", "(Nautika Pro) 10:35 AM", "(Nautika Pro) 04:15 PM"], "Havelock → Port Blair (HL-PB)": []}}, "Makruzz": {"classes": ["Premium", "Deluxe", "Royal"], "routes": {"Port Blair → Havelock (PB-HL)": ["Makruzz (06:00 AM)", "Makruzz (08:00 AM)", "Makruzz (08:45 AM)", "Makruzz (11:30 AM)", "Makruzz (01:00 PM)", "Makruzz (02:00 PM)"], "Havelock → Neil (HL-NL)": ["Makruzz (10:00 AM)", "Makruzz (10:45 AM)", "Makruzz (02:30 PM)"], "Neil → Port Blair (NL-PB)": ["Makruzz (11:30 AM)", "Makruzz (12:15 PM)", "Makruzz (04:00 PM)"], "Havelock → Port Blair (HL-PB)": []}}, "Green Ocean": {"classes": ["Economy", "Premium", "Royal"], "routes": {"Port Blair → Havelock (PB-HL)": ["Green Ocean-1 (06:30 AM)", "Green Ocean-2 (07:00 AM)", "Green Ocean-1 (01:15 PM)"], "Havelock → Neil (HL-NL)": ["Green Ocean-1 (09:15 AM)", "Green Ocean-2 (09:45 AM)"], "Neil → Port Blair (NL-PB)": ["Green Ocean-1 (11:00 AM)", "Green Ocean-2 (11:15 AM)"], "Havelock → Port Blair (HL-PB)": ["Green Ocean-1 (03:45 PM)"], "Havelock → Port Blair via Neil (HL-PB VIA NL)": ["Green Ocean-1 (Via NL)", "Green Ocean-2 (Via NL)"]}}};
    const CUSTOM_CATALOG_KEY = 'trytrabby_custom_hotels_v1';
    function mergeCustomCatalog() {
      try {
        const raw = localStorage.getItem(CUSTOM_CATALOG_KEY);
        if (!raw) return;
        const custom = JSON.parse(raw);
        Object.keys(custom).forEach(island => {
          if (!HOTEL_CATALOG[island]) HOTEL_CATALOG[island] = {};
          Object.keys(custom[island]).forEach(hotel => {
            if (!HOTEL_CATALOG[island][hotel]) HOTEL_CATALOG[island][hotel] = [];
            custom[island][hotel].forEach(cat => {
              if (!HOTEL_CATALOG[island][hotel].includes(cat)) {
                HOTEL_CATALOG[island][hotel].push(cat);
              }
            });
          });
        });
      } catch (e) {}
    }
    function saveCustomCatalogEntry(island, hotel, roomCat) {
      if (!island || !hotel || !roomCat) return;
      if (!HOTEL_CATALOG[island]) HOTEL_CATALOG[island] = {};
      if (!HOTEL_CATALOG[island][hotel]) HOTEL_CATALOG[island][hotel] = [];
      if (!HOTEL_CATALOG[island][hotel].includes(roomCat)) {
        HOTEL_CATALOG[island][hotel].push(roomCat);
      }
      try {
        const raw = localStorage.getItem(CUSTOM_CATALOG_KEY);
        const custom = raw ? JSON.parse(raw) : {};
        if (!custom[island]) custom[island] = {};
        if (!custom[island][hotel]) custom[island][hotel] = [];
        if (!custom[island][hotel].includes(roomCat)) {
          custom[island][hotel].push(roomCat);
        }
        localStorage.setItem(CUSTOM_CATALOG_KEY, JSON.stringify(custom));
      } catch (e) {}
    }
    mergeCustomCatalog();

    let state = loadState();
    let activeTab = 'radar';
    let modalContext = { bookingId: null, vendorId: null, payStage: null };
    let activeAcctCard = null;

    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.bookings) && Array.isArray(parsed.ledger)) {
            if (!Array.isArray(parsed.cabSheets)) parsed.cabSheets = getSeedState().cabSheets;
            return parsed;
          }
        }
      } catch (e) {}
      return getSeedState();
    }

    function saveState() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (e) {}
    }

    function showToast(msg) {
      const box = document.getElementById('toastBox');
      const txt = document.getElementById('toastMsg');
      txt.textContent = msg;
      box.classList.remove('hidden');
      clearTimeout(window._toastTimer);
      window._toastTimer = setTimeout(() => box.classList.add('hidden'), 3200);
    }

    function getVendorNextDue(v) {
      if (v.status === 'settled') return null;
      if (v.status === 'pending_verification') {
        return { date: v.advanceDueDate, amount: v.type === 'hotel' ? Math.round(v.totalCost * 0.5) : v.totalCost, label: 'Awaiting Ops Verification' };
      }
      if (v.status === 'advance_due') {
        const adv = Math.max(0, Math.round(v.totalCost * 0.5) - v.paidAmount);
        return { date: v.advanceDueDate, amount: v.type === 'ferry' ? Math.max(0, v.totalCost - v.paidAmount) : adv, label: v.type === 'ferry' ? 'Full Ferry Ticket' : '50% Advance' };
      }
      if (v.status === 'balance_due') {
        return { date: v.balanceDueDate, amount: Math.max(0, v.totalCost - v.paidAmount), label: 'Pre-Check-in Balance' };
      }
      return null;
    }

    function getUrgencyLevel(v) {
      if (v.status === 'settled') return 99;
      if (v.status === 'pending_verification') return 3;
      const due = getVendorNextDue(v);
      if (!due || !due.date) return 6;
      const delta = diffDays(TODAY, due.date);
      if (delta < 0) return 0; // Overdue
      if (delta === 0) return 1; // Due Today
      if (delta <= 2) return 2; // Due in 48h
      return 3;
    }

    function statusBadgeHTML(status) {
      const map = {
        pending_verification: '<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">Pending Ops Verification</span>',
        advance_due: '<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">Approved • Advance Due</span>',
        balance_due: '<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-orange-50 text-orange-800 border border-orange-200">Balance Due Pre-Check-in</span>',
        settled: '<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">Fully Settled</span>'
      };
      return map[status] || status;
    }

    function switchTab(tabName) {
      activeTab = tabName;
      document.querySelectorAll('.nav-tab').forEach(btn => {
        if (btn.dataset.tab === tabName) {
          btn.classList.remove('tab-inactive');
          btn.classList.add('tab-active');
        } else {
          btn.classList.remove('tab-active');
          btn.classList.add('tab-inactive');
        }
      });
      document.querySelectorAll('.nav-tab-mob').forEach(btn => {
        if (btn.dataset.tab === tabName) {
          btn.classList.add('text-brand-600', 'font-semibold', 'bg-brand-50/50');
          btn.classList.remove('text-slate-500', 'font-medium');
        } else {
          btn.classList.remove('text-brand-600', 'font-semibold', 'bg-brand-50/50');
          btn.classList.add('text-slate-500', 'font-medium');
        }
      });
      ['radar', 'pipeline', 'sales', 'cabs', 'accounting', 'reports'].forEach(t => {
        document.getElementById('view-' + t).classList.toggle('hidden', t !== tabName);
      });
      renderAll();
    }

    function renderRadar() {
      let overdueAmt = 0, overdueCnt = 0;
      let todayAmt = 0, todayCnt = 0;
      let next48Amt = 0, next48Cnt = 0;
      let emailCnt = 0;

      const items = [];
      state.bookings.forEach(b => {
        b.vendors.forEach(v => {
          if (v.status === 'settled') return;
          const due = getVendorNextDue(v);
          const urgency = getUrgencyLevel(v);
          if (v.status === 'pending_verification') emailCnt++;
          if ((v.status === 'advance_due' || v.status === 'balance_due') && due) {
            const delta = diffDays(TODAY, due.date);
            if (delta < 0) { overdueAmt += due.amount; overdueCnt++; }
            else if (delta === 0) { todayAmt += due.amount; todayCnt++; }
            else if (delta <= 2) { next48Amt += due.amount; next48Cnt++; }
          }
          items.push({ booking: b, vendor: v, due, urgency });
        });
      });

      document.getElementById('kpiOverdueAmt').textContent = formatINR(overdueAmt);
      document.getElementById('kpiOverdueSub').textContent = `${overdueCnt} vendor item${overdueCnt === 1 ? '' : 's'} past due`;
      document.getElementById('kpiDueTodayAmt').textContent = formatINR(todayAmt);
      document.getElementById('kpiDueTodaySub').textContent = `${todayCnt} payment${todayCnt === 1 ? '' : 's'} due today`;
      document.getElementById('kpiDue48Amt').textContent = formatINR(next48Amt);
      document.getElementById('kpiDue48Sub').textContent = `${next48Cnt} upcoming in 48h`;
      document.getElementById('kpiEmailCount').textContent = String(emailCnt);
      document.getElementById('badgeUrgentCount').textContent = String(overdueCnt + todayCnt);
      document.getElementById('mobBadgeUrgent').textContent = String(overdueCnt + todayCnt);

      const filter = document.getElementById('radarFilterSelect').value;
      const ringMap = {
        overdue: 'ring-rose-500',
        today: 'ring-amber-500',
        next48: 'ring-sky-500',
        verify: 'ring-indigo-500'
      };
      document.querySelectorAll('.kpi-card').forEach(card => {
        const key = card.dataset.kpiFilter;
        Object.values(ringMap).forEach(cls => card.classList.remove('ring-2', 'ring-offset-1', cls));
        if (filter === key && ringMap[key]) {
          card.classList.add('ring-2', 'ring-offset-1', ringMap[key]);
        }
      });

      const qRadar = document.getElementById('radarSearchInput').value.trim().toLowerCase();
      const typeRadar = document.getElementById('radarTypeFilter').value;
      const islandRadar = document.getElementById('radarIslandFilter').value;
      const sortRadar = document.getElementById('radarSortSelect').value;

      const hasAnyFilter = filter !== 'all' || qRadar !== '' || typeRadar !== 'all' || islandRadar !== 'all' || sortRadar !== 'urgency';
      document.getElementById('btnClearRadarFilters').classList.toggle('hidden', !hasAnyFilter);

      const filtered = items
        .filter(({ booking, vendor, due }) => {
          if (filter === 'overdue' && !((vendor.status === 'advance_due' || vendor.status === 'balance_due') && due && diffDays(TODAY, due.date) < 0)) return false;
          if (filter === 'today' && !((vendor.status === 'advance_due' || vendor.status === 'balance_due') && due && diffDays(TODAY, due.date) === 0)) return false;
          if (filter === 'next48' && !((vendor.status === 'advance_due' || vendor.status === 'balance_due') && due && diffDays(TODAY, due.date) > 0 && diffDays(TODAY, due.date) <= 2)) return false;
          if (filter === 'advance' && vendor.status !== 'advance_due') return false;
          if (filter === 'balance' && vendor.status !== 'balance_due') return false;
          if (filter === 'verify' && vendor.status !== 'pending_verification') return false;

          if (typeRadar !== 'all' && vendor.type !== typeRadar) return false;
          if (islandRadar !== 'all' && !vendor.location.toLowerCase().includes(islandRadar)) return false;
          if (qRadar) {
            const hay = `${booking.id} ${booking.clientName} ${vendor.name} ${vendor.location}`.toLowerCase();
            if (!hay.includes(qRadar)) return false;
          }
          return true;
        })
        .sort((a, b) => {
          if (sortRadar === 'amount_desc') return (b.due?.amount || b.vendor.totalCost) - (a.due?.amount || a.vendor.totalCost);
          if (sortRadar === 'checkin_asc') return a.vendor.checkIn.localeCompare(b.vendor.checkIn);
          return a.urgency - b.urgency || (a.due?.date || '').localeCompare(b.due?.date || '');
        });

      const container = document.getElementById('radarListContainer');
      if (!filtered.length) {
        container.innerHTML = `<div class="p-8 text-center text-sm text-slate-500">All caught up for this filter! No pending actions.</div>`;
        return;
      }

      container.innerHTML = filtered.map(({ booking, vendor, due }) => {
        const delta = due ? diffDays(TODAY, due.date) : 99;
        let urgencyBadge = '';
        if (vendor.status === 'advance_due' || vendor.status === 'balance_due') {
          if (delta < 0) urgencyBadge = `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-100 text-rose-700">OVERDUE BY ${Math.abs(delta)}D</span>`;
          else if (delta === 0) urgencyBadge = `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-100 text-amber-800">DUE TODAY</span>`;
          else if (delta <= 2) urgencyBadge = `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-sky-100 text-sky-800">DUE IN ${delta}D</span>`;
          else urgencyBadge = `<span class="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-600">Due ${formatDateShort(due.date)}</span>`;
        }

        let actionBtn = '';
        if (vendor.status === 'pending_verification') {
          actionBtn = `<button data-action="confirm-quote" data-booking="${booking.id}" data-vendor="${vendor.id}" class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition">Verify &amp; Approve Payout</button>`;
        } else if (vendor.status === 'advance_due') {
          actionBtn = `<button data-action="pay-vendor" data-stage="advance" data-booking="${booking.id}" data-vendor="${vendor.id}" class="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition">Pay ${vendor.type === 'ferry' ? 'Ticket' : '50% Advance'}</button>`;
        } else if (vendor.status === 'balance_due') {
          actionBtn = `<button data-action="pay-vendor" data-stage="balance" data-booking="${booking.id}" data-vendor="${vendor.id}" class="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition">Pay Balance Now</button>`;
        }

        return `
          <div class="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition">
            <div class="space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                ${urgencyBadge}
                <span class="text-xs font-bold text-slate-500">${booking.id}</span>
                <span class="text-sm font-bold text-slate-900">${vendor.name}</span>
                ${statusBadgeHTML(vendor.status)}
              </div>
              <p class="text-xs text-slate-600">
                Guest: <span class="font-semibold text-slate-800">${booking.clientName}</span> • Check-in: <span class="font-medium">${formatDateShort(vendor.checkIn)}</span> • ${vendor.nightsOrRoute}
              </p>
            </div>
            <div class="flex items-center justify-between sm:justify-end gap-4 shrink-0">
              <div class="text-left sm:text-right">
                <p class="text-[11px] text-slate-500">${due ? due.label : 'Awaiting Quote'}</p>
                <p class="text-sm font-bold text-slate-900">${due ? formatINR(due.amount) : formatINR(vendor.totalCost)}</p>
              </div>
              ${actionBtn}
            </div>
          </div>
        `;
      }).join('');
    }

    function renderPipeline() {
      const q = document.getElementById('pipelineSearch').value.trim().toLowerCase();
      const statusFilter = document.getElementById('pipelineStatusFilter').value;
      const typeFilter = document.getElementById('pipelineTypeFilter').value;
      const islandFilter = document.getElementById('pipelineIslandFilter').value;
      const clientFilter = document.getElementById('pipelineClientFilter').value;
      const windowFilter = document.getElementById('pipelineWindowFilter').value;

      const container = document.getElementById('pipelineContainer');
      const cards = state.bookings.map(b => {
        const clientDue = Math.max(0, b.sellingPrice - b.clientPaid);
        if (clientFilter === 'due' && clientDue <= 0) return { booking: b, vendors: [] };
        if (clientFilter === 'paid' && clientDue > 0) return { booking: b, vendors: [] };
        const arrDays = diffDays(TODAY, b.startDate);
        if (windowFilter === '7d' && (arrDays < 0 || arrDays > 7)) return { booking: b, vendors: [] };
        if (windowFilter === '15d' && (arrDays < 0 || arrDays > 15)) return { booking: b, vendors: [] };
        if (windowFilter === 'custom') {
          const dFrom = document.getElementById('pipelineDateFrom').value;
          const dTo = document.getElementById('pipelineDateTo').value;
          if (dFrom && dTo) {
            if (b.startDate < dFrom || b.startDate > dTo) return { booking: b, vendors: [] };
          } else if (dFrom) {
            if (b.startDate !== dFrom) return { booking: b, vendors: [] };
          } else if (dTo) {
            if (b.startDate > dTo) return { booking: b, vendors: [] };
          }
        }

        const matchingVendors = b.vendors.filter(v => {
          const matchStatus = statusFilter === 'all' || v.status === statusFilter;
          const matchType = typeFilter === 'all' || v.type === typeFilter;
          const matchIsland = islandFilter === 'all' || v.location.toLowerCase().includes(islandFilter);
          const hay = `${b.id} ${b.clientName} ${b.packageTitle} ${v.name} ${v.location}`.toLowerCase();
          const matchQ = !q || hay.includes(q);
          return matchStatus && matchType && matchIsland && matchQ;
        });
        return { booking: b, vendors: matchingVendors };
      }).filter(x => x.vendors.length > 0);

      if (!cards.length) {
        container.innerHTML = `<div class="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">No bookings match your current search or filters.</div>`;
        return;
      }

      container.innerHTML = cards.map(({ booking, vendors }) => {
        const linkedCabIds = new Set(booking.vendors.filter(v => v.cabSheetId).map(v => v.cabSheetId));
        const unlinkedCabs = (state.cabSheets || []).filter(c => c.bookingId === booking.id && !linkedCabIds.has(c.id));
        const unlinkedCabCost = unlinkedCabs.reduce((s, c) => s + (Number(c.totalCost) || 0), 0);
        const unlinkedCabPaid = unlinkedCabs.filter(c => c.status === 'cleared').reduce((s, c) => s + (Number(c.totalCost) || 0), 0);
        const totalVendorCost = booking.vendors.reduce((s, v) => s + (Number(v.totalCost) || 0), 0) + unlinkedCabCost;
        const totalVendorPaid = booking.vendors.reduce((s, v) => s + (Number(v.paidAmount) || 0), 0) + unlinkedCabPaid;
        const clientDue = Math.max(0, booking.sellingPrice - booking.clientPaid);

        return `
          <div class="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
            <div class="p-4 sm:px-5 bg-slate-50/70 border-b border-slate-200/80 space-y-3">
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="px-2 py-0.5 rounded-md bg-brand-900 text-white text-[11px] font-bold">${booking.id}</span>
                    <h3 class="text-sm sm:text-base font-bold text-slate-900">${booking.clientName}</h3>
                  </div>
                  <p class="text-xs text-slate-600 mt-1">${booking.packageTitle}</p>
                  <p class="text-[11px] text-slate-500 mt-0.5">Arrival: <span class="font-semibold text-slate-700">${formatDateShort(booking.startDate)}</span> • ${booking.clientPhone}</p>
                </div>
                <span class="px-2.5 py-1 rounded-full text-xs font-bold shrink-0 ${booking.sellingPrice - totalVendorCost >= 0 ? 'bg-cyan-50 text-brand-700 border border-cyan-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}">
                  Margin ${formatINR(booking.sellingPrice - totalVendorCost)}
                </span>
              </div>

              <div class="grid grid-cols-2 gap-2 text-xs">
                <div class="bg-white rounded-xl p-2.5 border border-slate-200/80">
                  <span class="block text-[10px] font-semibold uppercase text-slate-400">Client Paid</span>
                  <span class="font-bold text-emerald-700">${formatINR(booking.clientPaid)}</span>
                  <span class="text-slate-400"> / ${formatINR(booking.sellingPrice)}</span>
                </div>
                <div class="bg-white rounded-xl p-2.5 border border-slate-200/80">
                  <span class="block text-[10px] font-semibold uppercase text-slate-400">Vendor Settled</span>
                  <span class="font-bold text-slate-900">${formatINR(totalVendorPaid)}</span>
                  <span class="text-slate-400"> / ${formatINR(totalVendorCost)}</span>
                </div>
              </div>

              <div class="flex flex-wrap items-center gap-2">
                ${clientDue > 0 ? `<button data-action="wa-remind" data-booking="${booking.id}" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold whitespace-nowrap transition">Remind (${formatINR(clientDue)})</button>` : '<span class="px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">Client Paid</span>'}
                <button data-action="add-ontrip" data-booking="${booking.id}" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-amber-50 text-amber-800 border border-amber-300 text-xs font-semibold whitespace-nowrap transition">
                  <i data-lucide="plus-circle" class="w-3.5 h-3.5"></i> On-Trip Add-On
                </button>
                <button data-action="group-wa" data-booking="${booking.id}" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold whitespace-nowrap transition">
                  <i data-lucide="message-square-share" class="w-3.5 h-3.5"></i> Group WA
                </button>
              </div>
            </div>
            <div class="divide-y divide-slate-100">
              ${vendors.map(v => {
                const rem = Math.max(0, v.totalCost - v.paidAmount);
                let btn = '<span class="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold whitespace-nowrap">Voucher Ready</span>';
                if (v.status === 'pending_verification') {
                  btn = `<button data-action="confirm-quote" data-booking="${booking.id}" data-vendor="${v.id}" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold whitespace-nowrap">Verify &amp; Approve</button>`;
                } else if (v.status === 'advance_due') {
                  btn = `<button data-action="pay-vendor" data-stage="advance" data-booking="${booking.id}" data-vendor="${v.id}" class="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold whitespace-nowrap">Pay ${v.type === 'ferry' ? 'Ticket' : '50% Adv'}</button>`;
                } else if (v.status === 'balance_due') {
                  btn = `<button data-action="pay-vendor" data-stage="balance" data-booking="${booking.id}" data-vendor="${v.id}" class="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold whitespace-nowrap">Pay Balance</button>`;
                }

                return `
                  <div class="p-4 sm:px-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div class="space-y-1">
                      <div class="flex flex-wrap items-center gap-1.5">
                        <span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase ${v.type === 'hotel' ? 'bg-purple-50 text-purple-700' : v.type === 'ferry' ? 'bg-cyan-50 text-cyan-700' : v.type === 'cab' ? 'bg-indigo-50 text-indigo-700' : 'bg-amber-50 text-amber-800'}">${v.type}</span>
                        <span class="text-sm font-bold text-slate-900">${v.name}</span>
                      </div>
                      <div class="flex flex-wrap items-center gap-2">
                        ${statusBadgeHTML(v.status)}
                        ${v.confRef ? `<span class="text-[11px] text-slate-500 font-mono">Ref: ${v.confRef}</span>` : ''}
                      </div>
                      <p class="text-xs text-slate-600">${v.location} • ${v.nightsOrRoute}</p>
                      <p class="text-[11px] text-slate-500">Check-in: <span class="font-medium text-slate-700">${formatDateShort(v.checkIn)}</span> • Bal Due: <span class="font-medium text-slate-700">${formatDateShort(v.balanceDueDate)}</span></p>
                    </div>
                    <div class="flex items-center justify-between md:justify-end gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100 shrink-0">
                      <div class="text-xs space-y-0.5 md:text-right">
                        <div><span class="text-slate-500">Cost:</span> <span class="font-bold text-slate-900">${formatINR(v.totalCost)}</span> <span class="text-slate-300">•</span> <span class="text-slate-500">Paid:</span> <span class="font-semibold text-emerald-700">${formatINR(v.paidAmount)}</span></div>
                        ${rem > 0 ? `<div class="text-rose-600 font-bold">Balance: ${formatINR(rem)}</div>` : ''}
                      </div>
                      <div class="flex items-center gap-2 shrink-0">
                        <button data-action="edit-vendor" data-booking="${booking.id}" data-vendor="${v.id}" class="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-100" title="Edit item details / cost">
                          <i data-lucide="pencil" class="w-4 h-4"></i>
                        </button>
                        ${btn}
                      </div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }).join('');
    }

    function addSalesVendorRow(type) {
      const container = document.getElementById('saleVendorRows');
      const row = document.createElement('div');
      row.className = 'sale-vendor-row p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5';
      row.dataset.type = type;

      if (type === 'hotel') {
        const islands = Object.keys(HOTEL_CATALOG);
        row.innerHTML = `
          <div class="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
            <div class="sm:col-span-1 flex items-center justify-between sm:justify-start">
              <span class="inline-block px-2 py-1 rounded text-[11px] font-bold uppercase bg-purple-100 text-purple-800">HOTEL</span>
            </div>
            <div class="sm:col-span-2">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Island *</label>
              <select class="sv-island w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white">
                ${islands.map(isl => `<option value="${isl}">${isl}</option>`).join('')}
              </select>
            </div>
            <div class="sm:col-span-3 space-y-1">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Hotel Name *</label>
              <select class="sv-hotel w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"></select>
              <input type="text" class="sv-hotel-custom hidden w-full px-2.5 py-1.5 text-xs border border-brand-400 rounded-lg bg-white focus:ring-2 focus:ring-brand-500 focus:outline-none" placeholder="Enter new hotel name..." />
            </div>
            <div class="sm:col-span-3 space-y-1">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Room Category *</label>
              <select class="sv-roomcat w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"></select>
              <input type="text" class="sv-roomcat-custom hidden w-full px-2.5 py-1.5 text-xs border border-brand-400 rounded-lg bg-white focus:ring-2 focus:ring-brand-500 focus:outline-none" placeholder="Enter new room category..." />
            </div>
            <div class="sm:col-span-2">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Check-in Date *</label>
              <input type="date" class="sv-date w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" value="2026-12-10" required />
            </div>
            <div class="sm:col-span-1 flex justify-end">
              <button type="button" class="sv-remove p-1.5 text-slate-400 hover:text-rose-600 rounded-lg" title="Remove row">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
              </button>
            </div>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-12 gap-2.5 items-end pt-1 border-t border-slate-200/70">
            <div class="sm:col-span-2">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Meal Plan</label>
              <select class="sv-meal w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white">
                <option value="CP (Breakfast)">CP (Breakfast)</option>
                <option value="MAP (Breakfast + Dinner)">MAP (Bfast + Dinner)</option>
                <option value="AP (All Meals)">AP (All Meals)</option>
                <option value="EP (Room Only)">EP (Room Only)</option>
              </select>
            </div>
            <div class="sm:col-span-2">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Nights</label>
              <input type="number" min="1" value="2" class="sv-nights w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" required />
            </div>
            <div class="sm:col-span-2">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Rooms</label>
              <input type="number" min="1" value="1" class="sv-rooms w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" required />
            </div>
            <div class="sm:col-span-2">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Ext. Mattress (Adult)</label>
              <input type="number" min="0" value="0" class="sv-ext-adult w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" />
            </div>
            <div class="sm:col-span-2">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Ext. Mattress (Child)</label>
              <input type="number" min="0" value="0" class="sv-ext-child w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" />
            </div>
            <div class="sm:col-span-2">
              <label class="block text-[11px] font-semibold text-slate-700 mb-0.5">Est. Cost (₹ Manual) *</label>
              <input type="number" min="0" placeholder="Enter ₹" class="sv-cost w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" required />
            </div>
          </div>
        `;

        const islandSel = row.querySelector('.sv-island');
        const hotelSel = row.querySelector('.sv-hotel');
        const hotelCustom = row.querySelector('.sv-hotel-custom');
        const roomSel = row.querySelector('.sv-roomcat');
        const roomCustom = row.querySelector('.sv-roomcat-custom');

        function populateHotels() {
          const hotelsObj = HOTEL_CATALOG[islandSel.value] || {};
          const names = Object.keys(hotelsObj).sort((a, b) => a.localeCompare(b));
          hotelSel.innerHTML = names.map(n => `<option value="${n.replace(/"/g, '&quot;')}">${n}</option>`).join('') +
            '<option value="__custom__">+ Add New Hotel...</option>';
          hotelCustom.classList.add('hidden');
          hotelCustom.required = false;
          populateRooms();
        }
        function populateRooms() {
          const isCustomHotel = hotelSel.value === '__custom__';
          hotelCustom.classList.toggle('hidden', !isCustomHotel);
          hotelCustom.required = isCustomHotel;

          const hotelsObj = HOTEL_CATALOG[islandSel.value] || {};
          const cats = isCustomHotel ? [] : (hotelsObj[hotelSel.value] || []);
          roomSel.innerHTML = cats.map(c => `<option value="${c.replace(/"/g, '&quot;')}">${c}</option>`).join('') +
            '<option value="__custom__">+ Add New Room Category...</option>';
          if (isCustomHotel) {
            roomSel.value = '__custom__';
          }
          toggleCustomRoom();
        }
        function toggleCustomRoom() {
          const isCustomRoom = roomSel.value === '__custom__';
          roomCustom.classList.toggle('hidden', !isCustomRoom);
          roomCustom.required = isCustomRoom;
        }
        islandSel.addEventListener('change', populateHotels);
        hotelSel.addEventListener('change', populateRooms);
        roomSel.addEventListener('change', toggleCustomRoom);
        populateHotels();
      } else if (type === 'ferry') {
        const operators = Object.keys(FERRY_CATALOG);
        row.innerHTML = `
          <div class="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
            <div class="sm:col-span-1">
              <span class="inline-block px-2 py-1 rounded text-[11px] font-bold uppercase bg-cyan-100 text-cyan-800">FERRY</span>
            </div>
            <div class="sm:col-span-2">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Ferry Operator *</label>
              <select class="sv-name sv-ferry-op w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white">
                ${operators.map(op => `<option value="${op}">${op}</option>`).join('')}
              </select>
            </div>
            <div class="sm:col-span-3">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Route *</label>
              <select class="sv-loc sv-ferry-route w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"></select>
            </div>
            <div class="sm:col-span-2 space-y-1">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Timing *</label>
              <select class="sv-ferry-time w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"></select>
              <input type="text" class="sv-ferry-time-custom hidden w-full px-2.5 py-1.5 text-xs border border-brand-400 rounded-lg bg-white focus:ring-2 focus:ring-brand-500 focus:outline-none" placeholder="e.g., 03:45 PM" />
            </div>
            <div class="sm:col-span-1">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Class *</label>
              <select class="sv-spec sv-ferry-class w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"></select>
            </div>
            <div class="sm:col-span-1">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Date *</label>
              <input type="date" class="sv-date w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" value="2026-12-10" required />
            </div>
            <div class="sm:col-span-1">
              <label class="block text-[11px] font-semibold text-slate-700 mb-0.5">Cost (₹)</label>
              <input type="number" min="0" placeholder="₹" class="sv-cost w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" required />
            </div>
            <div class="sm:col-span-1 flex justify-end">
              <button type="button" class="sv-remove p-1.5 text-slate-400 hover:text-rose-600 rounded-lg" title="Remove row">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
              </button>
            </div>
          </div>
        `;

        const opSel = row.querySelector('.sv-ferry-op');
        const routeSel = row.querySelector('.sv-ferry-route');
        const timeSel = row.querySelector('.sv-ferry-time');
        const timeCustom = row.querySelector('.sv-ferry-time-custom');
        const classSel = row.querySelector('.sv-ferry-class');

        function populateFerryRoutesAndClasses() {
          const opData = FERRY_CATALOG[opSel.value] || FERRY_CATALOG['Nautika'];
          const routes = Object.keys(opData.routes);
          routeSel.innerHTML = routes.map(r => `<option value="${r}">${r}</option>`).join('');
          classSel.innerHTML = opData.classes.map(c => `<option value="${c}">${c}</option>`).join('');
          populateFerryTimings();
        }
        function populateFerryTimings() {
          const opData = FERRY_CATALOG[opSel.value] || FERRY_CATALOG['Nautika'];
          const times = opData.routes[routeSel.value] || [];
          timeSel.innerHTML = times.map(t => `<option value="${t}">${t}</option>`).join('') +
            '<option value="__custom__">+ Custom Timing...</option>';
          toggleCustomFerryTime();
        }
        function toggleCustomFerryTime() {
          const isCust = timeSel.value === '__custom__';
          timeCustom.classList.toggle('hidden', !isCust);
          timeCustom.required = isCust;
        }
        opSel.addEventListener('change', populateFerryRoutesAndClasses);
        routeSel.addEventListener('change', populateFerryTimings);
        timeSel.addEventListener('change', toggleCustomFerryTime);
        populateFerryRoutesAndClasses();
      } else {
        row.innerHTML = `
          <div class="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
            <div class="sm:col-span-1">
              <span class="inline-block px-2 py-1 rounded text-[11px] font-bold uppercase bg-amber-100 text-amber-800">EXTRA</span>
            </div>
            <div class="sm:col-span-3">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Extra Service</label>
              <select class="sv-name w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white">
                <option value="Candle Light Dinner">Candle Light Dinner</option>
                <option value="Flower Bed Decoration">Flower Bed Decoration</option>
                <option value="Scuba Diving (Water Activity)">Scuba Diving (Water Activity)</option>
                <option value="Sea Walk (Water Activity)">Sea Walk (Water Activity)</option>
                <option value="Parasailing / Jet Ski">Parasailing / Jet Ski</option>
                <option value="Snorkeling & Boat Ride">Snorkeling &amp; Boat Ride</option>
                <option value="DSLR Beach Photoshoot">DSLR Beach Photoshoot</option>
                <option value="Private Cab / Sightseeing">Private Cab / Sightseeing</option>
              </select>
            </div>
            <div class="sm:col-span-2">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Island / Spot</label>
              <select class="sv-loc w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white">
                <option value="Havelock">Havelock</option>
                <option value="Port Blair">Port Blair</option>
                <option value="Neil">Neil</option>
                <option value="Elephant Beach">Elephant Beach</option>
                <option value="Bharatpur Beach">Bharatpur Beach</option>
              </select>
            </div>
            <div class="sm:col-span-2">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Service Date</label>
              <input type="date" class="sv-date w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" value="2026-12-10" required />
            </div>
            <div class="sm:col-span-2">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Details / Pax</label>
              <input type="text" placeholder="e.g., 2 Pax • Beachside" value="2 Pax" class="sv-spec w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" required />
            </div>
            <div class="sm:col-span-1">
              <label class="block text-[11px] font-semibold text-slate-700 mb-0.5">Cost (₹)</label>
              <input type="number" min="0" placeholder="₹" class="sv-cost w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" required />
            </div>
            <div class="sm:col-span-1 flex justify-end">
              <button type="button" class="sv-remove p-1.5 text-slate-400 hover:text-rose-600 rounded-lg" title="Remove row">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
              </button>
            </div>
          </div>
        `;
      }

      row.querySelector('.sv-remove').addEventListener('click', () => row.remove());
      container.appendChild(row);
      lucide.createIcons();
    }

    function renderAccounting() {
      const selDate = document.getElementById('acctDateInput').value || TODAY;
      const inflow = state.ledger.filter(t => t.date === selDate && t.type === 'inflow').reduce((s, t) => s + t.amount, 0);
      const outflow = state.ledger.filter(t => t.date === selDate && t.type === 'outflow').reduce((s, t) => s + t.amount, 0);

      let pendingPayables = 0;
      let clientReceivables = 0;
      state.bookings.forEach(b => {
        clientReceivables += Math.max(0, b.sellingPrice - b.clientPaid);
        b.vendors.forEach(v => {
          pendingPayables += Math.max(0, v.totalCost - v.paidAmount);
        });
      });

      document.getElementById('acctInflow').textContent = formatINR(inflow);
      document.getElementById('acctOutflow').textContent = formatINR(outflow);
      document.getElementById('acctPendingPayables').textContent = formatINR(pendingPayables);
      document.getElementById('acctReceivables').textContent = formatINR(clientReceivables);



      // Ledger Table
      const typeFilter = document.getElementById('ledgerTypeFilter').value;
      const dateScope = document.getElementById('ledgerDateScope').value;
      const rows = state.ledger
        .filter(t => (typeFilter === 'all' || t.type === typeFilter) && (dateScope === 'all' || t.date === selDate))
        .sort((a, b) => b.date.localeCompare(a.date));

      const tbody = document.getElementById('ledgerTableBody');
      if (!rows.length) {
        tbody.innerHTML = `<tr><td colspan="6" class="px-4 py-8 text-center text-slate-500">No transactions recorded for this filter.</td></tr>`;
        return;
      }
      renderAcctDrilldown();
      renderVendorReport();

      const acctRingMap = {
        inflow: 'ring-emerald-500',
        outflow: 'ring-rose-500',
        payables: 'ring-amber-500',
        receivables: 'ring-brand-500'
      };
      document.querySelectorAll('.acct-kpi-card').forEach(card => {
        const k = card.dataset.acctCard;
        Object.values(acctRingMap).forEach(cls => card.classList.remove('ring-2', 'ring-offset-1', cls));
        if (activeAcctCard === k && acctRingMap[k]) {
          card.classList.add('ring-2', 'ring-offset-1', acctRingMap[k]);
        }
      });

      tbody.innerHTML = rows.map(t => `
        <tr class="hover:bg-slate-50">
          <td class="px-4 py-3 whitespace-nowrap text-slate-600">${formatDateShort(t.date)}</td>
          <td class="px-4 py-3 whitespace-nowrap">
            <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold ${t.type === 'inflow' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}">
              ${t.type === 'inflow' ? 'Collection' : 'Vendor Payout'}
            </span>
          </td>
          <td class="px-4 py-3 font-medium text-slate-900">${t.bookingId}</td>
          <td class="px-4 py-3 text-slate-700">${t.party} — <span class="text-slate-500">${t.description}</span></td>
          <td class="px-4 py-3 text-xs text-slate-600 font-mono">${t.mode} (${t.ref})</td>
          <td class="px-4 py-3 text-right font-bold whitespace-nowrap ${t.type === 'inflow' ? 'text-emerald-600' : 'text-rose-600'}">
            ${t.type === 'inflow' ? '+' : '-'}${formatINR(t.amount)}
          </td>
        </tr>
      `).join('');
    }

    function renderAcctDrilldown() {
      const panel = document.getElementById('acctDrilldownPanel');
      const title = document.getElementById('acctDrilldownTitle');
      const sub = document.getElementById('acctDrilldownSub');
      const body = document.getElementById('acctDrilldownBody');

      if (activeAcctCard !== 'payables' && activeAcctCard !== 'receivables') {
        panel.classList.add('hidden');
        return;
      }
      panel.classList.remove('hidden');

      if (activeAcctCard === 'payables') {
        title.textContent = 'Pending Vendor Payables (Hotels, Ferries & Extra Services)';
        sub.textContent = 'Every vendor item with an unpaid balance — click Pay to settle directly';
        const items = [];
        state.bookings.forEach(b => {
          b.vendors.forEach(v => {
            const rem = Math.max(0, v.totalCost - v.paidAmount);
            if (rem > 0) items.push({ booking: b, vendor: v, rem });
          });
        });
        if (!items.length) {
          body.innerHTML = '<div class="p-6 text-center text-sm text-slate-500">Zero pending vendor payables!</div>';
          return;
        }
        body.innerHTML = items.map(({ booking, vendor, rem }) => {
          const stage = vendor.status === 'balance_due' ? 'balance' : 'advance';
          return `
            <div class="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50">
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-xs font-bold text-slate-500">${booking.id}</span>
                  <span class="text-sm font-semibold text-slate-900">${vendor.name}</span>
                  ${statusBadgeHTML(vendor.status)}
                </div>
                <p class="text-xs text-slate-500">Guest: ${booking.clientName} • Check-in: ${formatDateShort(vendor.checkIn)} • Paid ${formatINR(vendor.paidAmount)} of ${formatINR(vendor.totalCost)}</p>
              </div>
              <div class="flex items-center justify-between sm:justify-end gap-3">
                <span class="text-sm font-bold text-amber-700">${formatINR(rem)} due</span>
                <button data-action="pay-vendor" data-stage="${stage}" data-booking="${booking.id}" data-vendor="${vendor.id}" class="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold">Pay Now</button>
              </div>
            </div>
          `;
        }).join('');
      } else if (activeAcctCard === 'receivables') {
        title.textContent = 'Pending Client Receivables';
        sub.textContent = 'Clients with remaining package balances — record a receipt or send a WhatsApp reminder';
        const items = state.bookings
          .map(b => ({ booking: b, due: Math.max(0, b.sellingPrice - b.clientPaid) }))
          .filter(x => x.due > 0);
        if (!items.length) {
          body.innerHTML = '<div class="p-6 text-center text-sm text-slate-500">All clients have paid in full!</div>';
          return;
        }
        body.innerHTML = items.map(({ booking, due }) => `
          <div class="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50">
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-xs font-bold text-slate-500">${booking.id}</span>
                <span class="text-sm font-semibold text-slate-900">${booking.clientName}</span>
                <span class="text-xs text-slate-500">${booking.clientPhone}</span>
              </div>
              <p class="text-xs text-slate-500">${booking.packageTitle} • Arrival: ${formatDateShort(booking.startDate)} • Paid ${formatINR(booking.clientPaid)} of ${formatINR(booking.sellingPrice)}</p>
            </div>
            <div class="flex items-center justify-between sm:justify-end gap-2">
              <span class="text-sm font-bold text-brand-700 mr-1">${formatINR(due)} due</span>
              <button data-action="wa-remind" data-booking="${booking.id}" class="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold">Remind</button>
              <button data-action="acct-collect" data-booking="${booking.id}" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">Collect</button>
            </div>
          </div>
        `).join('');
      }
    }

    function inferVendorType(txn) {
      if (txn.vendorType) return txn.vendorType;
      const p = (txn.party || '').toLowerCase();
      if (p.includes('cab') || p.includes('ertiga') || p.includes('innova') || p.includes('fleet')) return 'cab';
      if (p.includes('makruzz') || p.includes('nautika') || p.includes('green ocean') || p.includes('ferry') || p.includes('itt')) return 'ferry';
      const b = state.bookings.find(x => x.id === txn.bookingId);
      const match = b?.vendors.find(v => v.name.toLowerCase() === p || p.includes(v.name.toLowerCase()));
      if (match) return match.type;
      return 'hotel';
    }

    function normalizeReportVendorName(party, vtype) {
      if (vtype === 'ferry') {
        const p = (party || '').toLowerCase();
        if (p.includes('makruzz')) return 'Makruzz';
        if (p.includes('nautika')) return 'Nautika';
        if (p.includes('green ocean')) return 'Green Ocean';
      }
      return party;
    }

    function getFilteredVendorOutflows(catOverride, vendorOverride) {
      const cat = catOverride ?? document.getElementById('reportCategorySelect').value;
      const vendor = vendorOverride ?? document.getElementById('reportVendorSelect').value;
      const dFrom = document.getElementById('reportDateFrom').value;
      const dTo = document.getElementById('reportDateTo').value;

      return state.ledger.filter(t => {
        if (t.type !== 'outflow') return false;
        const vt = inferVendorType(t);
        if (cat !== 'all' && vt !== cat) return false;
        const normParty = normalizeReportVendorName(t.party, vt);
        if (vendor !== 'all' && normParty !== vendor && t.party !== vendor) return false;
        if (dFrom && t.date < dFrom) return false;
        if (dTo && t.date > dTo) return false;
        return true;
      });
    }

    function renderVendorReport() {
      const cat = document.getElementById('reportCategorySelect').value;
      const vendorSel = document.getElementById('reportVendorSelect');
      const prevVendor = vendorSel.value;

      const vendorSet = new Set();
      if (cat === 'ferry') {
        ['Green Ocean', 'Makruzz', 'Nautika'].forEach(f => vendorSet.add(f));
      } else {
        state.ledger.filter(t => t.type === 'outflow').forEach(t => {
          const vt = inferVendorType(t);
          if (cat === 'all' || vt === cat) vendorSet.add(normalizeReportVendorName(t.party, vt));
        });
        state.bookings.forEach(b => b.vendors.forEach(v => {
          if (cat === 'all' || v.type === cat) vendorSet.add(normalizeReportVendorName(v.name, v.type));
        }));
        if (cat === 'all' || cat === 'hotel') {
          Object.values(HOTEL_CATALOG).forEach(hotelsObj => {
            Object.keys(hotelsObj).forEach(h => vendorSet.add(h));
          });
        }
        if (cat === 'all') {
          ['Green Ocean', 'Makruzz', 'Nautika'].forEach(f => vendorSet.add(f));
        }
        if (cat === 'all' || cat === 'cab') {
          (state.cabSheets || []).forEach(c => vendorSet.add(`${c.vendorName} (Cab Logistics)`));
        }
      }

      const sortedVendors = Array.from(vendorSet).sort((a, b) => a.localeCompare(b));
      const catLabelMap = { hotel: 'Hotels', ferry: 'Ferries', cab: 'Cab Vendors', extra: 'Extra Services', all: 'Vendors' };
      vendorSel.innerHTML = `<option value="all">All ${catLabelMap[cat] || 'Vendors'}</option>` +
        sortedVendors.map(v => `<option value="${v.replace(/"/g, '&quot;')}">${v}</option>`).join('');
      if (sortedVendors.includes(prevVendor)) vendorSel.value = prevVendor;

      const txns = getFilteredVendorOutflows();
      const total = txns.reduce((s, t) => s + t.amount, 0);
      document.getElementById('reportRangeTotal').textContent = formatINR(total);

      const grouped = {};
      txns.forEach(t => {
        const vt = inferVendorType(t);
        const key = normalizeReportVendorName(t.party, vt);
        if (!grouped[key]) {
          grouped[key] = { party: key, vtype: vt, count: 0, total: 0 };
        }
        grouped[key].count++;
        grouped[key].total += t.amount;
      });

      const rows = Object.values(grouped).sort((a, b) => b.total - a.total);
      const tbody = document.getElementById('vendorReportBody');
      if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="5" class="px-4 py-6 text-center text-slate-500">No vendor payments found in this date range.</td></tr>';
        return;
      }

      tbody.innerHTML = rows.map(r => `
        <tr class="hover:bg-slate-50">
          <td class="px-4 py-2.5">
            <span class="px-2 py-0.5 rounded text-[11px] font-semibold uppercase ${r.vtype === 'hotel' ? 'bg-purple-50 text-purple-700' : r.vtype === 'ferry' ? 'bg-cyan-50 text-cyan-700' : r.vtype === 'cab' ? 'bg-indigo-50 text-indigo-700' : 'bg-amber-50 text-amber-800'}">${r.vtype}</span>
          </td>
          <td class="px-4 py-2.5 font-semibold text-slate-900">${r.party}</td>
          <td class="px-4 py-2.5 text-slate-600">${r.count} payment${r.count === 1 ? '' : 's'}</td>
          <td class="px-4 py-2.5 text-right font-bold text-slate-900">${formatINR(r.total)}</td>
          <td class="px-4 py-2.5 text-right">
            <button type="button" data-action="dl-vendor-csv" data-vendor-name="${r.party.replace(/"/g, '&quot;')}" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700">
              <i data-lucide="download" class="w-3 h-3"></i> CSV
            </button>
          </td>
        </tr>
      `).join('');
    }

    function downloadVendorReportCsv(vendorOverride) {
      const txns = getFilteredVendorOutflows(vendorOverride ? 'all' : undefined, vendorOverride || undefined);
      const dFrom = document.getElementById('reportDateFrom').value || 'Start';
      const dTo = document.getElementById('reportDateTo').value || 'End';
      const headers = ['Date', 'Vendor Type', 'Hotel / Ferry Name', 'Booking ID', 'Guest Name', 'Payment Description', 'Mode', 'UTR / Ref', 'Amount Paid (INR)'];
      const lines = [headers.join(',')];
      let sum = 0;
      txns.forEach(t => {
        const b = state.bookings.find(x => x.id === t.bookingId);
        const guest = b ? b.clientName : '';
        sum += t.amount;
        lines.push([
          t.date,
          inferVendorType(t).toUpperCase(),
          `"${(t.party || '').replace(/"/g, '""')}"`,
          t.bookingId,
          `"${guest.replace(/"/g, '""')}"`,
          `"${(t.description || '').replace(/"/g, '""')}"`,
          t.mode,
          t.ref,
          t.amount
        ].join(','));
      });
      lines.push(['', '', 'TOTAL', '', '', `${dFrom} to ${dTo}`, '', '', sum].join(','));
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const label = (vendorOverride || document.getElementById('reportCategorySelect').value).replace(/[^a-z0-9]/gi, '_');
      a.href = url;
      a.download = `TryTrabby_Payment_Report_${label}_${dFrom}_to_${dTo}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Vendor payment report CSV downloaded!');
    }

    function openEmailModal(bookingId, vendorId) {
      const b = state.bookings.find(x => x.id === bookingId);
      const v = b?.vendors.find(x => x.id === vendorId);
      if (!b || !v) return;
      modalContext = { bookingId, vendorId, payStage: null };
      document.getElementById('emailToInput').value = v.email || 'reservations@hotel.com';
      document.getElementById('emailSubjectInput').value = `Availability & B2B Rate Request | ${b.id} | ${b.clientName} (${formatDateShort(v.checkIn)})`;
      document.getElementById('emailBodyTextarea').value =
`Dear Reservations Team (${v.name}),

Greetings from TryTrabby (Andaman & Nicobar Islands)!

Please confirm room availability and your best B2B net rate for the following confirmed guest booking:

• Booking Reference: ${b.id}
• Guest Name: ${b.clientName}
• Check-in Date: ${formatDateShort(v.checkIn)}
• Room & Meal Plan: ${v.nightsOrRoute}

Once you confirm availability and total net amount, we will release the 50% advance immediately and settle the remaining 50% balance 3 days prior to check-in.

Warm regards,
Operations Team — TryTrabby
M/S Winking Brain LLP, Sri Vijaya Puram`;
      document.getElementById('modalEmail').classList.remove('hidden');
    }

    function openQuoteModal(bookingId, vendorId) {
      const b = state.bookings.find(x => x.id === bookingId);
      const v = b?.vendors.find(x => x.id === vendorId);
      if (!b || !v) return;
      modalContext = { bookingId, vendorId, payStage: null };
      document.getElementById('quoteVendorLabel').innerHTML = `<strong>${b.id} • ${b.clientName}</strong><br>${v.name} — ${v.nightsOrRoute} (Check-in: ${formatDateShort(v.checkIn)})`;
      document.getElementById('verifyOrigQuoteChk').checked = false;
      document.getElementById('verifyHotelEmailChk').checked = false;
      document.getElementById('quoteTotalCost').value = v.totalCost || '';
      document.getElementById('quoteAdvanceDueDate').value = v.advanceDueDate || addDays(TODAY, 1);
      document.getElementById('quoteRefInput').value = v.confRef || '';
      document.getElementById('verifyOpsName').value = v.verifiedBy || '';
      document.getElementById('modalQuote').classList.remove('hidden');
    }

    function openPayVendorModal(bookingId, vendorId, stage) {
      const b = state.bookings.find(x => x.id === bookingId);
      const v = b?.vendors.find(x => x.id === vendorId);
      if (!b || !v) return;
      modalContext = { bookingId, vendorId, payStage: stage };
      const rem = Math.max(0, v.totalCost - v.paidAmount);
      const suggestedAmt = stage === 'advance' && v.type === 'hotel' ? Math.round(v.totalCost * 0.5) : rem;

      document.getElementById('payModalTitle').textContent = stage === 'advance' ? (v.type === 'ferry' ? 'Pay Ferry Ticket Amount' : 'Pay 50% Hotel Advance') : 'Pay Final Pre-Check-in Balance';
      document.getElementById('payVendorSummary').innerHTML = `
        <div class="font-bold text-slate-900">${v.name} (${b.id})</div>
        <div>Guest: ${b.clientName} • Check-in: ${formatDateShort(v.checkIn)}</div>
        <div>Total Vendor Cost: <b>${formatINR(v.totalCost)}</b> • Already Paid: <b>${formatINR(v.paidAmount)}</b> • Remaining: <b class="text-rose-600">${formatINR(rem)}</b></div>
      `;
      document.getElementById('payAmountInput').value = suggestedAmt;
      document.getElementById('payDateInput').value = TODAY;
      document.getElementById('payUtrInput').value = '';
      document.getElementById('modalPayVendor').classList.remove('hidden');
    }

    function openClientReceiptModal() {
      const sel = document.getElementById('clientReceiptBooking');
      sel.innerHTML = state.bookings.map(b => {
        const due = Math.max(0, b.sellingPrice - b.clientPaid);
        return `<option value="${b.id}">${b.id} — ${b.clientName} (Due: ${formatINR(due)})</option>`;
      }).join('');
      const first = state.bookings[0];
      document.getElementById('clientReceiptAmt').value = first ? Math.max(0, first.sellingPrice - first.clientPaid) : 10000;
      document.getElementById('clientReceiptRef').value = '';
      document.getElementById('modalClientReceipt').classList.remove('hidden');
    }

    function exportLedgerCsv() {
      const headers = ['ID', 'Date', 'Type', 'BookingID', 'Party', 'Description', 'Mode', 'Reference', 'AmountINR'];
      const lines = [headers.join(',')];
      state.ledger.forEach(t => {
        const row = [
          t.id,
          t.date,
          t.type === 'inflow' ? 'Client Receipt' : 'Vendor Payout',
          t.bookingId,
          `"${(t.party || '').replace(/"/g, '""')}"`,
          `"${(t.description || '').replace(/"/g, '""')}"`,
          t.mode,
          t.ref,
          t.amount
        ];
        lines.push(row.join(','));
      });
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `TryTrabby_Daily_Ledger_${TODAY}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Accounting ledger CSV downloaded.');
    }

    let activeCabPortalId = null;

    function addCabDutyRow(dateVal = TODAY, routeVal = '', vehVal = 'AC Ertiga') {
      const box = document.getElementById('cabDutyRows');
      const div = document.createElement('div');
      div.className = 'cab-duty-row grid grid-cols-12 gap-1.5 items-center bg-slate-50 p-2 rounded-lg border border-slate-200';
      div.innerHTML = `
        <input type="date" class="cd-date col-span-4 px-2 py-1 text-xs border border-slate-300 rounded bg-white" value="${dateVal}" required />
        <input type="text" class="cd-route col-span-5 px-2 py-1 text-xs border border-slate-300 rounded bg-white" placeholder="Pickup / Sightseeing route" value="${routeVal}" required />
        <input type="text" class="cd-veh col-span-2 px-2 py-1 text-xs border border-slate-300 rounded bg-white" value="${vehVal}" required />
        <button type="button" class="cd-del col-span-1 text-slate-400 hover:text-rose-600 flex justify-center"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
      `;
      div.querySelector('.cd-del').addEventListener('click', () => div.remove());
      box.appendChild(div);
      lucide.createIcons();
    }

    function getCabShareUrl(sheet, baseOverride) {
      const payload = btoa(unescape(encodeURIComponent(JSON.stringify(sheet))));
      const base = (baseOverride && baseOverride.trim()) ? baseOverride.trim().split('?')[0].split('#')[0] : window.location.href.split('?')[0].split('#')[0];
      return `${base}?cabForm=${encodeURIComponent(sheet.id)}&cabData=${encodeURIComponent(payload)}`;
    }

    let activeShareSheetId = null;
    function openShareCabModal(sheet) {
      activeShareSheetId = sheet.id;
      const isLocalOrBlob = window.location.protocol === 'blob:' || window.location.protocol === 'file:';
      document.getElementById('shareCabBlobNotice').classList.toggle('hidden', !isLocalOrBlob);
      let savedBase = '';
      try { savedBase = localStorage.getItem('trytrabby_base_url') || ''; } catch (e) {}
      const baseInp = document.getElementById('shareBaseUrlOverride');
      if (baseInp) baseInp.value = savedBase;
      const url = getCabShareUrl(sheet, savedBase);
      const dutySummary = sheet.duties.map((d, i) => `${i + 1}. ${formatDateShort(d.date)} (${d.vehicle}): ${d.route}`).join('\n');
      const waText =
`Hi ${sheet.vendorName},

Please find the TryTrabby cab duty sheet for *${sheet.clientName}* (${sheet.bookingId}):
${dutySummary}

Once the trip is completed, open the link below, enter your actual trip costs, and click *Send for Payment* (TryTrabby will clear your balance within 3 days):
${url}`;
      const urlInp = document.getElementById('shareCabUrlInput');
      const waTa = document.getElementById('shareCabWaTextarea');
      urlInp.value = url;
      waTa.value = waText;
      const phoneClean = (sheet.vendorPhone || '').replace(/\D/g, '');
      document.getElementById('btnOpenShareCabWa').href = `https://wa.me/${phoneClean}?text=${encodeURIComponent(waText)}`;
      document.getElementById('modalShareCabLink').classList.remove('hidden');
      copyTextSafely(url, urlInp);
      lucide.createIcons();
    }

    function recalcCabPortalTotal() {
      let sum = 0;
      document.querySelectorAll('#cabPortalDutiesList .cab-duty-cost').forEach(inp => { sum += Number(inp.value) || 0; });
      document.getElementById('cabPortalTotal').value = sum;
    }

    function appendVendorExtraCabRow(d = { date: TODAY, vehicle: 'AC Ertiga', route: '', cost: 0 }) {
      const list = document.getElementById('cabPortalDutiesList');
      const div = document.createElement('div');
      div.className = 'cab-portal-row cab-portal-extra p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2';
      div.innerHTML = `
        <div class="flex items-center justify-between">
          <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-200 text-amber-900">Additional On-Trip Cab</span>
          <button type="button" class="cab-extra-del text-slate-400 hover:text-rose-600"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
          <div class="sm:col-span-3">
            <label class="block text-[10px] font-semibold text-slate-600 uppercase">Date</label>
            <input type="date" value="${d.date || TODAY}" class="cp-date w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" required />
          </div>
          <div class="sm:col-span-3">
            <label class="block text-[10px] font-semibold text-slate-600 uppercase">Vehicle</label>
            <input type="text" value="${(d.vehicle || 'AC Ertiga').replace(/"/g, '&quot;')}" placeholder="AC Ertiga" class="cp-veh w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" required />
          </div>
          <div class="sm:col-span-4">
            <label class="block text-[10px] font-semibold text-slate-600 uppercase">Extra Trip / Route</label>
            <input type="text" value="${(d.route || '').replace(/"/g, '&quot;')}" placeholder="e.g., Extra Chidiyatapu drop" class="cp-route w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" required />
          </div>
          <div class="sm:col-span-2">
            <label class="block text-[10px] font-semibold text-slate-600 uppercase">Cost (₹)</label>
            <input type="number" min="0" value="${d.cost || 0}" class="cab-duty-cost w-full px-2 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg bg-white" />
          </div>
        </div>
      `;
      div.querySelector('.cab-duty-cost').addEventListener('input', recalcCabPortalTotal);
      div.querySelector('.cab-extra-del').addEventListener('click', () => { div.remove(); recalcCabPortalTotal(); });
      list.appendChild(div);
      recalcCabPortalTotal();
      lucide.createIcons();
    }

    function openCabPortalModal(sheetId) {
      const sheet = state.cabSheets.find(x => x.id === sheetId);
      if (!sheet) return;
      activeCabPortalId = sheetId;
      document.getElementById('cabPortalMeta').textContent = `${sheet.id} • ${sheet.bookingId} (${sheet.clientName}) • Vendor: ${sheet.vendorName}`;
      document.getElementById('cabPortalDriver').value = sheet.driverInfo || '';

      const list = document.getElementById('cabPortalDutiesList');
      list.innerHTML = '';
      sheet.duties.forEach(d => {
        if (d.isAdditional) {
          appendVendorExtraCabRow(d);
        } else {
          const div = document.createElement('div');
          div.className = 'cab-portal-row p-3 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center';
          div.dataset.date = d.date;
          div.dataset.vehicle = d.vehicle;
          div.dataset.route = d.route;
          div.innerHTML = `
            <div class="sm:col-span-8">
              <div class="text-xs font-bold text-slate-900">${formatDateShort(d.date)} • ${d.vehicle}</div>
              <div class="text-xs text-slate-600">${d.route}</div>
            </div>
            <div class="sm:col-span-4">
              <label class="block text-[10px] font-semibold text-slate-500 uppercase">Actual Cost (₹)</label>
              <input type="number" min="0" value="${d.cost || 0}" class="cab-duty-cost w-full px-2.5 py-1.5 text-sm font-semibold border border-slate-300 rounded-lg bg-white" />
            </div>
          `;
          div.querySelector('.cab-duty-cost').addEventListener('input', recalcCabPortalTotal);
          list.appendChild(div);
        }
      });

      recalcCabPortalTotal();
      document.getElementById('modalCabPortal').classList.remove('hidden');
      lucide.createIcons();
    }

    function syncCabSheetsToVendors() {
      (state.cabSheets || []).forEach(sheet => {
        if (sheet.status !== 'sent_for_payment' && sheet.status !== 'cleared') return;
        const b = state.bookings.find(x => x.id === sheet.bookingId);
        if (!b) return;
        const isl = sheet.island || 'Port Blair';
        const existing = b.vendors.find(v => v.cabSheetId === sheet.id);
        if (existing) {
          existing.location = isl;
          existing.totalCost = sheet.totalCost;
          existing.balanceDueDate = sheet.dueBy || existing.balanceDueDate;
          existing.nightsOrRoute = `${sheet.duties.length} cab duties • ${sheet.driverInfo || 'Vendor Bill'}`;
          if (sheet.status === 'cleared' || existing.paidAmount >= existing.totalCost) {
            existing.status = 'settled';
          } else {
            existing.status = 'balance_due';
          }
        } else {
          b.vendors.push({
            id: 'V-CAB-' + sheet.id,
            cabSheetId: sheet.id,
            type: 'cab',
            name: `${sheet.vendorName} (Cab Logistics)`,
            email: 'vendor@cabs.com',
            location: isl,
            checkIn: sheet.duties[0]?.date || TODAY,
            nightsOrRoute: `${sheet.duties.length} cab duties • ${sheet.driverInfo || 'Vendor Bill'}`,
            totalCost: sheet.totalCost,
            paidAmount: sheet.status === 'cleared' ? sheet.totalCost : 0,
            status: sheet.status === 'cleared' ? 'settled' : 'balance_due',
            advanceDueDate: TODAY,
            balanceDueDate: sheet.dueBy || addDays(TODAY, 3),
            confRef: sheet.id
          });
        }
      });
    }

    function renderCabs() {
      const sel = document.getElementById('cabBookingSelect');
      const prev = sel.value;
      sel.innerHTML = state.bookings.map(b => `<option value="${b.id}">${b.id} — ${b.clientName} (${formatDateShort(b.startDate)})</option>`).join('');
      if (prev) sel.value = prev;

      const pendingCnt = state.cabSheets.filter(c => c.status === 'sent_for_payment').length;
      document.getElementById('badgeCabPending').textContent = String(pendingCnt);
      document.getElementById('mobBadgeCabs').textContent = String(pendingCnt);

      const f = document.getElementById('cabStatusFilter').value;
      const islFilter = document.getElementById('cabIslandFilter').value;
      const rows = state.cabSheets.filter(c => {
        const matchStatus = f === 'all' || c.status === f;
        const matchIsl = islFilter === 'all' || (c.island || 'Port Blair') === islFilter;
        return matchStatus && matchIsl;
      });
      const list = document.getElementById('cabSheetsList');
      if (!rows.length) {
        list.innerHTML = '<div class="p-8 text-center text-sm text-slate-500">No cab duty sheets for this filter.</div>';
        return;
      }

      const badgeMap = {
        pending_vendor: '<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">Awaiting Vendor Bill</span>',
        sent_for_payment: '<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">Sent for Payment • Clear in 3 Days</span>',
        cleared: '<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">Cleared / Paid</span>'
      };

      list.innerHTML = rows.map(c => `
        <div class="p-4 sm:px-5 space-y-2.5 hover:bg-slate-50/70">
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-xs font-bold text-slate-500">${c.id}</span>
                <span class="text-sm font-bold text-slate-900">${c.vendorName}</span>
                <span class="px-2 py-0.5 rounded text-[11px] font-semibold bg-sky-50 text-sky-800 border border-sky-200">${c.island || 'Port Blair'}</span>
                ${badgeMap[c.status] || c.status}
              </div>
              <p class="text-xs text-slate-600 mt-0.5">${c.bookingId} • Guest: <b>${c.clientName}</b> • ${c.duties.length} cab duty/days ${c.driverInfo ? '• ' + c.driverInfo : ''}</p>
              ${c.dueBy && c.status === 'sent_for_payment' ? `<p class="text-xs font-semibold text-rose-600 mt-0.5">Clearance Due By: ${formatDateShort(c.dueBy)} (3-Day SLA)</p>` : ''}
            </div>
            <div class="text-right">
              <div class="text-[11px] text-slate-500">Vendor Bill</div>
              <div class="text-base font-bold text-slate-900">${formatINR(c.totalCost)}</div>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2 pt-1">
            <button type="button" data-action="cab-open-portal" data-cab-id="${c.id}" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold">
              <i data-lucide="external-link" class="w-3.5 h-3.5"></i> Open Vendor Form
            </button>
            <button type="button" data-action="cab-copy-link" data-cab-id="${c.id}" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs font-semibold">
              <i data-lucide="copy" class="w-3.5 h-3.5"></i> Copy Form Link
            </button>
            ${c.status === 'sent_for_payment' ? `<button type="button" data-action="cab-clear-pay" data-cab-id="${c.id}" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">Verify &amp; Clear Payment</button>` : ''}
          </div>
        </div>
      `).join('');
    }

    function renderAll() {
      syncCabSheetsToVendors();
      renderRadar();
      renderPipeline();
      renderCabs();
      renderAccounting();
      lucide.createIcons();
    }

    // Event Listeners
    document.querySelectorAll('.nav-tab, .nav-tab-mob').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });
    document.getElementById('btnMobileMoreMenu').addEventListener('click', e => {
      e.stopPropagation();
      document.getElementById('mobileMoreDropdown').classList.toggle('hidden');
    });
    document.addEventListener('click', () => {
      document.getElementById('mobileMoreDropdown').classList.add('hidden');
    });
    document.getElementById('btnMobImportCsv').addEventListener('click', () => document.getElementById('btnOpenImportCsv').click());

    document.getElementById('btnTogglePipeFilters').addEventListener('click', () => {
      document.getElementById('pipelineFiltersPanel').classList.toggle('hidden');
    });
    document.getElementById('btnToggleRadarFilters').addEventListener('click', () => {
      document.getElementById('radarFiltersPanel').classList.toggle('hidden');
    });

    document.getElementById('btnOpenNewSale').addEventListener('click', () => switchTab('sales'));



    ['radarFilterSelect', 'radarTypeFilter', 'radarIslandFilter', 'radarSortSelect'].forEach(id => {
      document.getElementById(id).addEventListener('change', () => { renderRadar(); lucide.createIcons(); });
    });
    document.getElementById('radarSearchInput').addEventListener('input', () => { renderRadar(); lucide.createIcons(); });
    document.getElementById('btnClearRadarFilters').addEventListener('click', () => {
      document.getElementById('radarSearchInput').value = '';
      document.getElementById('radarFilterSelect').value = 'all';
      document.getElementById('radarTypeFilter').value = 'all';
      document.getElementById('radarIslandFilter').value = 'all';
      document.getElementById('radarSortSelect').value = 'urgency';
      renderRadar();
      lucide.createIcons();
    });

    document.querySelectorAll('.kpi-card').forEach(card => {
      card.addEventListener('click', () => {
        const sel = document.getElementById('radarFilterSelect');
        const key = card.dataset.kpiFilter;
        sel.value = sel.value === key ? 'all' : key;
        renderRadar();
        lucide.createIcons();
      });
    });

    function copyTextSafely(text, fallbackEl) {
      try {
        if (fallbackEl) {
          fallbackEl.focus();
          fallbackEl.select();
          document.execCommand('copy');
        } else {
          const tmp = document.createElement('textarea');
          tmp.value = text;
          tmp.style.position = 'fixed';
          tmp.style.opacity = '0';
          document.body.appendChild(tmp);
          tmp.focus();
          tmp.select();
          document.execCommand('copy');
          document.body.removeChild(tmp);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).catch(() => {});
        }
      } catch (err) {}
    }

    document.getElementById('btnCopyOpsDigest').addEventListener('click', () => {
      const lines = [`*TryTrabby Daily Ops & Payment Digest (${formatDateShort(TODAY)})*`, ''];
      let count = 0;
      state.bookings.forEach(b => {
        b.vendors.forEach(v => {
          if (v.status === 'settled') return;
          const due = getVendorNextDue(v);
          const delta = due ? diffDays(TODAY, due.date) : 99;
          if (delta <= 2 || v.status === 'pending_verification') {
            count++;
            const tag = v.status === 'pending_verification'
              ? 'VERIFY & APPROVE'
              : delta < 0
                  ? `OVERDUE ${Math.abs(delta)}D`
                  : delta === 0
                    ? 'DUE TODAY'
                    : `DUE IN ${delta}D`;
            lines.push(`• *[${tag}]* ${b.id} (${b.clientName}) — ${v.name}: ${due ? formatINR(due.amount) : 'Quote needed'}`);
          }
        });
      });
      if (count === 0) lines.push('All urgent payments and hotel emails are clear!');
      const text = lines.join('\n');
      const ta = document.getElementById('digestTextarea');
      ta.value = text;
      document.getElementById('btnOpenDigestWa').href = 'https://wa.me/?text=' + encodeURIComponent(text);
      document.getElementById('modalDigest').classList.remove('hidden');
      copyTextSafely(text, ta);
      lucide.createIcons();
      showToast('WhatsApp Ops Digest ready & copied!');
    });

    document.getElementById('btnCopyDigestModal').addEventListener('click', () => {
      const ta = document.getElementById('digestTextarea');
      copyTextSafely(ta.value, ta);
      showToast('Digest copied to clipboard!');
    });

    document.getElementById('pipelineSearch').addEventListener('input', renderPipeline);
    ['pipelineStatusFilter', 'pipelineTypeFilter', 'pipelineIslandFilter', 'pipelineClientFilter'].forEach(id => {
      document.getElementById(id).addEventListener('change', renderPipeline);
    });
    document.getElementById('pipelineWindowFilter').addEventListener('change', e => {
      const box = document.getElementById('pipelineCustomDateBox');
      box.classList.toggle('hidden', e.target.value !== 'custom');
      renderPipeline();
    });
    ['pipelineDateFrom', 'pipelineDateTo'].forEach(id => {
      document.getElementById(id).addEventListener('change', renderPipeline);
    });
    document.getElementById('acctDateInput').addEventListener('change', renderAccounting);
    document.getElementById('btnCloseAcctDrilldown').addEventListener('click', () => {
      activeAcctCard = null;
      renderAccounting();
      lucide.createIcons();
    });
    document.querySelectorAll('.acct-kpi-card').forEach(card => {
      card.addEventListener('click', () => {
        const key = card.dataset.acctCard;
        if (activeAcctCard === key) {
          activeAcctCard = null;
          if (key === 'inflow' || key === 'outflow') {
            document.getElementById('ledgerTypeFilter').value = 'all';
            document.getElementById('ledgerDateScope').value = 'all';
          }
        } else {
          activeAcctCard = key;
          if (key === 'inflow' || key === 'outflow') {
            document.getElementById('ledgerTypeFilter').value = key;
            document.getElementById('ledgerDateScope').value = 'selected';
          }
        }
        renderAccounting();
        lucide.createIcons();
      });
    });
    document.getElementById('ledgerTypeFilter').addEventListener('change', renderAccounting);
    document.getElementById('ledgerDateScope').addEventListener('change', renderAccounting);
    document.getElementById('btnExportCsv').addEventListener('click', exportLedgerCsv);
    document.getElementById('btnDownloadVendorReport').addEventListener('click', () => downloadVendorReportCsv());
    ['reportCategorySelect', 'reportVendorSelect', 'reportDateFrom', 'reportDateTo'].forEach(id => {
      document.getElementById(id).addEventListener('change', () => { renderVendorReport(); lucide.createIcons(); });
    });
    document.getElementById('btnLogClientPayment').addEventListener('click', openClientReceiptModal);

    // Delegated action buttons on Radar & Pipeline
    document.addEventListener('click', e => {
      const closeTarget = e.target.closest('[data-close-modal]');
      if (closeTarget) {
        document.getElementById(closeTarget.dataset.closeModal).classList.add('hidden');
        return;
      }
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;
      const bId = btn.dataset.booking;
      const vId = btn.dataset.vendor;
      if (action === 'draft-email') openEmailModal(bId, vId);
      else if (action === 'confirm-quote') openQuoteModal(bId, vId);
      else if (action === 'pay-vendor') openPayVendorModal(bId, vId, btn.dataset.stage);
      else if (action === 'group-wa') {
        const b = state.bookings.find(x => x.id === bId);
        if (!b) return;
        const lines = [
          `*TRYTRABBY OPS HANDOVER — ${b.id}*`,
          `*Guest:* ${b.clientName} (${b.clientPhone})`,
          `*Package:* ${b.packageTitle}`,
          `*Arrival:* ${formatDateShort(b.startDate)}`,
          `*Selling:* ${formatINR(b.sellingPrice)} | *Client Paid:* ${formatINR(b.clientPaid)} | *Due:* ${formatINR(Math.max(0, b.sellingPrice - b.clientPaid))}`,
          '',
          '*Hotels & Ferries:*'
        ];
        b.vendors.forEach((v, idx) => {
          lines.push(`${idx + 1}. [${v.type.toUpperCase()}] ${v.name} (${v.location}) — ${formatDateShort(v.checkIn)} | ${v.nightsOrRoute} | Cost: ${formatINR(v.totalCost)} (${v.status.replace('_', ' ').toUpperCase()})`);
        });
        const text = lines.join('\n');
        const ta = document.getElementById('digestTextarea');
        ta.value = text;
        document.getElementById('btnOpenDigestWa').href = 'https://wa.me/?text=' + encodeURIComponent(text);
        document.getElementById('modalDigest').classList.remove('hidden');
        copyTextSafely(text, ta);
        lucide.createIcons();
        showToast(`Group WhatsApp message ready for ${b.id}!`);
      } else if (action === 'dl-vendor-csv') {
        downloadVendorReportCsv(btn.dataset.vendorName);
      } else if (action === 'add-ontrip') {
        const b = state.bookings.find(x => x.id === bId);
        if (!b) return;
        modalContext = { bookingId: bId, vendorId: null, payStage: null };
        document.getElementById('onTripBookingLabel').textContent = `${b.id} • ${b.clientName} (${b.packageTitle})`;
        document.getElementById('formOnTrip').reset();
        document.getElementById('onTripDate').value = TODAY;
        document.getElementById('onTripPayFields').classList.add('hidden');
        document.getElementById('modalOnTrip').classList.remove('hidden');
      } else if (action === 'edit-vendor') {
        const b = state.bookings.find(x => x.id === bId);
        const v = b?.vendors.find(x => x.id === vId);
        if (!b || !v) return;
        modalContext = { bookingId: bId, vendorId: vId, payStage: null };
        document.getElementById('editVendorName').value = v.name;
        document.getElementById('editVendorLoc').value = v.location;
        document.getElementById('editVendorDate').value = v.checkIn;
        document.getElementById('editVendorSpec').value = v.nightsOrRoute;
        document.getElementById('editVendorCost').value = v.totalCost;
        document.getElementById('editVendorBalDate').value = v.balanceDueDate || addDays(v.checkIn, -3);
        document.getElementById('modalEditVendor').classList.remove('hidden');
      } else if (action === 'cab-open-portal') {
        openCabPortalModal(btn.dataset.cabId);
      } else if (action === 'cab-copy-link') {
        const sheet = state.cabSheets.find(x => x.id === btn.dataset.cabId);
        if (sheet) openShareCabModal(sheet);
      } else if (action === 'cab-clear-pay') {
        const sheet = state.cabSheets.find(x => x.id === btn.dataset.cabId);
        if (!sheet) return;
        const b = state.bookings.find(x => x.id === sheet.bookingId);
        if (b) {
          let v = b.vendors.find(x => x.cabSheetId === sheet.id);
          if (!v) {
            v = {
              id: 'V-CAB-' + sheet.id,
              cabSheetId: sheet.id,
              type: 'cab',
              name: `${sheet.vendorName} (Cab Logistics)`,
              email: 'vendor@cabs.com',
              location: 'Port Blair / Havelock / Neil',
              checkIn: sheet.duties[0]?.date || TODAY,
              nightsOrRoute: `${sheet.duties.length} cab duties • ${sheet.driverInfo || 'Trip Cabs'}`,
              totalCost: sheet.totalCost,
              paidAmount: 0,
              status: 'balance_due',
              advanceDueDate: TODAY,
              balanceDueDate: sheet.dueBy || addDays(TODAY, 3),
              confRef: sheet.id
            };
            b.vendors.push(v);
          }
          openPayVendorModal(b.id, v.id, 'balance');
        }
      } else if (action === 'acct-collect') {
        openClientReceiptModal();
        const sel = document.getElementById('clientReceiptBooking');
        sel.value = bId;
        const b = state.bookings.find(x => x.id === bId);
        if (b) document.getElementById('clientReceiptAmt').value = Math.max(0, b.sellingPrice - b.clientPaid);
      } else if (action === 'wa-remind') {
        const b = state.bookings.find(x => x.id === bId);
        if (!b) return;
        const due = Math.max(0, b.sellingPrice - b.clientPaid);
        document.getElementById('waClientMeta').textContent = `${b.id} • ${b.clientName} (${b.clientPhone}) • Pending: ${formatINR(due)}`;
        document.getElementById('waMessageTextarea').value =
`Hi ${b.clientName},

Greetings from TryTrabby! Your Andaman trip (${b.packageTitle}) starting ${formatDateShort(b.startDate)} is being finalized with our hotels and ferries.

• Total Package Cost: ${formatINR(b.sellingPrice)}
• Paid So Far: ${formatINR(b.clientPaid)}
• Balance Payable: ${formatINR(due)}

Kindly clear the remaining balance so we can release final hotel vouchers and ferry PNRs on time. Let us know if you need a fresh Razorpay link!

Warm regards,
TryTrabby Team`;
        document.getElementById('modalWhatsApp').classList.remove('hidden');
      }
    });

    // Copy Email & Mark Sent
    document.getElementById('btnCopyWaMessage').addEventListener('click', () => {
      const ta = document.getElementById('waMessageTextarea');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ta.value).catch(() => {
          ta.select();
          document.execCommand('copy');
        });
      } else {
        ta.select();
        document.execCommand('copy');
      }
      showToast('WhatsApp payment reminder copied.');
    });

    document.getElementById('btnCopyEmail').addEventListener('click', () => {
      const ta = document.getElementById('emailBodyTextarea');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ta.value).catch(() => {
          ta.select();
          document.execCommand('copy');
        });
      } else {
        ta.select();
        document.execCommand('copy');
      }
      showToast('Hotel availability email copied to clipboard.');
    });

    document.getElementById('btnMarkEmailSent').addEventListener('click', () => {
      const b = state.bookings.find(x => x.id === modalContext.bookingId);
      const v = b?.vendors.find(x => x.id === modalContext.vendorId);
      if (v) {
        v.status = 'email_sent';
        v.email = document.getElementById('emailToInput').value.trim();
        saveState();
        document.getElementById('modalEmail').classList.add('hidden');
        renderAll();
        showToast(`Marked email sent to ${v.name}.`);
      }
    });

    // Confirm Hotel Quote
    document.getElementById('formConfirmQuote').addEventListener('submit', e => {
      e.preventDefault();
      const b = state.bookings.find(x => x.id === modalContext.bookingId);
      const v = b?.vendors.find(x => x.id === modalContext.vendorId);
      if (!v) return;
      v.totalCost = Number(document.getElementById('quoteTotalCost').value);
      v.advanceDueDate = document.getElementById('quoteAdvanceDueDate').value;
      v.confRef = document.getElementById('quoteRefInput').value.trim();
      v.verifiedBy = document.getElementById('verifyOpsName').value.trim() || 'Ops Team';
      v.status = 'advance_due';
      saveState();
      document.getElementById('modalQuote').classList.add('hidden');
      renderAll();
      const advAmt = v.type === 'hotel' ? Math.round(v.totalCost * 0.5) : v.totalCost;
      showToast(`Verified & approved ${v.name} for payout (${formatINR(advAmt)})!`);
    });

    // Pay Vendor Form
    document.getElementById('formPayVendor').addEventListener('submit', e => {
      e.preventDefault();
      const b = state.bookings.find(x => x.id === modalContext.bookingId);
      const v = b?.vendors.find(x => x.id === modalContext.vendorId);
      if (!b || !v) return;
      const amt = Number(document.getElementById('payAmountInput').value);
      const pDate = document.getElementById('payDateInput').value;
      const mode = document.getElementById('payModeSelect').value;
      const utr = document.getElementById('payUtrInput').value.trim();

      v.paidAmount += amt;
      if (v.paidAmount >= v.totalCost) {
        v.status = 'settled';
      } else {
        v.status = 'balance_due';
      }

      state.ledger.unshift({
        id: 'TXN-' + Math.floor(1000 + Math.random() * 9000),
        date: pDate,
        type: 'outflow',
        vendorType: v.type,
        bookingId: b.id,
        party: v.name,
        description: modalContext.payStage === 'advance' ? '50% Advance Payment' : 'Pre-Check-in Balance Payment',
        mode,
        ref: utr,
        amount: amt
      });

      saveState();
      document.getElementById('modalPayVendor').classList.add('hidden');
      renderAll();
      showToast(`Recorded ${formatINR(amt)} payout to ${v.name} & posted to Daily Ledger.`);
    });

    // Client Receipt Form
    document.getElementById('formClientReceipt').addEventListener('submit', e => {
      e.preventDefault();
      const bId = document.getElementById('clientReceiptBooking').value;
      const b = state.bookings.find(x => x.id === bId);
      if (!b) return;
      const amt = Number(document.getElementById('clientReceiptAmt').value);
      const dt = document.getElementById('clientReceiptDate').value;
      const mode = document.getElementById('clientReceiptMode').value;
      const ref = document.getElementById('clientReceiptRef').value.trim();

      b.clientPaid += amt;
      state.ledger.unshift({
        id: 'TXN-' + Math.floor(1000 + Math.random() * 9000),
        date: dt,
        type: 'inflow',
        bookingId: b.id,
        party: b.clientName,
        description: 'Client Package Receipt',
        mode,
        ref,
        amount: amt
      });
      saveState();
      document.getElementById('modalClientReceipt').classList.add('hidden');
      renderAll();
      showToast(`Recorded ${formatINR(amt)} from ${b.clientName}.`);
    });

    // Sales Handover Form
    function extractSaleRowData(row) {
      const type = row.dataset.type;
      const checkIn = row.querySelector('.sv-date').value;
      const cost = Number(row.querySelector('.sv-cost').value) || 0;
      if (type === 'hotel') {
        const loc = row.querySelector('.sv-island').value;
        const rawHotel = row.querySelector('.sv-hotel').value;
        const name = rawHotel === '__custom__' ? (row.querySelector('.sv-hotel-custom').value.trim() || 'Custom Hotel') : rawHotel;
        const rawRoom = row.querySelector('.sv-roomcat').value;
        const roomCat = rawRoom === '__custom__' ? (row.querySelector('.sv-roomcat-custom').value.trim() || 'Standard Room') : rawRoom;
        if (rawHotel === '__custom__' || rawRoom === '__custom__') {
          saveCustomCatalogEntry(loc, name, roomCat);
        }
        const meal = row.querySelector('.sv-meal').value;
        const nights = row.querySelector('.sv-nights').value;
        const rooms = row.querySelector('.sv-rooms').value;
        const extA = Number(row.querySelector('.sv-ext-adult').value) || 0;
        const extC = Number(row.querySelector('.sv-ext-child').value) || 0;
        let extTxt = '';
        if (extA > 0 || extC > 0) extTxt = ` | Ext Mattress: ${extA} Adult, ${extC} Child`;
        return {
          type, name, loc, checkIn, cost,
          spec: `${nights}N • ${rooms} Rm (${roomCat}) • ${meal}${extTxt}`
        };
      }
      if (type === 'ferry') {
        const timeSel = row.querySelector('.sv-ferry-time').value;
        const timing = timeSel === '__custom__' ? (row.querySelector('.sv-ferry-time-custom').value.trim() || 'Custom Timing') : timeSel;
        const cls = row.querySelector('.sv-ferry-class').value;
        return {
          type,
          name: row.querySelector('.sv-ferry-op').value,
          loc: row.querySelector('.sv-ferry-route').value,
          checkIn,
          cost,
          spec: `${cls} • ${timing}`
        };
      }
      return {
        type,
        name: row.querySelector('.sv-name').value,
        loc: row.querySelector('.sv-loc').value,
        checkIn,
        cost,
        spec: row.querySelector('.sv-spec').value
      };
    }

    document.getElementById('btnSaleGroupWa').addEventListener('click', () => {
      const clientName = document.getElementById('saleClientName').value.trim() || 'New Guest';
      const clientPhone = document.getElementById('saleClientPhone').value.trim() || 'Phone TBD';
      const packageTitle = document.getElementById('salePackageTitle').value.trim() || 'Andaman Tour Package';
      const startDate = document.getElementById('saleStartDate').value;
      const sellingPrice = Number(document.getElementById('saleSellingPrice').value) || 0;
      const clientPaid = Number(document.getElementById('saleClientAdvance').value) || 0;
      const adults = document.getElementById('saleAdults').value || 2;
      const ch512 = document.getElementById('saleChildren512').value || 0;
      const chU5 = document.getElementById('saleChildrenUnder5').value || 0;
      const extA = document.getElementById('saleExtraAdult').value || 0;
      const extC = document.getElementById('saleExtraChild').value || 0;
      const rowEls = document.querySelectorAll('.sale-vendor-row');

      const lines = [
        '*NEW PACKAGE SOLD — HANDOVER TO OPS*',
        `*Guest:* ${clientName} (${clientPhone})`,
        `*Pax:* ${adults} Adults, ${ch512} Child (5-12y), ${chU5} Child (<5y) | *Ext. Mattress:* ${extA} Adult, ${extC} Child`,
        `*Package:* ${packageTitle}`,
        `*Arrival:* ${formatDateShort(startDate)}`,
        `*Package Total:* ${formatINR(sellingPrice)} | *Advance Recd:* ${formatINR(clientPaid)} | *Client Bal:* ${formatINR(Math.max(0, sellingPrice - clientPaid))}`,
        '',
        '*Hotels, Ferries & Extra Services:*'
      ];
      rowEls.forEach((row, idx) => {
        const d = extractSaleRowData(row);
        lines.push(`${idx + 1}. [${d.type.toUpperCase()}] ${d.name} (${d.loc}) — ${formatDateShort(d.checkIn)} | ${d.spec} | Est: ${formatINR(d.cost)}`);
      });
      lines.push('', '*Next Step:* Ops to email hotel(s) for availability & rate, then schedule 50% advance + T-3 pre-check-in balance.');

      const text = lines.join('\n');
      const ta = document.getElementById('digestTextarea');
      ta.value = text;
      document.getElementById('btnOpenDigestWa').href = 'https://wa.me/?text=' + encodeURIComponent(text);
      document.getElementById('modalDigest').classList.remove('hidden');
      copyTextSafely(text, ta);
      lucide.createIcons();
      showToast('Group WhatsApp handover message ready & copied!');
    });

    document.getElementById('btnAddHotelRow').addEventListener('click', () => addSalesVendorRow('hotel'));
    document.getElementById('btnAddFerryRow').addEventListener('click', () => addSalesVendorRow('ferry'));
    document.getElementById('btnAddExtraRow').addEventListener('click', () => addSalesVendorRow('extra'));

    document.getElementById('salesHandoverForm').addEventListener('submit', e => {
      e.preventDefault();
      const rowEls = document.querySelectorAll('.sale-vendor-row');
      if (!rowEls.length) {
        showToast('Please add at least one hotel or ferry item.');
        return;
      }

      const bId = 'TT-' + TODAY.slice(2, 4) + TODAY.slice(5, 7) + '-' + String(state.bookings.length + 1).padStart(2, '0');
      const clientName = document.getElementById('saleClientName').value.trim();
      const clientPhone = document.getElementById('saleClientPhone').value.trim();
      const packageTitle = document.getElementById('salePackageTitle').value.trim();
      const startDate = document.getElementById('saleStartDate').value;
      const sellingPrice = Number(document.getElementById('saleSellingPrice').value);
      const clientPaid = Number(document.getElementById('saleClientAdvance').value) || 0;

      const adults = document.getElementById('saleAdults').value || 2;
      const ch512 = document.getElementById('saleChildren512').value || 0;
      const chU5 = document.getElementById('saleChildrenUnder5').value || 0;
      const paxLabel = `${adults}A${Number(ch512) ? '+' + ch512 + 'C(5-12)' : ''}${Number(chU5) ? '+' + chU5 + 'C(<5)' : ''}`;

      const vendors = Array.from(rowEls).map((row, idx) => {
        const d = extractSaleRowData(row);
        return {
          id: 'V-' + Date.now() + '-' + idx,
          type: d.type,
          name: d.name,
          email: d.type === 'hotel' ? 'reservations@hotel.com' : d.type === 'ferry' ? 'bookings@ferry.com' : 'ops@trytrabby.com',
          location: d.loc,
          checkIn: d.checkIn,
          nightsOrRoute: `${d.spec} • ${paxLabel}`,
          totalCost: d.cost,
          paidAmount: 0,
          status: 'pending_verification',
          advanceDueDate: addDays(TODAY, 1),
          balanceDueDate: addDays(d.checkIn, -3),
          confRef: ''
        };
      });

      state.bookings.unshift({
        id: bId,
        clientName,
        clientPhone,
        packageTitle,
        startDate,
        sellingPrice,
        clientPaid,
        createdAt: TODAY,
        vendors
      });

      if (clientPaid > 0) {
        state.ledger.unshift({
          id: 'TXN-' + Math.floor(1000 + Math.random() * 9000),
          date: TODAY,
          type: 'inflow',
          bookingId: bId,
          party: clientName,
          description: 'Initial Package Advance on Sale',
          mode: 'UPI/Razorpay',
          ref: 'SALE_' + bId,
          amount: clientPaid
        });
      }

      saveState();
      e.target.reset();
      document.getElementById('saleStartDate').value = '2026-12-10';
      document.getElementById('saleVendorRows').innerHTML = '';
      addSalesVendorRow('hotel');
      addSalesVendorRow('ferry');
      switchTab('pipeline');
      showToast(`Package ${bId} handed over to Operations!`);
    });

    // Bulk CSV Migration
    let parsedCsvBookings = [];
    let parsedCsvLedger = [];

    function normalizeCsvDate(str) {
      const s = (str || '').trim();
      if (!s) return TODAY;
      if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
      const m = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
      if (m) {
        return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
      }
      return TODAY;
    }

    function parseCsvRows(text) {
      const rows = [];
      let row = [];
      let field = '';
      let inQuotes = false;
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        const next = text[i + 1];
        if (inQuotes) {
          if (ch === '"' && next === '"') { field += '"'; i++; }
          else if (ch === '"') { inQuotes = false; }
          else { field += ch; }
        } else {
          if (ch === '"') { inQuotes = true; }
          else if (ch === ',') { row.push(field.trim()); field = ''; }
          else if (ch === '\n' || (ch === '\r' && next === '\n')) {
            if (ch === '\r') i++;
            row.push(field.trim());
            if (row.some(c => c !== '')) rows.push(row);
            row = []; field = '';
          } else if (ch !== '\r') { field += ch; }
        }
      }
      if (field.length > 0 || row.length > 0) {
        row.push(field.trim());
        if (row.some(c => c !== '')) rows.push(row);
      }
      return rows;
    }

    document.getElementById('btnOpenImportCsv').addEventListener('click', () => {
      parsedCsvBookings = [];
      parsedCsvLedger = [];
      document.getElementById('csvFileInput').value = '';
      document.getElementById('csvPreviewBox').classList.add('hidden');
      document.getElementById('btnConfirmImportCsv').disabled = true;
      document.getElementById('modalImportCsv').classList.remove('hidden');
      lucide.createIcons();
    });

    document.getElementById('btnDownloadCsvTemplate').addEventListener('click', () => {
      const headers = [
        'Booking_ID', 'Client_Name', 'Client_Phone', 'Package_Title', 'Arrival_Date',
        'Selling_Price', 'Client_Paid', 'Item_Type', 'Vendor_Name', 'Location_Or_Route',
        'CheckIn_Or_Travel_Date', 'Details_Room_Class', 'Vendor_Cost', 'Vendor_Paid', 'Status', 'Confirmation_Ref'
      ];
      const sample1 = [
        'TT-OLD-001', 'Suresh & Kavita Rao', '+91 98450 22334', '2 Pax • 4N/5D Andaman Classic', '2026-12-12',
        '82000', '41000', 'hotel', 'Silver Sand Beach Resort, Havelock', 'Havelock',
        '2026-12-12', '2N • 1 Rm (Lagoon) • CP', '24000', '12000', 'balance_due', 'SS-HL-7712'
      ];
      const sample2 = [
        'TT-OLD-001', 'Suresh & Kavita Rao', '+91 98450 22334', '2 Pax • 4N/5D Andaman Classic', '2026-12-12',
        '82000', '41000', 'ferry', 'Makruzz', 'Port Blair → Havelock (PB-HL)',
        '2026-12-12', 'Premium Class • Makruzz (08:00 AM)', '3870', '3870', 'settled', 'MKZ-55019'
      ];
      const csv = [headers, sample1, sample2].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'TryTrabby_Migration_Template.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('CSV migration template downloaded!');
    });

    document.getElementById('csvFileInput').addEventListener('change', e => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = ev => {
        const rows = parseCsvRows(ev.target.result);
        if (rows.length < 2) {
          showToast('CSV file has no data rows.');
          return;
        }
        const hdr = rows[0].map(h => h.toLowerCase().replace(/\s+/g, '_'));
        const idx = name => hdr.indexOf(name);

        const bookingsMap = {};
        const ledgerEntries = [];

        rows.slice(1).forEach((r, rowIdx) => {
          const bId = r[idx('booking_id')] || `TT-MIG-${rowIdx + 1}`;
          const clientName = r[idx('client_name')] || 'Migrated Guest';
          const clientPhone = r[idx('client_phone')] || '';
          const pkgTitle = r[idx('package_title')] || 'Andaman Tour Package';
          const arrDate = normalizeCsvDate(r[idx('arrival_date')]);
          const sellingPrice = Number(r[idx('selling_price')]) || 0;
          const clientPaid = Number(r[idx('client_paid')]) || 0;

          if (!bookingsMap[bId]) {
            bookingsMap[bId] = {
              id: bId,
              clientName,
              clientPhone,
              packageTitle: pkgTitle,
              startDate: arrDate,
              sellingPrice,
              clientPaid,
              createdAt: TODAY,
              vendors: []
            };
            if (clientPaid > 0) {
              ledgerEntries.push({
                id: 'MIG-IN-' + bId,
                date: TODAY,
                type: 'inflow',
                bookingId: bId,
                party: clientName,
                description: 'Migrated Client Collection',
                mode: 'Migrated',
                ref: 'CSV_' + bId,
                amount: clientPaid
              });
            }
          }

          const vTypeRaw = (r[idx('item_type')] || 'hotel').toLowerCase();
          const vType = ['hotel', 'ferry', 'extra'].includes(vTypeRaw) ? vTypeRaw : 'hotel';
          const vName = r[idx('vendor_name')] || 'Vendor';
          const vLoc = r[idx('location_or_route')] || 'Port Blair';
          const vDate = normalizeCsvDate(r[idx('checkin_or_travel_date')] || arrDate);
          const vSpec = r[idx('details_room_class')] || '';
          const vCost = Number(r[idx('vendor_cost')]) || 0;
          const vPaid = Number(r[idx('vendor_paid')]) || 0;
          const vRef = r[idx('confirmation_ref')] || '';

          let vStatus = (r[idx('status')] || '').toLowerCase().trim();
          if (!['pending_verification', 'advance_due', 'balance_due', 'settled'].includes(vStatus)) {
            if (vCost > 0 && vPaid >= vCost) vStatus = 'settled';
            else if (vPaid > 0) vStatus = 'balance_due';
            else vStatus = 'pending_verification';
          }

          bookingsMap[bId].vendors.push({
            id: `V-MIG-${Date.now()}-${rowIdx}`,
            type: vType,
            name: vName,
            email: vType === 'hotel' ? 'reservations@hotel.com' : 'bookings@ferry.com',
            location: vLoc,
            checkIn: vDate,
            nightsOrRoute: vSpec,
            totalCost: vCost,
            paidAmount: vPaid,
            status: vStatus,
            advanceDueDate: addDays(TODAY, 1),
            balanceDueDate: addDays(vDate, -3),
            confRef: vRef
          });

          if (vPaid > 0) {
            ledgerEntries.push({
              id: `MIG-OUT-${bId}-${rowIdx}`,
              date: TODAY,
              type: 'outflow',
              vendorType: vType,
              bookingId: bId,
              party: vName,
              description: 'Migrated Vendor Payment',
              mode: 'Migrated',
              ref: vRef || ('CSV_' + bId),
              amount: vPaid
            });
          }
        });

        parsedCsvBookings = Object.values(bookingsMap);
        parsedCsvLedger = ledgerEntries;
        const totalItems = parsedCsvBookings.reduce((s, b) => s + b.vendors.length, 0);
        const box = document.getElementById('csvPreviewBox');
        box.textContent = `Ready to import ${parsedCsvBookings.length} booking(s) with ${totalItems} hotel/ferry/extra item(s).`;
        box.classList.remove('hidden');
        document.getElementById('btnConfirmImportCsv').disabled = parsedCsvBookings.length === 0;
      };
      reader.readAsText(file);
    });

    document.getElementById('btnConfirmImportCsv').addEventListener('click', () => {
      if (!parsedCsvBookings.length) return;
      const replace = document.getElementById('csvReplaceExisting').checked;
      const postLedger = document.getElementById('csvPostLedger').checked;

      if (replace) {
        state.bookings = parsedCsvBookings;
        state.ledger = postLedger ? parsedCsvLedger : [];
      } else {
        state.bookings = [...parsedCsvBookings, ...state.bookings];
        if (postLedger) state.ledger = [...parsedCsvLedger, ...state.ledger];
      }
      saveState();
      document.getElementById('modalImportCsv').classList.add('hidden');
      renderAll();
      switchTab('pipeline');
      showToast(`Imported ${parsedCsvBookings.length} booking(s) successfully!`);
    });

    document.getElementById('onTripPaidNow').addEventListener('change', e => {
      document.getElementById('onTripPayFields').classList.toggle('hidden', !e.target.checked);
    });

    document.getElementById('formOnTrip').addEventListener('submit', e => {
      e.preventDefault();
      const b = state.bookings.find(x => x.id === modalContext.bookingId);
      if (!b) return;
      const cat = document.getElementById('onTripCategory').value;
      const dt = document.getElementById('onTripDate').value;
      const vendor = document.getElementById('onTripVendor').value.trim();
      const cost = Number(document.getElementById('onTripCost').value) || 0;
      const notes = document.getElementById('onTripNotes').value.trim();
      const paidNow = document.getElementById('onTripPaidNow').checked;
      const mode = document.getElementById('onTripPayMode').value;
      const ref = document.getElementById('onTripPayRef').value.trim() || 'ONTRIP';

      const newV = {
        id: 'V-OT-' + Date.now(),
        type: 'extra',
        name: `${vendor} (${cat.split('(')[0].trim()})`,
        email: 'ops@trytrabby.com',
        location: 'On-Trip Add-On',
        checkIn: dt,
        nightsOrRoute: notes,
        totalCost: cost,
        paidAmount: paidNow ? cost : 0,
        status: paidNow ? 'settled' : 'advance_due',
        advanceDueDate: dt,
        balanceDueDate: dt,
        confRef: paidNow ? ref : ''
      };
      b.vendors.push(newV);

      if (paidNow) {
        state.ledger.unshift({
          id: 'TXN-' + Math.floor(1000 + Math.random() * 9000),
          date: dt,
          type: 'outflow',
          vendorType: 'extra',
          bookingId: b.id,
          party: newV.name,
          description: `On-Trip Add-On: ${notes}`,
          mode,
          ref,
          amount: cost
        });
      }
      saveState();
      document.getElementById('modalOnTrip').classList.add('hidden');
      renderAll();
      showToast(paidNow ? `On-Trip Add-On (${formatINR(cost)}) logged & posted to Ledger!` : `On-Trip Add-On queued for payout!`);
    });

    document.getElementById('formEditVendor').addEventListener('submit', e => {
      e.preventDefault();
      const b = state.bookings.find(x => x.id === modalContext.bookingId);
      const v = b?.vendors.find(x => x.id === modalContext.vendorId);
      if (!v) return;
      v.name = document.getElementById('editVendorName').value.trim();
      v.location = document.getElementById('editVendorLoc').value.trim();
      v.checkIn = document.getElementById('editVendorDate').value;
      v.nightsOrRoute = document.getElementById('editVendorSpec').value.trim();
      v.totalCost = Number(document.getElementById('editVendorCost').value) || 0;
      v.balanceDueDate = document.getElementById('editVendorBalDate').value;
      if (v.paidAmount >= v.totalCost && v.totalCost > 0) v.status = 'settled';
      saveState();
      document.getElementById('modalEditVendor').classList.add('hidden');
      renderAll();
      showToast(`Updated ${v.name}!`);
    });

    document.getElementById('btnAddCabDutyRow').addEventListener('click', () => addCabDutyRow(TODAY, '', 'AC Ertiga'));
    document.getElementById('cabStatusFilter').addEventListener('change', () => { renderCabs(); lucide.createIcons(); });
    document.getElementById('cabIslandFilter').addEventListener('change', () => { renderCabs(); lucide.createIcons(); });

    document.getElementById('formCabSheet').addEventListener('submit', e => {
      e.preventDefault();
      const bId = document.getElementById('cabBookingSelect').value;
      const b = state.bookings.find(x => x.id === bId);
      if (!b) return;
      const duties = Array.from(document.querySelectorAll('.cab-duty-row')).map(r => ({
        date: r.querySelector('.cd-date').value,
        route: r.querySelector('.cd-route').value.trim(),
        vehicle: r.querySelector('.cd-veh').value.trim(),
        cost: 0
      }));
      if (!duties.length) { showToast('Add at least one cab duty.'); return; }

      const sheet = {
        id: 'CAB-' + TODAY.slice(2, 4) + TODAY.slice(5, 7) + '-' + String(state.cabSheets.length + 1).padStart(2, '0'),
        bookingId: b.id,
        clientName: b.clientName,
        island: document.getElementById('cabIslandSelect').value,
        vendorName: document.getElementById('cabVendorName').value.trim(),
        vendorPhone: document.getElementById('cabVendorPhone').value.trim(),
        status: 'pending_vendor',
        submittedAt: '',
        dueBy: '',
        driverInfo: '',
        duties,
        totalCost: 0
      };
      state.cabSheets.unshift(sheet);
      saveState();
      e.target.reset();
      document.getElementById('cabDutyRows').innerHTML = '';
      addCabDutyRow(TODAY, 'Airport Pickup → Hotel', 'AC Ertiga');
      renderAll();
      openShareCabModal(sheet);
      showToast(`Created ${sheet.id} & ready to share!`);
    });

    function saveCabPortalSubmission(sendForPayment) {
      const sheet = state.cabSheets.find(x => x.id === activeCabPortalId);
      if (!sheet) return;
      const rowEls = document.querySelectorAll('#cabPortalDutiesList .cab-portal-row');
      const updatedDuties = [];
      let sum = 0;
      rowEls.forEach(rowEl => {
        const cost = Number(rowEl.querySelector('.cab-duty-cost').value) || 0;
        sum += cost;
        if (rowEl.classList.contains('cab-portal-extra')) {
          updatedDuties.push({
            date: rowEl.querySelector('.cp-date').value,
            vehicle: rowEl.querySelector('.cp-veh').value.trim() || 'AC Cab',
            route: rowEl.querySelector('.cp-route').value.trim() || 'Additional On-Trip Cab',
            cost,
            isAdditional: true
          });
        } else {
          updatedDuties.push({
            date: rowEl.dataset.date,
            vehicle: rowEl.dataset.vehicle,
            route: rowEl.dataset.route,
            cost
          });
        }
      });
      sheet.duties = updatedDuties;
      sheet.totalCost = sum;
      sheet.driverInfo = document.getElementById('cabPortalDriver').value.trim();

      if (sendForPayment) {
        sheet.status = 'sent_for_payment';
        sheet.submittedAt = TODAY;
        sheet.dueBy = addDays(TODAY, 3);
        const b = state.bookings.find(x => x.id === sheet.bookingId);
        if (b) {
          const existingCabV = b.vendors.find(v => v.cabSheetId === sheet.id);
          if (existingCabV) {
            existingCabV.totalCost = sheet.totalCost;
            existingCabV.nightsOrRoute = `${sheet.duties.length} cab duties • ${sheet.driverInfo || 'Vendor Bill'}`;
            existingCabV.status = existingCabV.paidAmount >= existingCabV.totalCost ? 'settled' : 'balance_due';
          } else {
            b.vendors.push({
            id: 'V-CAB-' + sheet.id,
            cabSheetId: sheet.id,
            type: 'cab',
            name: `${sheet.vendorName} (Cab Logistics)`,
            email: 'vendor@cabs.com',
            location: 'Island Cab Transfers',
            checkIn: sheet.duties[0]?.date || TODAY,
            nightsOrRoute: `${sheet.duties.length} cab duties • ${sheet.driverInfo || 'Vendor Bill'}`,
            totalCost: sheet.totalCost,
            paidAmount: 0,
            status: 'balance_due',
            advanceDueDate: TODAY,
            balanceDueDate: sheet.dueBy,
            confRef: sheet.id
            });
          }
        }
      }
      saveState();
      document.getElementById('modalCabPortal').classList.add('hidden');
      renderAll();
      showToast(sendForPayment ? `Sent for Payment! Due by ${formatDateShort(sheet.dueBy)} (3-Day SLA).` : 'Vendor bill draft saved.');
    }

    document.getElementById('shareBaseUrlOverride').addEventListener('input', e => {
      const val = e.target.value.trim();
      try { localStorage.setItem('trytrabby_base_url', val); } catch (err) {}
      const sheet = state.cabSheets.find(x => x.id === activeShareSheetId);
      if (sheet) openShareCabModal(sheet);
    });
    document.getElementById('btnPreviewFromShare').addEventListener('click', () => {
      document.getElementById('modalShareCabLink').classList.add('hidden');
      const sheet = state.cabSheets.find(x => x.id === activeShareSheetId);
      if (sheet) launchVendorOnlyPage(sheet, true);
    });
    document.getElementById('btnCopyShareCabUrl').addEventListener('click', () => {
      const inp = document.getElementById('shareCabUrlInput');
      copyTextSafely(inp.value, inp);
      showToast('Vendor form link copied!');
    });
    document.getElementById('btnCopyShareCabWa').addEventListener('click', () => {
      const ta = document.getElementById('shareCabWaTextarea');
      copyTextSafely(ta.value, ta);
      showToast('WhatsApp message with link copied!');
    });
    document.getElementById('btnCabSaveDraft').addEventListener('click', () => saveCabPortalSubmission(false));
    document.getElementById('btnVendorAddExtraCab').addEventListener('click', () => appendVendorExtraCabRow());
    document.getElementById('btnCabSendPayment').addEventListener('click', () => saveCabPortalSubmission(true));

    // Mark cabSheet cleared if paid via Pay Vendor modal
    const origPaySubmit = document.getElementById('formPayVendor');
    origPaySubmit.addEventListener('submit', () => {
      const b = state.bookings.find(x => x.id === modalContext.bookingId);
      const v = b?.vendors.find(x => x.id === modalContext.vendorId);
      if (v && v.cabSheetId && v.paidAmount >= v.totalCost) {
        const sheet = state.cabSheets.find(x => x.id === v.cabSheetId);
        if (sheet) { sheet.status = 'cleared'; saveState(); renderCabs(); }
      }
    });

    addCabDutyRow(TODAY, 'Port Blair Airport Pickup → Hotel', 'AC Ertiga');

    // Standalone Vendor-Only Mode (?cabForm=...) & Ops Auto-Import (?cabSubmit=...)
    function launchVendorOnlyPage(sheet, isPreview = false) {
      let backBar = document.getElementById('vpPreviewBackBar');
      if (isPreview) {
        if (!backBar) {
          backBar = document.createElement('div');
          backBar.id = 'vpPreviewBackBar';
          backBar.className = 'max-w-xl mx-auto mb-3 flex items-center justify-between bg-amber-100 border border-amber-300 text-amber-900 px-3.5 py-2 rounded-xl text-xs font-semibold';
          backBar.innerHTML = '<span>Vendor-Only View Preview (Internal app hidden)</span><button id="btnExitVpPreview" type="button" class="px-2.5 py-1 rounded-lg bg-slate-900 text-white">Back to Ops</button>';
          const vp = document.getElementById('vendorStandalonePage');
          vp.insertBefore(backBar, vp.firstChild);
          backBar.querySelector('#btnExitVpPreview').addEventListener('click', () => {
            document.getElementById('vendorStandalonePage').classList.add('hidden');
            document.getElementById('internalAppHeader').classList.remove('hidden');
            document.getElementById('internalAppMain').classList.remove('hidden');
            document.getElementById('internalMobileNav').classList.remove('hidden');
            renderAll();
          });
        }
        backBar.classList.remove('hidden');
      } else if (backBar) {
        backBar.classList.add('hidden');
      }
      document.getElementById('internalAppHeader').classList.add('hidden');
      document.getElementById('internalAppMain').classList.add('hidden');
      document.getElementById('internalMobileNav').classList.add('hidden');
      document.getElementById('vendorStandalonePage').classList.remove('hidden');
      document.getElementById('vendorPageLogo').src = document.getElementById('appBrandLogo').src;
      document.getElementById('vpMeta').textContent = `${sheet.id} • ${sheet.bookingId} (${sheet.clientName}) • ${sheet.island || 'Andaman'}`;
      document.getElementById('vpDriver').value = sheet.driverInfo || '';

      const list = document.getElementById('vpDutiesList');
      function recalcVp() {
        let sum = 0;
        list.querySelectorAll('.vp-cost').forEach(inp => { sum += Number(inp.value) || 0; });
        document.getElementById('vpTotal').value = sum;
      }
      function addVpExtraRow(d = { date: TODAY, vehicle: 'AC Ertiga', route: '', cost: 0 }) {
        const div = document.createElement('div');
        div.className = 'vp-row vp-extra p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2';
        div.innerHTML = `
          <div class="flex items-center justify-between">
            <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-200 text-amber-900">Additional On-Trip Cab</span>
            <button type="button" class="vp-del text-slate-400 hover:text-rose-600"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
            <input type="date" value="${d.date || TODAY}" class="vp-date sm:col-span-3 w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" required />
            <input type="text" value="${(d.vehicle || 'AC Ertiga').replace(/"/g, '&quot;')}" placeholder="Vehicle" class="vp-veh sm:col-span-3 w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" required />
            <input type="text" value="${(d.route || '').replace(/"/g, '&quot;')}" placeholder="Extra Trip / Route" class="vp-route sm:col-span-4 w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" required />
            <input type="number" min="0" value="${d.cost || 0}" placeholder="₹" class="vp-cost sm:col-span-2 w-full px-2 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg bg-white" />
          </div>`;
        div.querySelector('.vp-cost').addEventListener('input', recalcVp);
        div.querySelector('.vp-del').addEventListener('click', () => { div.remove(); recalcVp(); });
        list.appendChild(div);
        recalcVp();
        lucide.createIcons();
      }

      list.innerHTML = '';
      sheet.duties.forEach(d => {
        if (d.isAdditional) { addVpExtraRow(d); }
        else {
          const div = document.createElement('div');
          div.className = 'vp-row p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2';
          div.dataset.date = d.date; div.dataset.vehicle = d.vehicle; div.dataset.route = d.route;
          div.innerHTML = `
            <div>
              <div class="text-xs font-bold text-slate-900">${formatDateShort(d.date)} • ${d.vehicle}</div>
              <div class="text-xs text-slate-600">${d.route}</div>
            </div>
            <div class="w-full sm:w-32">
              <label class="block text-[10px] font-semibold text-slate-500 uppercase">Actual Cost (₹)</label>
              <input type="number" min="0" value="${d.cost || 0}" class="vp-cost w-full px-2.5 py-1.5 text-sm font-semibold border border-slate-300 rounded-lg bg-white" />
            </div>`;
          div.querySelector('.vp-cost').addEventListener('input', recalcVp);
          list.appendChild(div);
        }
      });
      recalcVp();

      function collectVpSheet(isSubmit) {
        const duties = [];
        let sum = 0;
        list.querySelectorAll('.vp-row').forEach(r => {
          const cost = Number(r.querySelector('.vp-cost').value) || 0;
          sum += cost;
          if (r.classList.contains('vp-extra')) {
            duties.push({ date: r.querySelector('.vp-date').value, vehicle: r.querySelector('.vp-veh').value.trim() || 'AC Cab', route: r.querySelector('.vp-route').value.trim() || 'Additional Cab', cost, isAdditional: true });
          } else {
            duties.push({ date: r.dataset.date, vehicle: r.dataset.vehicle, route: r.dataset.route, cost });
          }
        });
        sheet.duties = duties;
        sheet.totalCost = sum;
        sheet.driverInfo = document.getElementById('vpDriver').value.trim();
        if (isSubmit) {
          sheet.status = 'sent_for_payment';
          sheet.submittedAt = TODAY;
          sheet.dueBy = addDays(TODAY, 3);
        }
        try { localStorage.setItem('trytrabby_vendor_draft_' + sheet.id, JSON.stringify(sheet)); } catch (e) {}
        return sheet;
      }

      document.getElementById('btnVpAddExtra').addEventListener('click', () => addVpExtraRow());
      document.getElementById('btnVpSaveDraft').addEventListener('click', () => {
        const updated = collectVpSheet(false);
        const resumeUrl = getCabShareUrl(updated);
        document.getElementById('vpResumeLinkInput').value = resumeUrl;
        document.getElementById('vpDraftSavedBox').classList.remove('hidden');
        showToast('Draft saved! You can re-edit anytime using the saved link.');
      });
      document.getElementById('btnCopyVpResume').addEventListener('click', () => {
        const inp = document.getElementById('vpResumeLinkInput');
        copyTextSafely(inp.value, inp);
        showToast('Resume link copied!');
      });
      document.getElementById('btnVpSubmitPay').addEventListener('click', () => {
        const updated = collectVpSheet(true);
        const base = window.location.href.split('?')[0].split('#')[0];
        const payload = btoa(unescape(encodeURIComponent(JSON.stringify(updated))));
        const syncLink = `${base}?cabSubmit=${encodeURIComponent(payload)}`;
        const waMsg = `*TryTrabby Cab Bill Submitted (${updated.id})*%0AGuest: ${updated.clientName}%0AVendor: ${updated.vendorName}%0ATotal: ${formatINR(updated.totalCost)}%0ADue By: ${formatDateShort(updated.dueBy)} (3-Day SLA)%0A%0AOps Sync Link (click to load into SalesOps):%0A${encodeURIComponent(syncLink)}`;
        document.getElementById('btnVpSendOpsWa').href = `https://wa.me/?text=${waMsg}`;
        document.getElementById('vpSubmittedMeta').textContent = `Total Bill: ${formatINR(updated.totalCost)} • Clearance Due By: ${formatDateShort(updated.dueBy)} (3-Day SLA)`;
        document.getElementById('vpFormBody').classList.add('hidden');
        document.getElementById('vpSubmittedBody').classList.remove('hidden');
      });
      lucide.createIcons();
    }

    try {
      const params = new URLSearchParams(window.location.search);
      const cabFormId = params.get('cabForm');
      const cabDataRaw = params.get('cabData');
      const cabSubmitRaw = params.get('cabSubmit');

      if (cabFormId && cabDataRaw) {
        let sheet = JSON.parse(decodeURIComponent(escape(atob(cabDataRaw))));
        try {
          const savedDraft = localStorage.getItem('trytrabby_vendor_draft_' + cabFormId);
          if (savedDraft) sheet = JSON.parse(savedDraft);
        } catch (e) {}
        launchVendorOnlyPage(sheet);
      } else if (cabSubmitRaw) {
        const submitted = JSON.parse(decodeURIComponent(escape(atob(cabSubmitRaw))));
        const idx = state.cabSheets.findIndex(x => x.id === submitted.id);
        if (idx >= 0) state.cabSheets[idx] = submitted;
        else state.cabSheets.unshift(submitted);
        syncCabSheetsToVendors();
        saveState();
        switchTab('cabs');
        showToast(`Imported vendor bill ${submitted.id} (${formatINR(submitted.totalCost)})!`);
      }
    } catch (e) {}

    // Sync active working date picker & default date inputs to today's date
    function syncActiveDateInputs(dt) {
      TODAY = dt || getLocalTodayStr();
      const picker = document.getElementById('globalTodayPicker');
      if (picker) picker.value = TODAY;
      const acctInp = document.getElementById('acctDateInput');
      if (acctInp) acctInp.value = TODAY;
      const crInp = document.getElementById('clientReceiptDate');
      if (crInp) crInp.value = TODAY;
      const otInp = document.getElementById('onTripDate');
      if (otInp) otInp.value = TODAY;
      const rTo = document.getElementById('reportDateTo');
      if (rTo) rTo.value = TODAY;
    }
    syncActiveDateInputs(TODAY);
    document.getElementById('globalTodayPicker').addEventListener('change', e => {
      if (!e.target.value) return;
      syncActiveDateInputs(e.target.value);
      renderAll();
      showToast(`Working date set to ${formatDateShort(TODAY)}`);
    });

    // Init
    addSalesVendorRow('hotel');
    addSalesVendorRow('ferry');
    renderAll();
