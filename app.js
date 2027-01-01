function getLocalTodayStr() {
      const d = new Date();
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    }
    let TODAY = getLocalTodayStr();
    let GLOBAL_RANGE = { isRange: false, from: TODAY, to: TODAY };

    function getSalesCycleRange(refDateStr) {
      const [yStr, mStr, dStr] = (refDateStr || TODAY).split('-');
      let y = Number(yStr), m = Number(mStr), d = Number(dStr);
      let startY = y, startM = m;
      if (d < 5) {
        startM -= 1;
        if (startM < 1) { startM = 12; startY -= 1; }
      }
      let endY = startY, endM = startM + 1;
      if (endM > 12) { endM = 1; endY += 1; }
      const pad = n => String(n).padStart(2, '0');
      return { start: `${startY}-${pad(startM)}-05`, end: `${endY}-${pad(endM)}-05` };
    }

    function getSalesCupBadge(count) {
      if (count > 15) return { icon: '🏆', label: 'Over Achiever', cls: 'bg-purple-50 text-purple-800 border-purple-200' };
      if (count === 15) return { icon: '🥇', label: 'Gold Cup', cls: 'bg-amber-50 text-amber-800 border-amber-300' };
      if (count >= 10) return { icon: '🥈', label: 'Silver Cup', cls: 'bg-slate-100 text-slate-800 border-slate-300' };
      if (count >= 5) return { icon: '🥉', label: 'Bronze Cup', cls: 'bg-orange-50 text-orange-800 border-orange-200' };
      return { icon: '🎯', label: `${count}/5 to Bronze`, cls: 'bg-slate-50 text-slate-600 border-slate-200' };
    }

    function isDateInGlobalFilter(dt) {
      if (!dt) return false;
      if (!GLOBAL_RANGE.isRange) return dt === TODAY;
      return dt >= GLOBAL_RANGE.from && dt <= GLOBAL_RANGE.to;
    }
    const STORAGE_KEY = 'trytrabby_salesops_prod_v1';
    const SB_CONFIG_KEY = 'trytrabby_supabase_cfg_v1';
    const ACTIVE_USER_KEY = 'trytrabby_active_user_v1';

    // Team Hierarchy & Role Permissions
    const TEAM_DIRECTORY = {
      'Rishab Kumar Nandi': {
        name: 'Rishab Kumar Nandi',
        pin: '9090',
        role: 'super_admin',
        roleLabel: 'Super Admin',
        allowedTabs: ['radar', 'pipeline', 'sales', 'cabs', 'accounting', 'reports'],
        canVerify: true,
        canPay: true,
        canEditOps: true,
        canClearPetty: true,
        canImportCsv: true,
        canManageCloud: true
      },
      'Rajiv': {
        name: 'Rajiv',
        pin: '4545',
        role: 'ops',
        roleLabel: 'Ops',
        allowedTabs: ['radar', 'pipeline', 'sales', 'cabs', 'accounting'],
        canVerify: true,
        canPay: true,
        canEditOps: true,
        canClearPetty: false,
        canImportCsv: false,
        canManageCloud: false
      },
      'Anish': {
        name: 'Anish',
        pin: '1212',
        role: 'sales',
        roleLabel: 'Sales',
        allowedTabs: ['sales', 'pipeline', 'radar'],
        canVerify: false,
        canPay: false,
        canEditOps: false,
        canClearPetty: false,
        canImportCsv: false,
        canManageCloud: false
      },
      'Pavan': {
        name: 'Pavan',
        pin: '2323',
        role: 'sales',
        roleLabel: 'Sales',
        allowedTabs: ['sales', 'pipeline', 'radar'],
        canVerify: false,
        canPay: false,
        canEditOps: false,
        canClearPetty: false,
        canImportCsv: false,
        canManageCloud: false
      }
    };

    // Role permission templates (used for dynamic staff_profiles logins across all 4 roles)
    const ROLE_TEMPLATES = {
      super_admin: {
        role: 'super_admin',
        roleLabel: 'Super Admin',
        allowedTabs: ['radar', 'pipeline', 'sales', 'cabs', 'accounting', 'reports'],
        canVerify: true,
        canPay: true,
        canEditOps: true,
        canClearPetty: true,
        canImportCsv: true,
        canManageCloud: true
      },
      ops: {
        role: 'ops',
        roleLabel: 'Ops',
        allowedTabs: ['radar', 'pipeline', 'sales', 'cabs', 'accounting'],
        canVerify: true,
        canPay: true,
        canEditOps: true,
        canClearPetty: false,
        canImportCsv: false,
        canManageCloud: false
      },
      accounts: {
        role: 'accounts',
        roleLabel: 'Accounts',
        allowedTabs: ['accounting', 'reports', 'pipeline', 'radar'],
        canVerify: false,
        canPay: true,
        canEditOps: false,
        canClearPetty: true,
        canImportCsv: false,
        canManageCloud: false
      },
      sales: {
        role: 'sales',
        roleLabel: 'Sales',
        allowedTabs: ['sales', 'pipeline', 'radar'],
        canVerify: false,
        canPay: false,
        canEditOps: false,
        canClearPetty: false,
        canImportCsv: false,
        canManageCloud: false
      }
    };

    function buildUserFromStaffProfile(profile) {
      if (!profile || !profile.full_name) return null;
      const tpl = ROLE_TEMPLATES[profile.role] || ROLE_TEMPLATES.sales;
      const userObj = {
        name: profile.full_name,
        email: profile.email || '',
        pin: '',
        ...tpl
      };
      TEAM_DIRECTORY[profile.full_name] = userObj;
      return userObj;
    }

    let currentUser = null;
    try {
      const savedUser = localStorage.getItem(ACTIVE_USER_KEY);
      if (savedUser && TEAM_DIRECTORY[savedUser]) currentUser = TEAM_DIRECTORY[savedUser];
    } catch (e) { console.warn('SalesOps:', e?.message || e); }

    // One-time deployment config (set supabaseKey once in repo; sync & login are automatic for all staff)
    const APP_CLOUD_CONFIG = {
      supabaseUrl: 'https://dfnjqifpvendfcwwtynz.supabase.co',
      supabaseKey: 'sb_publishable_7lJnSaL3GotawmFm-843aw_M8o-mtcA'
    };

    let sbClient = null;
    function getSbConfig() {
      if (APP_CLOUD_CONFIG.supabaseUrl && APP_CLOUD_CONFIG.supabaseKey) {
        return { url: APP_CLOUD_CONFIG.supabaseUrl, key: APP_CLOUD_CONFIG.supabaseKey, requireAuth: true };
      }
      try {
        const raw = localStorage.getItem(SB_CONFIG_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (e) { return null; }
    }
    function initSupabaseIfConfigured() {
      const cfg = getSbConfig();
      if (cfg && cfg.url && cfg.key && window.supabase && window.supabase.createClient) {
        try {
          let authStorage;
          try {
            const k = '__tt_test__';
            localStorage.setItem(k, '1');
            localStorage.removeItem(k);
            authStorage = window.localStorage;
          } catch (e) {
            const mem = {};
            authStorage = {
              getItem: key => (key in mem ? mem[key] : null),
              setItem: (key, val) => { mem[key] = String(val); },
              removeItem: key => { delete mem[key]; }
            };
          }
          sbClient = window.supabase.createClient(cfg.url, cfg.key, {
            auth: { persistSession: true, autoRefreshToken: true, storage: authStorage }
          });
          return true;
        } catch (e) { console.warn('SalesOps:', e?.message || e); }
      }
      sbClient = null;
      return false;
    }
    initSupabaseIfConfigured();
    const HOTEL_CATALOG = {"Port Blair": {"AR Pride": ["Deluxe", "Super Deluxe"], "Hotel Shreesh": ["Deluxe", "Super Deluxe"], "Island Tourister": ["Standard Room", "Deluxe", "Honey Moon", "Standard Luxuary"], "Hotel Seagull": ["Deluxe Room"], "The Pearl": ["Deluxe", "Super Deluxe", "Suite", "Family Deluxe"], "The Marina Manor": ["Deluxe", "Family Room"], "Sampat Regency": ["Standard Room", "Deluxe Room", "Triple Room", "Suite Room"], "Bell Elite": ["P.Deluxe without Balcony", "P.Deluxe with Balcony", "P.Suite with Bathtub"], "Beyond Blu": ["Harmony Hideout", "Elegance Retreat", "Zen Executive", "Zen Premium"], "Darwin City": ["Darwin Deluxe", "Darwin Suite"], "Hotel Atlanta": ["Deluxe Room (No View)", "Family Room (No View)", "Signature Sea View with Bathtub", "Premium Sea View with Balcony"], "Driftwood": ["Deluxe Room", "Royal Suite", "Honeymoon Suite"], "Hotel Silver Spring": ["Deluxe", "Luxuary"], "Sea Deck": ["Executive Room", "Superior Room (Bistro Balcony & Bathtub)", "Semi Deluxe Room (Sea facing & Bathtub)", "Deluxe Room (Sea Facing with Balcony & Bath Tub)"], "Olive Hotel & Suites": ["Studio Room", "Classic Seaview", "Privileged Seaview"], "Reef Atlantis": ["Deluxe Room", "Family Room", "Suite Room"], "Star Paradise": ["Basic Deluxe Room", "Deluxe Room", "Sea Facing Deluxe Room"], "Adhvasaha Beach Spa Resort": ["Premium Cottage with Bathtub & Balcony", "Executive Room with Bathtub", "Premium Luxuary Cottage with Balcony", "Premium Beach Cottage with Balcony", "Deluxe Suite Cottage with Balcony"], "Eastern Gate": ["Superior Room", "Premium Room", "Executive Room"], "Mansha Palace": ["Deluxe Room", "Executive Room", "Elegant Suite Room", "Palace Suite", "Royal Suite"], "Mansha Regency": ["Deluxe Room", "Suite Room"], "Sand Heaven": ["Super Deluxe Room"], "Sea Shell Marine Hill": ["Standard Room", "Executive Room", "Deluxe Room"], "Sea Shell Coral Cove": ["Standard Room", "Executive Room", "Deluxe Room", "Club Room"], "Hill Top International": ["Premium Room", "Superior Room"], "Coral Reef Port Blair": ["Coral Premium", "Coral Deluxe", "Coral Suite"], "Sandhya Residency": ["Standard", "Deluxe", "Deluxe Family", "Premium Room", "Premium Bathtub"], "Grand Paradise": ["Deluxe"], "GKM Grand Hotel": ["Deluxe", "Standard"], "Bay Leaf Inn": ["Standard", "Deluxe", "Premium"], "Coral Inn": ["Standard", "Deluxe", "Deluxe King", "Twin Family Room"], "Seven Sea's Dream Castle": ["Double Bed Room", "Triple Bed Room", "4 Bedded Room"], "Hotel Rain Bird": ["Deluxe", "Super Deluxe", "Family Deluxe"], "Haywizz": ["Premium", "Deluxe"], "TSG Emerald View": ["Cozy Room", "Standard Room", "Deluxe Room", "Suite"], "TSG Grand": ["Cozy Room", "Deluxe Room"], "LemonTree Hotels": ["Superior Room", "Studio Room", "Suite Room"], "Silver Sand Sentinal": ["Premiere Room", "Deluxe Room", "Luxuary Room", "Royal Suite"], "Silver Sand Sea Princess Beach Resort": ["Deluxe Room (Partial Sea Facing)", "Superior (Ocean View)", "Premiere Room (Beach-front)", "Luxuary Room (Beachfront with Jacuzzi)"], "Symphony Samudra": ["Casa Tropicana (Tropical Rainforest)", "Casa Tropicana (Lake with Resort View)", "Sky Villa(Sea View & Sunset View)", "Aqua Villa(Lake View with Direct Access)", "Hill Villa(Lake View)", "Garden Suit Villa"], "Peerless Beach Resort": ["Superior Room", "Deluxe Room", "Cottage"], "Sea Scape": ["Deluxe Room", "Deluxe King Room", "Deluxe Triple Bed Room", "Family Room"], "6IX Sea Shores": ["Deluxe Ocean View", "Superior Ocean View (Double Sized Jacuzzi)", "Suite Ocean View (Double Sized Jacuzzi)"], "Hotel Kings": ["Standard Room", "Deluxe Room", "Suite Room", "Family Room"], "Seahills Hotel": ["Standard Room", "Premium Deluxe Room", "Premium Suite Pool View Room", "Premium Suite Sea VIew Room", "VIP Lounge"]}, "Havelock": {"Havelock Gateway": ["Deluxe Room", "Super Deluxe"], "Havelock Exotic Beach Resort": ["Sea View Deluxe Cottage", "Sea View Cottage + Bathtub", "Sea View Luxuary Pool Cottage", "Sea Facing Cottage with Jacuzzi"], "Holiday N Holiday Beach Resort": ["Studio Room", "Modern Margin", "Royal Reins", "Suite Rooms with 2 Beds"], "White Coral Beach Resort": ["Deluxe Room", "Deluxe Room with Bath Tub", "Family Room"], "Arina Island Resort": ["Barren", "Red Skin Villa", "Ross Villa", "Smith Villa"], "Aquays Resort": ["Havelock Plaza", "Lagoon Plaza (Bath Tub)", "Family Plaza (2 King Beds + Bath Tub)"], "Havelock Island Beach Resort": ["Deluxe Cottage", "Super Deluxe Cottage", "Premium Cottage", "Suite Cottage Garden Facing", "Suite Cottage Partial Beach Facing", "Luxuary Suit Cottage", "Family Cottage"], "Shangrilas Beach Resort": ["Deluxe Room", "Family Room", "Cottage Room"], "Radha Krishna Resort": ["Deluxe Room", "Super Deluxe Room", "Cottage Room", "Family Cottage Room"], "Lemon Grass Beach Resort": ["Cottage Room", "Lagoon Room", "Lagoon Suite", "Honeymoon Suite", "Executive Suite"], "Barefoot Resort": ["Nicobari Cottage", "Andaman Villa", "Duplex Cottage", "Nicobari Villa", "Tented Cottage"], "Placid Garden": ["Cottage Room", "Cottage Plus Room", "Villa Room"], "De Havelock Queen": ["Coral Room", "Whistling Water Pool Access", "Havelock Queen Suite", "Coral Family Room", "Coral Family Room + Bathtub"], "Silver Sand Beach Resort": ["Andaman Villa", "Andaman Pearl", "Andaman Exotica (Sea Side)", "Andaman Lagoon (Beach Front)", "Pool Villa (Pool & Sea View)", "Indulgence Suite (Ocean View)"], "Coral Bently": ["Platinum Deluxe", "Signature Stay", "Family Nest"], "Golden Pebbles": ["Wooden Deluxe Room"], "Moonlit Sands": ["Standard Room", "Family Room"], "Symphony Palms Beach Resort": ["Havelock Casa Forest View", "Havelock Casa Pool View", "Havelock Cottage Pool Access Pool View", "Havelock Lagoon Beach View+Beach Access", "Havelock Garden Suite", "Havelock Water Villa", "Havelock Pool Villa", "Presidential Palm Suite"], "Sea Hills Resort Havelock": ["Bamboo Saa Room", "La Bougain Villa Room"], "Ocean Blue Resort": ["Deluxe Room", "Super Deluxe Room", "Family Room"], "Haywizz Havelock": ["Premium Pool View", "Deluxe with Private Pool"], "Honey Moon Beach Resort": ["Standard Room", "Premium Deluxe"], "Dolphin Beach Resort": ["Standard Cottage", "Executive Cottage", "Deluxe Cottage", "Deluxe Suite Cottage", "VIP Cottage"], "Satya Resort": ["Villa Koko", "Villa Pyima", "Villa Mahua", "Villa Cirrus", "Villa Saal"], "De Foret": ["De Tropical", "De Standing Duplex", "De Belle VIlla (Bathtub)", "De Belle Villa (Private Pool)"], "Wild Orchid Resort": ["Classic Room", "Style Room", "Suite Room"], "Sandy Waves": ["Premium Room", "Superior Room (Bathtub)", "Family Suite (Bathtub)"], "Ocean Pearl Beach Resort": ["Deluxe", "Executive", "Cottage"]}, "Neil": {"Deep Sea Resort": ["Standard Cottage", "Standard Triple Bed Cottage", "Deluxe Room", "Deluxe Family Room"], "Save Green Resort": ["AC Deluxe Room", "AC Super Deluxe Room"], "CS Empire": ["Premium Room", "Deluxe Room", "Super Deluxe Room", "Suite Room with B.Tub"], "Reef Valley Resort": ["AC Deluxe Cottage", "AC Deluxe Villa", "AC Family Executive Villa"], "Coco N Huts Resort": ["Deluxe Room", "Family Room", "Semi Deluxe Room", "Building / Garden VIew", "New Standard AC Cottage", "Standard AC Cottage"], "Symphony Summer Sands Beach Resort": ["Casa Earth", "Casa Air", "Casa Aqua", "Neil Ocean Suite", "The Beach Mansion"], "Lakshmi Continental": ["Double Bedroom", "Triple Bedroom"], "Seven Seas Dream Casstle": ["Double Bedroom", "Triple Bedroom", "Four Bedded Room"], "Hotel Shreesh": ["Deluxe Double Bed", "Deluxe Triple Bed"], "Purnima Resorts": ["Deluxe Double Bed", "Deluxe Triple Bed"], "Hotel Exotica Squares": ["Premium AC Room", "Deluxe AC Room"], "Neil Banjara": ["Deluxe Cottage"], "Coral Garden Resort": ["Garden Suite", "Grand Suite", "Royal Suite", "Fancy Suite"], "Silver Sand Beach Resort Neil": ["Neil Panaroma", "Luxuary Bliss", "Neil Exotica"], "Aquas Neil": ["Neil Plaza", "Family Suite", "Lagoon VIsta", "Crane Sea Villa (Bath Tub)", "Vinsons Sea Villa (Private Pool+Bathtub+Beachside)"], "Sandy Ridge Resort": ["Deluxe Cottage", "Family Villa Triple", "Suite with Bathtub"], "Neha Palace": ["Deluxe AC Room", "Cottage AC Room"], "Tango Beach Resort": ["Semi Deluxe Room", "Deluxe Room", "Lagoon Room", "Suite Villa"], "TSG Aura": ["Seaside Room with Balcony"]}};

    function addDays(dateStr, days) {
      const d = new Date(dateStr + 'T00:00:00Z');
      d.setUTCDate(d.getUTCDate() + days);
      return d.toISOString().slice(0, 10);
    }

    function diffDays(fromStr, toStr) {
      const a = new Date(fromStr + 'T00:00:00Z');
      const b = new Date(toStr + 'T00:00:00Z');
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
        bookings: [],
        cabSheets: [],
        pettyExpenses: [],
        ledger: []
      };
    }

    const FERRY_CATALOG = {"Nautika": {"classes": ["Luxury", "Royal", "Business"], "routes": {"Port Blair → Havelock (PB-HL)": ["(Nautika) 06:15 AM", "(Nautika Pro) 07:30 AM", "(Nautika) 11:00 AM", "(Nautika Pro) 12:00 PM", "(Nautika Pro) 12:30 PM"], "Havelock → Neil (HL-NL)": ["(Nautika) 08:15 AM", "(Nautika Pro) 09:25 AM", "(Nautika Pro) 03:00 PM"], "Neil → Port Blair (NL-PB)": ["(Nautika) 09:30 AM", "(Nautika Pro) 10:25 AM", "(Nautika Pro) 10:35 AM", "(Nautika Pro) 04:15 PM"], "Havelock → Port Blair (HL-PB)": []}}, "Makruzz": {"classes": ["Premium", "Deluxe", "Royal"], "routes": {"Port Blair → Havelock (PB-HL)": ["Makruzz (06:00 AM)", "Makruzz (08:00 AM)", "Makruzz (08:45 AM)", "Makruzz (11:30 AM)", "Makruzz (01:00 PM)", "Makruzz (02:00 PM)"], "Havelock → Neil (HL-NL)": ["Makruzz (10:00 AM)", "Makruzz (10:45 AM)", "Makruzz (02:30 PM)"], "Neil → Port Blair (NL-PB)": ["Makruzz (11:30 AM)", "Makruzz (12:15 PM)", "Makruzz (04:00 PM)"], "Havelock → Port Blair (HL-PB)": []}}, "Green Ocean": {"classes": ["Economy", "Premium", "Royal"], "routes": {"Port Blair → Havelock (PB-HL)": ["Green Ocean-1 (06:30 AM)", "Green Ocean-2 (07:00 AM)", "Green Ocean-1 (01:15 PM)"], "Havelock → Neil (HL-NL)": ["Green Ocean-1 (09:15 AM)", "Green Ocean-2 (09:45 AM)"], "Neil → Port Blair (NL-PB)": ["Green Ocean-1 (11:00 AM)", "Green Ocean-2 (11:15 AM)"], "Havelock → Port Blair (HL-PB)": ["Green Ocean-1 (03:45 PM)"], "Havelock → Port Blair via Neil (HL-PB VIA NL)": ["Green Ocean-1 (Via NL)", "Green Ocean-2 (Via NL)"]}}};
    const CAB_VENDOR_CATALOG = {
      'Port Blair': ['Arasu'],
      'Havelock': ['Susheel Kumar'],
      'Neil': ['Tapas', 'Sujeet'],
      'Multi-Island': ['Arasu', 'Susheel Kumar', 'Tapas', 'Sujeet']
    };
    const CAB_VEHICLES = [
      'Cab 4 / Cab 7 Seater',
      'Cab 7 Seater',
      'Tata Winger',
      'Tempo Traveller',
      'Bus'
    ];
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
      } catch (e) { console.warn('SalesOps:', e?.message || e); }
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
      } catch (e) { console.warn('SalesOps:', e?.message || e); }
    }
    mergeCustomCatalog();

    let state = loadState();
    let activeTab = 'radar';
    let pipelineMode = 'active';
    let modalContext = { bookingId: null, vendorId: null, payStage: null };
    let activeAcctCard = null;

    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.bookings) && Array.isArray(parsed.ledger)) {
            if (!Array.isArray(parsed.cabSheets)) parsed.cabSheets = getSeedState().cabSheets;
            if (!Array.isArray(parsed.pettyExpenses)) parsed.pettyExpenses = getSeedState().pettyExpenses;
            return parsed;
          }
        }
      } catch (e) { console.warn('SalesOps:', e?.message || e); }
      return getSeedState();
    }

    let _cloudPullInFlight = false;
    let _cloudPullPending = false;
    let _cloudSyncInFlight = false;
    let _cloudSyncPending = false;
    const _lastSyncedHashes = new Map();

    function snapshotHashes(st) {
      ['bookings', 'cabSheets', 'pettyExpenses', 'ledger'].forEach(col => {
        (st[col] || []).forEach(item => {
          if (item && item.id) {
            try { _lastSyncedHashes.set(col + ':' + item.id, JSON.stringify(item)); } catch (e) { console.warn('SalesOps:', e?.message || e); }
          }
        });
      });
    }
    snapshotHashes(state);

    function stampDirtyRecords(st) {
      const now = Date.now();
      ['bookings', 'cabSheets', 'pettyExpenses', 'ledger'].forEach(col => {
        (st[col] || []).forEach(item => {
          if (!item || !item.id) return;
          const key = col + ':' + item.id;
          let ser = '';
          try { ser = JSON.stringify(item); } catch (e) { console.warn('SalesOps:', e?.message || e); }
          const prev = _lastSyncedHashes.get(key);
          if (prev !== ser || !item.updatedAt) {
            item.updatedAt = now;
            try { _lastSyncedHashes.set(key, JSON.stringify(item)); } catch (e) { console.warn('SalesOps:', e?.message || e); }
          }
        });
      });
    }

    function mergeById(localArr, cloudArr, preferCloudOnTie = true) {
      const map = new Map();
      (cloudArr || []).forEach(item => {
        if (item && item.id) map.set(item.id, item);
      });
      (localArr || []).forEach(item => {
        if (!item || !item.id) return;
        const existing = map.get(item.id);
        if (!existing) {
          map.set(item.id, item);
          return;
        }
        const localTs = Number(item.updatedAt) || 0;
        const cloudTs = Number(existing.updatedAt) || 0;
        if (localTs > cloudTs) {
          map.set(item.id, item);
        } else if (localTs === cloudTs && !preferCloudOnTie) {
          map.set(item.id, item);
        }
      });
      return Array.from(map.values());
    }

    const APP_BUILD_VERSION = '1798789016';
    const UNSAVED_FLAG_KEY = 'tt_has_unsaved_changes';
    let _hasUnsavedChanges = false;
    try { _hasUnsavedChanges = localStorage.getItem(UNSAVED_FLAG_KEY) === '1'; } catch (_) {}

    function updateUnsavedBanner(show, msg, actionLabel, isAuthIssue) {
      const banner = document.getElementById('ttUnsavedBanner');
      const msgEl = document.getElementById('ttUnsavedBannerMsg');
      const btn = document.getElementById('btnTtUnsavedAction');
      if (!banner) return;
      if (!show) {
        banner.classList.add('hidden');
        return;
      }
      if (msgEl && msg) msgEl.textContent = msg;
      if (btn) {
        btn.textContent = actionLabel || (isAuthIssue ? 'Sign In to Sync' : 'Retry Sync');
        btn.dataset.mode = isAuthIssue ? 'login' : 'retry';
      }
      banner.classList.remove('hidden');
    }

    function markUnsavedChanges(reason, isAuthIssue = false) {
      _hasUnsavedChanges = true;
      try { localStorage.setItem(UNSAVED_FLAG_KEY, '1'); } catch (_) {}
      setSyncStatus('error', isAuthIssue ? 'Session Expired' : 'Unsaved');
      updateUnsavedBanner(true, reason || 'Unsaved changes on this device — retry sync to save to cloud.', isAuthIssue ? 'Sign In to Sync' : 'Retry Sync', isAuthIssue);
    }

    function clearUnsavedChanges() {
      _hasUnsavedChanges = false;
      try { localStorage.removeItem(UNSAVED_FLAG_KEY); } catch (_) {}
      updateUnsavedBanner(false);
    }

    window.addEventListener('beforeunload', (e) => {
      if (_hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    });

    document.getElementById('btnTtUnsavedAction')?.addEventListener('click', () => {
      const btn = document.getElementById('btnTtUnsavedAction');
      if (btn?.dataset.mode === 'login') {
        if (typeof openStaffLoginModal === 'function') openStaffLoginModal();
      } else {
        syncStateToCloud();
      }
    });

    // Lightweight version.json checker so open tabs prompt to refresh after new deploys
    let _updateBannerShown = false;
    async function checkForAppUpdate() {
      if (_updateBannerShown) return;
      try {
        const res = await fetch(`version.json?_=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) return;
        const info = await res.json();
        if (info && info.version && String(info.version) !== APP_BUILD_VERSION) {
          _updateBannerShown = true;
          document.getElementById('ttUpdateBanner')?.classList.remove('hidden');
        }
      } catch (_) {}
    }
    async function forceFreshAppReload() {
      const btn = document.getElementById('btnTtReloadApp');
      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Refreshing…';
      }
      try {
        if ('caches' in window && typeof caches.keys === 'function') {
          const keys = await caches.keys();
          await Promise.all(keys.map(k => caches.delete(k)));
        }
      } catch (_) {}
      try {
        const u = new URL(window.location.href);
        u.searchParams.set('r', String(Date.now()));
        if (activeTab) u.hash = '#' + activeTab;
        window.location.replace(u.toString());
      } catch (_) {
        window.location.reload();
      }
    }
    document.addEventListener('click', (e) => {
      if (e.target && e.target.closest && e.target.closest('#btnTtReloadApp')) {
        e.preventDefault();
        forceFreshAppReload();
      }
    });
    setTimeout(checkForAppUpdate, 4000);
    setInterval(checkForAppUpdate, 120000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) checkForAppUpdate();
    });

    async function hasValidCloudSession() {
      if (!sbClient) return false;
      const cfg = getSbConfig();
      if (cfg && cfg.requireAuth !== false) {
        if (!currentUser) return false;
        try {
          const { data } = await sbClient.auth.getSession();
          return Boolean(data && data.session && data.session.user);
        } catch (e) {
          return false;
        }
      }
      return Boolean(currentUser);
    }

    async function syncStateToCloud() {
      if (!sbClient) return;
      if (!(await hasValidCloudSession())) {
        if (currentUser) {
          markUnsavedChanges('Session expired — changes are saved locally. Sign in again to sync to the cloud.', true);
        }
        return;
      }
      if (_cloudSyncInFlight) {
        _cloudSyncPending = true;
        return;
      }
      _cloudSyncInFlight = true;
      try {
        const { data: existing, error: readErr } = await sbClient.from('trytrabby_app_state').select('data').eq('id', 'main').maybeSingle();
        if (readErr) {
          showToast('Cloud read error: ' + readErr.message);
          return;
        }
        let payload = state;
        setSyncStatus('syncing', 'Syncing...');
        const deletedCabs = Array.from(new Set([...(state.deletedCabIds || []), ...((existing?.data?.deletedCabIds) || [])]));
        const delCabSet = new Set(deletedCabs);
        const deletedLedger = Array.from(new Set([...(state.deletedLedgerIds || []), ...((existing?.data?.deletedLedgerIds) || [])]));
        const delLedgerSet = new Set(deletedLedger);
        const deletedBookings = Array.from(new Set([...(state.deletedBookingIds || []), ...((existing?.data?.deletedBookingIds) || [])]));
        const delBookingSet = new Set(deletedBookings);
        const deletedPetty = Array.from(new Set([...(state.deletedPettyIds || []), ...((existing?.data?.deletedPettyIds) || [])]));
        const delPettySet = new Set(deletedPetty);
        const mergedAudit = mergeAuditLogs(state.auditLog || [], existing?.data?.auditLog || []);
        const deletedCredits = Array.from(new Set([...(state.deletedCreditIds || []), ...((existing?.data?.deletedCreditIds) || [])]));
        const delCreditSet = new Set(deletedCredits);
        const mergedLockState = mergeLockedMonthsMeta(state, existing?.data || {});
        const mergedCredits = mergeById(state.vendorCredits || [], existing?.data?.vendorCredits || [], false).filter(c => !delCreditSet.has(c.id));
        if (existing && existing.data && Array.isArray(existing.data.bookings)) {
          payload = {
            bookings: mergeById(state.bookings, existing.data.bookings, false).filter(b => !delBookingSet.has(b.id)),
            cabSheets: mergeById(state.cabSheets, existing.data.cabSheets, false).filter(c => !delCabSet.has(c.id)),
            pettyExpenses: mergeById(state.pettyExpenses, existing.data.pettyExpenses, false).filter(p => !delPettySet.has(p.id)),
            ledger: mergeById(state.ledger, existing.data.ledger, false).filter(t => !delLedgerSet.has(t.id)),
            deletedCabIds: deletedCabs,
            deletedLedgerIds: deletedLedger,
            deletedBookingIds: deletedBookings,
            deletedPettyIds: deletedPetty,
            deletedCreditIds: deletedCredits,
            auditLog: mergedAudit,
            lockedMonths: mergedLockState.lockedMonths,
            lockedMonthsMeta: mergedLockState.lockedMonthsMeta,
            vendorCredits: mergedCredits
          };
        }
        try {
          const { data: cabRows } = await sbClient.from('trytrabby_cab_forms').select('id, data');
          if (Array.isArray(cabRows) && cabRows.length) {
            const cabList = payload.cabSheets || [];
            let cabMerged = false;
            cabRows.forEach(r => {
              if (!r.data || delCabSet.has(r.id)) return;
              const idx = cabList.findIndex(x => x.id === r.id);
              if (idx >= 0) {
                if ((Number(r.data.updatedAt) || 0) > (Number(cabList[idx].updatedAt) || 0)) {
                  cabList[idx] = r.data;
                  cabMerged = true;
                }
              } else {
                cabList.unshift(r.data);
                cabMerged = true;
              }
            });
            payload.cabSheets = cabList;
            if (cabMerged && typeof syncCabSheetsToVendors === 'function') {
              state = payload;
              syncCabSheetsToVendors();
            }
          }
        } catch (err) { console.warn('SalesOps:', err?.message || err); }
        state = payload;
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { console.warn('SalesOps:', e?.message || e); }
        const { error } = await sbClient.from('trytrabby_app_state').upsert({ id: 'main', data: payload, updated_at: new Date().toISOString() });
        if (error) {
          const isAuth = error.code === '42501' || /jwt|auth|permission|row-level/i.test(error.message || '');
          markUnsavedChanges(
            isAuth
              ? 'Session expired or blocked — changes are only on this device. Sign in to sync.'
              : ('Cloud sync failed: ' + error.message + ' — click Retry Sync.'),
            isAuth
          );
          showToast('Cloud sync error: ' + error.message);
          return;
        }
        clearUnsavedChanges();
        setSyncStatus('synced', 'Synced');
        snapshotHashes(state);
        if (Array.isArray(state.cabSheets) && state.cabSheets.length) {
          const rows = state.cabSheets.map(c => ({ id: c.id, booking_id: c.bookingId, data: c, expires_at: c.expiresAt || null, pin_code: c.pinCode || null, is_locked: !!c.isLocked, updated_at: new Date().toISOString() }));
          await sbClient.from('trytrabby_cab_forms').upsert(rows);
        }
      } catch (e) {
        markUnsavedChanges(
          navigator.onLine
            ? 'Network error — changes are saved locally. Click Retry Sync.'
            : 'You are offline — changes will sync when back online.',
          false
        );
        setSyncStatus(navigator.onLine ? 'error' : 'offline', navigator.onLine ? 'Unsaved' : 'Offline');
        showToast('Cloud sync failed');
      } finally {
        _cloudSyncInFlight = false;
        if (_cloudSyncPending) {
          _cloudSyncPending = false;
          syncStateToCloud();
        } else if (_cloudPullPending) {
          _cloudPullPending = false;
          setTimeout(() => { pullStateFromCloud(); }, 100);
        }
      }
    }

    async function pullStateFromCloud() {
      if (!sbClient) return false;
      if (!(await hasValidCloudSession())) return false;
      if (_cloudPullInFlight || _cloudSyncInFlight) {
        _cloudPullPending = true;
        return false;
      }
      _cloudPullInFlight = true;
      try {
        const { data, error } = await sbClient.from('trytrabby_app_state').select('data').eq('id', 'main').maybeSingle();
        if (error) {
          showToast('Sync read error: ' + error.message);
          return false;
        }
        let needsPush = false;
        if (data && data.data && Array.isArray(data.data.bookings)) {
          const deletedCabs = Array.from(new Set([...(state.deletedCabIds || []), ...(data.data.deletedCabIds || [])]));
          const delCabSet = new Set(deletedCabs);
          const deletedLedger = Array.from(new Set([...(state.deletedLedgerIds || []), ...(data.data.deletedLedgerIds || [])]));
          const delLedgerSet = new Set(deletedLedger);
          const deletedBookings = Array.from(new Set([...(state.deletedBookingIds || []), ...(data.data.deletedBookingIds || [])]));
          const delBookingSet = new Set(deletedBookings);
          const deletedPetty = Array.from(new Set([...(state.deletedPettyIds || []), ...(data.data.deletedPettyIds || [])]));
          const delPettySet = new Set(deletedPetty);
          const cloudMap = new Map();
          ['bookings', 'cabSheets', 'pettyExpenses', 'ledger'].forEach(col => {
            (data.data[col] || []).forEach(it => { if (it && it.id) cloudMap.set(col + ':' + it.id, Number(it.updatedAt) || 0); });
          });
          ['bookings', 'cabSheets', 'pettyExpenses', 'ledger'].forEach(col => {
            (state[col] || []).forEach(it => {
              if (!it || !it.id) return;
              if (col === 'cabSheets' && delCabSet.has(it.id)) return;
              if (col === 'ledger' && delLedgerSet.has(it.id)) return;
              if (col === 'bookings' && delBookingSet.has(it.id)) return;
              if (col === 'pettyExpenses' && delPettySet.has(it.id)) return;
              const k = col + ':' + it.id;
              if (!cloudMap.has(k) || (Number(it.updatedAt) || 0) > cloudMap.get(k)) needsPush = true;
            });
          });
          state = {
            bookings: mergeById(state.bookings, data.data.bookings, true).filter(b => !delBookingSet.has(b.id)),
            cabSheets: mergeById(state.cabSheets, data.data.cabSheets, true).filter(c => !delCabSet.has(c.id)),
            pettyExpenses: mergeById(state.pettyExpenses, data.data.pettyExpenses, true).filter(p => !delPettySet.has(p.id)),
            ledger: mergeById(state.ledger, data.data.ledger, true).filter(t => !delLedgerSet.has(t.id)),
            deletedCabIds: deletedCabs,
            deletedLedgerIds: deletedLedger,
            deletedBookingIds: deletedBookings,
            deletedPettyIds: deletedPetty,
            deletedCreditIds: Array.from(new Set([...(state.deletedCreditIds || []), ...(data.data.deletedCreditIds || [])])),
            auditLog: mergeAuditLogs(state.auditLog || [], data.data.auditLog || []),
            ...mergeLockedMonthsMeta(state, data.data || {}),
            vendorCredits: mergeById(state.vendorCredits || [], data.data.vendorCredits || [], true).filter(c => !new Set([...(state.deletedCreditIds || []), ...(data.data.deletedCreditIds || [])]).has(c.id))
          };
          setSyncStatus('synced', 'Synced');
          snapshotHashes(state);
          try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { console.warn('SalesOps:', e?.message || e); }
        } else if ((state.bookings || []).length > 0 || (state.cabSheets || []).length > 0 || (state.pettyExpenses || []).length > 0 || (state.ledger || []).length > 0) {
          needsPush = true;
        }
        const { data: cabRows } = await sbClient.from('trytrabby_cab_forms').select('id, data');
        let cabUpdated = false;
        if (Array.isArray(cabRows) && cabRows.length) {
          const delCabSet = new Set(state.deletedCabIds || []);
          cabRows.forEach(r => {
            if (!r.data || delCabSet.has(r.id)) return;
            const idx = state.cabSheets.findIndex(x => x.id === r.id);
            if (idx >= 0) {
              const localTs = Number(state.cabSheets[idx].updatedAt) || 0;
              const cloudTs = Number(r.data.updatedAt) || 0;
              if (cloudTs > localTs) {
                state.cabSheets[idx] = r.data;
                cabUpdated = true;
              }
            } else {
              state.cabSheets.unshift(r.data);
              cabUpdated = true;
            }
          });
        }
        if (cabUpdated) {
          if (typeof syncCabSheetsToVendors === 'function') syncCabSheetsToVendors();
          snapshotHashes(state);
          try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { console.warn('SalesOps:', e?.message || e); }
          needsPush = true;
        }
        renderAll();
        if (needsPush) setTimeout(() => { syncStateToCloud(); }, 150);
        return true;
      } catch (e) {
        return false;
      } finally {
        _cloudPullInFlight = false;
        if (_cloudPullPending) {
          _cloudPullPending = false;
          setTimeout(() => { pullStateFromCloud(); }, 100);
        }
      }
    }

    function saveState() {
      stampDirtyRecords(state);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (e) { console.warn('SalesOps:', e?.message || e); }
      syncStateToCloud();
    }

    function showToast(msg) {
      const box = document.getElementById('toastBox');
      const txt = document.getElementById('toastMsg');
      txt.textContent = msg;
      box.classList.remove('hidden');
      clearTimeout(window._toastTimer);
      window._toastTimer = setTimeout(() => box.classList.add('hidden'), 3200);
    }

    function effectiveAdvanceDueDate(v) {
      if (!v.advanceDueDate) return TODAY;
      if (v.status === 'advance_due' && !v.approvedAt && v.advanceDueDate === addDays(TODAY, 1)) {
        return TODAY;
      }
      return v.advanceDueDate;
    }

    function effectiveBalanceDueDate(v) {
      if (v.type === 'hotel' && v.checkIn && v.balanceDueDate === addDays(v.checkIn, -3)) {
        return addDays(v.checkIn, -1);
      }
      return v.balanceDueDate;
    }

    function getVendorNextDue(v) {
      if (v.status === 'settled') return null;
      const rem = Math.max(0, v.totalCost - v.paidAmount);
      const advDate = effectiveAdvanceDueDate(v);
      if (v.status === 'pending_verification') {
        return {
          date: advDate,
          amount: v.type === 'hotel' ? Math.round(v.totalCost * 0.5) : rem,
          label: 'Awaiting Ops Verification'
        };
      }
      if (v.type === 'ferry') {
        return { date: advDate, amount: rem, label: 'One-Time Ferry Payment (100%)' };
      }
      if (v.type === 'cab') {
        return { date: v.balanceDueDate, amount: rem, label: 'Cab Vendor Bill (3-Day SLA)' };
      }
      if (v.type === 'extra') {
        return { date: v.balanceDueDate || advDate, amount: rem, label: 'Extra Service / Add-On' };
      }
      if (v.status === 'advance_due') {
        const adv = Math.max(0, Math.round(v.totalCost * 0.5) - v.paidAmount);
        return { date: advDate, amount: adv, label: '50% Hotel Advance (24h)' };
      }
      if (v.status === 'balance_due') {
        return { date: effectiveBalanceDueDate(v), amount: rem, label: '50% Balance (T-1 Pre-Check-in)' };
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

    function statusBadgeHTML(status, vtype = 'hotel') {
      const advLabel = vtype === 'ferry'
        ? 'Approved • Payment Due (100%)'
        : vtype === 'extra'
          ? 'Approved • Payment Due'
          : 'Approved • Advance Due';
      const map = {
        pending_verification: '<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">Pending Ops Verification</span>',
        advance_due: `<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">${advLabel}</span>`,
        balance_due: `<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-orange-50 text-orange-800 border border-orange-200">${vtype === 'cab' ? 'Cab Bill • 3-Day SLA' : 'Balance Due Pre-Check-in'}</span>`,
        settled: '<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">Fully Settled</span>'
      };
      return map[status] || status;
    }

    function applyRolePermissions() {
      updateDashboardGreeting();
      const user = currentUser || TEAM_DIRECTORY['Rishab Kumar Nandi'];
      document.getElementById('hdrUserName').textContent = user.name;
      document.getElementById('hdrUserRole').textContent = user.roleLabel;
      document.getElementById('mobUserName').textContent = user.name;
      document.getElementById('mobUserRole').textContent = user.roleLabel;

      document.querySelectorAll('.nav-tab, .nav-tab-mob').forEach(btn => {
        const allowed = user.allowedTabs.includes(btn.dataset.tab);
        btn.classList.toggle('hidden', !allowed);
      });
      const deskCsvBtn = document.getElementById('btnOpenImportCsv');
      if (deskCsvBtn) {
        deskCsvBtn.classList.toggle('hidden', !user.canImportCsv);
        deskCsvBtn.classList.toggle('md:inline-flex', Boolean(user.canImportCsv));
      }
      document.getElementById('btnMobImportCsv')?.classList.toggle('hidden', !user.canImportCsv);

      // Auto-set Sales Logged By if logged in as Anish or Pavan
      const salesSel = document.getElementById('saleLoggedBy');
      if (salesSel && user.role === 'sales') {
        salesSel.value = user.name;
      }

      if (!user.allowedTabs.includes(activeTab)) {
        activeTab = user.allowedTabs[0];
      }
    }

    function getPreferredStartTab(user) {
      const allowed = (user && Array.isArray(user.allowedTabs) && user.allowedTabs.length) ? user.allowedTabs : ['radar'];
      const hashTab = (window.location.hash || '').replace('#', '').trim();
      let savedTab = '';
      try { savedTab = localStorage.getItem('trytrabby_active_tab') || ''; } catch (e) {}
      const pick = [hashTab, savedTab].find(t => t && allowed.includes(t));
      return pick || allowed[0];
    }

    function switchTab(tabName) {
      const user = currentUser || TEAM_DIRECTORY['Rishab Kumar Nandi'];
      if (!user.allowedTabs.includes(tabName)) tabName = user.allowedTabs[0];
      activeTab = tabName;
      try { localStorage.setItem('trytrabby_active_tab', tabName); } catch (e) {}
      try { if (window.location.hash !== '#' + tabName) history.replaceState(null, '', '#' + tabName); } catch (e) {}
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
      let upcomingAmt = 0, upcomingCnt = 0;
      let verifyCnt = 0;

      const items = [];
      state.bookings.forEach(b => {
        if (b.status === 'cancelled') return;
        b.vendors.forEach(v => {
          if (v.status === 'settled') return;
          const due = getVendorNextDue(v);
          const urgency = getUrgencyLevel(v);
          if (v.status === 'pending_verification') {
            verifyCnt++;
          } else if (due && due.date) {
            if (isDateInGlobalFilter(due.date)) { todayAmt += due.amount; todayCnt++; }
            else if (due.date < GLOBAL_RANGE.from) { overdueAmt += due.amount; overdueCnt++; }
            else { upcomingAmt += due.amount; upcomingCnt++; }
          }
          items.push({ kind: 'vendor', booking: b, vendor: v, due, urgency });
        });
      });

      // Include claimed Ops Petty Refunds (2-Day SLA) in Payment Radar
      (state.pettyExpenses || []).forEach(p => {
        if (p.status !== 'claimed') return;
        const amt = Number(p.amount) || 0;
        const dueDate = p.dueBy || addDays(p.date || TODAY, 2);
        const delta = diffDays(TODAY, dueDate);
        if (isDateInGlobalFilter(dueDate)) { todayAmt += amt; todayCnt++; }
        else if (dueDate < GLOBAL_RANGE.from) { overdueAmt += amt; overdueCnt++; }
        else { upcomingAmt += amt; upcomingCnt++; }
        const urgency = delta < 0 ? 0 : delta === 0 ? 1 : 3;
        items.push({
          kind: 'petty',
          petty: p,
          booking: { id: p.bookingId, clientName: p.clientName },
          vendor: { id: p.id, type: 'petty', name: `${p.category} (Ops: ${p.opsName})`, location: 'On-Ground Petty', checkIn: p.date, nightsOrRoute: p.notes || 'Ops Petty Refund', totalCost: amt, status: 'petty_claimed' },
          due: { date: dueDate, amount: amt, label: 'Ops Petty Refund (2D SLA)' },
          urgency
        });
      });

      // Render 5th-to-5th Monthly Cycle Payouts & Sales Exec Cups
      const cycle = getSalesCycleRange(TODAY);
      document.getElementById('cycleRangeLabel').textContent = `${formatDateShort(cycle.start)} – ${formatDateShort(cycle.end)}`;


      const execs = ['Anish', 'Pavan'];
      document.getElementById('salesExecCupsBox').innerHTML = execs.map(name => {
        const cnt = state.bookings.filter(b => !b.isLegacy && b.salesExec !== 'Pre-App' && b.status !== 'cancelled' && (b.salesExec || 'Anish') === name && (b.createdAt || b.startDate) >= cycle.start && (b.createdAt || b.startDate) <= cycle.end).length;
        const cup = getSalesCupBadge(cnt);
        return `
          <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border ${cup.cls} text-xs">
            <span class="text-sm">${cup.icon}</span>
            <div>
              <span class="font-bold">${name}</span>
              <span class="mx-1 opacity-50">•</span>
              <span class="font-semibold">${cnt} sale${cnt === 1 ? '' : 's'}</span>
              <span class="ml-1 text-[11px] font-medium">(${cup.label})</span>
            </div>
          </div>`;
      }).join('');

      document.getElementById('kpiDueTodayTitle').textContent = GLOBAL_RANGE.isRange ? 'Due in Range' : 'Due Today';
      document.getElementById('kpiOverdueAmt').textContent = formatINR(overdueAmt);
      document.getElementById('kpiOverdueSub').textContent = `${overdueCnt} item${overdueCnt === 1 ? '' : 's'} past due`;
      document.getElementById('kpiDueTodayAmt').textContent = formatINR(todayAmt);
      document.getElementById('kpiDueTodaySub').textContent = `${todayCnt} payment${todayCnt === 1 ? '' : 's'} today`;
      document.getElementById('kpiDue48Amt').textContent = formatINR(upcomingAmt);
      document.getElementById('kpiDue48Sub').textContent = `${upcomingCnt} scheduled`;
      document.getElementById('kpiEmailCount').textContent = String(verifyCnt);
      document.getElementById('badgeUrgentCount').textContent = String(overdueCnt + todayCnt);
      document.getElementById('mobBadgeUrgent').textContent = String(overdueCnt + todayCnt);

      const filter = document.getElementById('radarFilterSelect').value;
      const ringMap = {
        overdue: 'ring-rose-500',
        today: 'ring-amber-500',
        upcoming: 'ring-sky-500',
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
        .filter(({ kind, booking, vendor, due }) => {
          const isPayable = kind === 'petty' || vendor.status === 'advance_due' || vendor.status === 'balance_due';
          if (filter === 'overdue' && !(isPayable && due && due.date < GLOBAL_RANGE.from)) return false;
          if (filter === 'today' && !(isPayable && due && isDateInGlobalFilter(due.date))) return false;
          if (filter === 'upcoming' && !(isPayable && due && due.date > GLOBAL_RANGE.to)) return false;
          if (filter === 'verify' && vendor.status !== 'pending_verification') return false;
          if (filter === 'advance' && !(vendor.type === 'hotel' && vendor.status === 'advance_due')) return false;
          if (filter === 'balance' && !(vendor.type === 'hotel' && vendor.status === 'balance_due')) return false;
          if (filter === 'petty' && kind !== 'petty') return false;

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
        container.innerHTML = `<div class="p-8 text-center text-sm text-slate-500">All caught up for this filter! No trackable items pending.</div>`;
        return;
      }

      container.innerHTML = filtered.map(({ kind, petty, booking, vendor, due }) => {
        const delta = due ? diffDays(TODAY, due.date) : 99;
        let urgencyBadge = '';
        if (kind === 'petty' || vendor.status === 'advance_due' || vendor.status === 'balance_due') {
          if (delta < 0) urgencyBadge = `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-100 text-rose-700">OVERDUE ${Math.abs(delta)}D</span>`;
          else if (delta === 0) urgencyBadge = `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-100 text-amber-800">DUE TODAY</span>`;
          else urgencyBadge = `<span class="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-600">Due ${formatDateShort(due.date)}</span>`;
        }

        let actionBtn = '';
        let badgeHtml = '';
        const permUser = currentUser || TEAM_DIRECTORY['Anish'];
        if (kind === 'petty') {
          badgeHtml = '<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">Ops Petty Refund</span>';
          actionBtn = permUser.canClearPetty
            ? `<button data-action="petty-clear" data-petty-id="${petty.id}" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap transition">Clear Refund</button>`
            : '<span class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold whitespace-nowrap">Pending Admin</span>';
        } else {
          badgeHtml = statusBadgeHTML(vendor.status, vendor.type);
          if (vendor.status === 'pending_verification') {
            actionBtn = permUser.canVerify
              ? `<button data-action="confirm-quote" data-booking="${booking.id}" data-vendor="${vendor.id}" class="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold whitespace-nowrap transition">Verify &amp; Approve</button>`
              : '<span class="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold whitespace-nowrap">Awaiting Ops</span>';
          } else if (vendor.status === 'advance_due') {
            actionBtn = permUser.canPay
              ? `<button data-action="pay-vendor" data-stage="advance" data-booking="${booking.id}" data-vendor="${vendor.id}" class="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold whitespace-nowrap transition">Pay ${vendor.type === 'hotel' ? 'Advance' : 'Full'}</button>`
              : '<span class="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 text-xs font-semibold whitespace-nowrap">Pending Payout</span>';
          } else if (vendor.status === 'balance_due') {
            actionBtn = permUser.canPay
              ? `<button data-action="pay-vendor" data-stage="balance" data-booking="${booking.id}" data-vendor="${vendor.id}" class="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold whitespace-nowrap transition">${vendor.type === 'cab' ? 'Clear Cab Bill' : 'Pay Balance Now'}</button>`
              : '<span class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold whitespace-nowrap">Pending Payout</span>';
          }
        }

        return `
          <div class="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition">
            <div class="space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                ${urgencyBadge}
                <span class="text-xs font-bold text-slate-500">${booking.id}</span>
                <span class="text-sm font-bold text-slate-900">${vendor.name}</span>
                ${badgeHtml}
              </div>
              <p class="text-xs text-slate-600">
                Guest: <span class="font-semibold text-slate-800">${booking.clientName}</span> • Date: <span class="font-medium">${formatDateShort(vendor.checkIn)}</span> • ${vendor.nightsOrRoute}
              </p>
            </div>
            <div class="flex items-center justify-between sm:justify-end gap-4 shrink-0">
              <div class="text-left sm:text-right">
                <p class="text-[11px] text-slate-500">${due ? due.label : 'Awaiting Quote'}</p>
                <p class="text-sm font-bold text-slate-900 tabular-nums">${due ? formatINR(due.amount) : formatINR(vendor.totalCost)}</p>
                ${(Number(vendor.chargedAmount) || 0) > 0 ? `<p class="text-[10px] font-semibold text-brand-700">Charged: ${formatINR(vendor.chargedAmount)}</p>` : ''}
              </div>
              ${actionBtn}
            </div>
          </div>
        `;
      }).join('');
    }

    function computeCancellationTotals(b, overrideCancel = null) {
      const c = overrideCancel || b.cancellation || {};
      const clientPaid = Number(b.clientPaid) || 0;
      const clientEligible = c.clientEligible ? c.clientEligible === 'eligible' : (Number(c.clientRefunded) || 0) > 0;
      const clientRefunded = clientEligible ? (Number(c.clientRefunded) || 0) : 0;
      const paidToVendors = (b.vendors || []).reduce((s, v) => s + (Number(v.paidAmount) || 0), 0);
      const recs = Array.isArray(c.vendorRecoveries) ? c.vendorRecoveries : [];
      let bankRefunds = 0, creditNotes = 0, walletRefunds = 0, forfeited = 0, pendingCount = 0;
      recs.forEach(r => {
        const amt = Number(r.recoveredAmount) || 0;
        if (r.recoveryType === 'cash_refund') bankRefunds += amt;
        else if (r.recoveryType === 'credit_note') creditNotes += amt;
        else if (r.recoveryType === 'wallet_refund') walletRefunds += amt;
        else if (r.recoveryType === 'forfeited') forfeited += amt;
        else if (r.recoveryType === 'pending' && (Number(r.paidToVendor) || 0) > 0) pendingCount++;
      });
      const cashLeftWithUs = clientPaid - clientRefunded - paidToVendors + bankRefunds;
      const totalValueWithUs = cashLeftWithUs + creditNotes + walletRefunds;
      return { clientPaid, clientEligible, clientRefunded, paidToVendors, bankRefunds, creditNotes, walletRefunds, forfeited, pendingCount, cashLeftWithUs, totalValueWithUs };
    }

    const expandedPipelineIds = new Set();

    function splitClientSalutation(raw) {
      const s = String(raw || '').trim();
      const m = s.match(/^(Mr|Mrs|Ms|Dr)\.?\s+(.*)$/i);
      if (!m) return { salutation: '', name: s };
      const key = m[1].toLowerCase();
      const salMap = { mr: 'Mr.', mrs: 'Mrs.', ms: 'Ms.', dr: 'Dr.' };
      return { salutation: salMap[key] || '', name: m[2].trim() };
    }

    function getEffectiveTripId(startDate, clientName, isLegacy) {
      const base = generateTripId(startDate, clientName);
      if (isLegacy && base.startsWith('TT-') && !base.startsWith('TT-PRE-')) {
        return 'TT-PRE-' + base.slice(3);
      }
      return base;
    }

    function getVendorDateLabel(type) {
      if (type === 'hotel') return 'Check-in';
      if (type === 'ferry') return 'Travel Date';
      if (type === 'cab') return 'Duty Date';
      return 'Service Date';
    }

    function cleanVendorSpec(raw) {
      let s = String(raw || '').trim();
      const tailPaxRe = /(?:\s*•\s*\d+A(?:\+\d+C(?:\([^)]*\))?)*){2,}$/i;
      const m = s.match(tailPaxRe);
      if (m) {
        const parts = m[0].split('•').map(x => x.trim()).filter(Boolean);
        s = s.slice(0, -m[0].length).trim() + ' • ' + parts[0];
      }
      return s;
    }

    function stripTrailingPax(raw) {
      return String(raw || '').replace(/(?:\s*•\s*\d+A(?:\+\d+C(?:\([^)]*\))?)*)+$/i, '').trim();
    }

    function cleanPackageTitleBase(raw) {
      let s = String(raw || '').trim();
      const prefixRe = /^(?:\d+A(?:\+\d+C(?:\([^)]*\))?)*\s*•\s*)?(?:\d+N\/\d+D\s*•\s*)+/i;
      while (prefixRe.test(s)) s = s.replace(prefixRe, '').trim();
      return s;
    }

    function formatCleanPackageTitle(raw) {
      const s = String(raw || '').trim();
      if (!s) return '';
      const m = s.match(/^((?:\d+A(?:\+\d+C(?:\([^)]*\))?)*\s*•\s*)?\d+N\/\d+D)\s*•\s*(.*)$/i);
      if (!m) return s;
      const base = cleanPackageTitleBase(m[2]);
      return base ? `${m[1]} • ${base}` : m[1];
    }

    function formatClientNameWithSalutation(salutation, name) {
      const cleaned = splitClientSalutation(name).name;
      const sal = String(salutation || '').trim();
      return sal ? `${sal} ${cleaned}` : cleaned;
    }

    function computeBookingFinancials(b) {
      const poolsMap = new Map();
      (Array.isArray(b.addonPools) ? b.addonPools : []).forEach(p => {
        if (!p || !p.id) return;
        poolsMap.set(p.id, {
          id: p.id,
          name: p.name || 'Add-On Pool',
          taxType: p.taxType === 'gst' ? 'gst' : 'non_gst',
          mode: p.mode || 'Cash',
          collected: 0,
          debited: 0,
          balance: 0,
          vendors: []
        });
      });

      const bookingTxns = (state.ledger || []).filter(t => t.bookingId === b.id);
      bookingTxns.filter(t => t.type === 'inflow' && (t.billingScope === 'addon' || t.fundingSource === 'addon_pool') && t.addonPoolId).forEach(t => {
        if (!poolsMap.has(t.addonPoolId)) {
          poolsMap.set(t.addonPoolId, {
            id: t.addonPoolId,
            name: t.addonPoolName || 'Add-On Pool',
            taxType: t.taxType === 'gst' ? 'gst' : 'non_gst',
            mode: t.mode || 'Cash',
            collected: 0,
            debited: 0,
            balance: 0,
            vendors: []
          });
        }
        const pool = poolsMap.get(t.addonPoolId);
        pool.collected += Number(t.amount) || 0;
        if (t.taxType) pool.taxType = t.taxType;
        if (t.mode) pool.mode = t.mode;
      });

      const vendorById = new Map();
      const vendorByName = new Map();
      (b.vendors || []).forEach(v => {
        if (!v) return;
        if (v.id) vendorById.set(v.id, v);
        if (v.name) {
          const nk = String(v.name).trim().toLowerCase();
          if (nk && !vendorByName.has(nk)) vendorByName.set(nk, v);
        }
      });
      const ledgerDebitedByVendorId = new Map();
      bookingTxns.filter(t => t.type === 'outflow').forEach(t => {
        let poolId = (t.fundingSource === 'addon_pool' && t.addonPoolId) ? t.addonPoolId : '';
        let matchedVendor = (t.vendorId && vendorById.has(t.vendorId)) ? vendorById.get(t.vendorId) : null;
        if (!matchedVendor && t.party) {
          const pk = String(t.party).trim().toLowerCase();
          if (vendorByName.has(pk)) matchedVendor = vendorByName.get(pk);
        }
        if (!poolId && matchedVendor && matchedVendor.billingScope === 'addon' && matchedVendor.addonPoolId) {
          poolId = matchedVendor.addonPoolId;
        }
        if (poolId && poolsMap.has(poolId)) {
          const amt = Number(t.amount) || 0;
          poolsMap.get(poolId).debited += amt;
          if (matchedVendor && matchedVendor.id) {
            ledgerDebitedByVendorId.set(matchedVendor.id, (ledgerDebitedByVendorId.get(matchedVendor.id) || 0) + amt);
          }
        }
      });
      // Catch Ops-paid / pre-ledger settled add-on vendors (e.g., paid by driver/ops) without double-counting ledger outflows
      (b.vendors || []).forEach(v => {
        if (!v || v.billingScope !== 'addon' || !v.addonPoolId || !poolsMap.has(v.addonPoolId)) return;
        const vPaid = Number(v.paidAmount) || 0;
        if (vPaid <= 0) return;
        const alreadyLedger = ledgerDebitedByVendorId.get(v.id) || 0;
        if (vPaid > alreadyLedger) {
          poolsMap.get(v.addonPoolId).debited += (vPaid - alreadyLedger);
        }
      });

      (b.vendors || []).forEach(v => {
        if (v.billingScope === 'addon' && v.addonPoolId && poolsMap.has(v.addonPoolId)) {
          poolsMap.get(v.addonPoolId).vendors.push(v);
        }
      });

      const addonPools = Array.from(poolsMap.values()).map(p => ({
        ...p,
        balance: p.collected - p.debited
      }));
      const addonTotalCollected = addonPools.reduce((s, p) => s + p.collected, 0);
      const addonTotalDebited = addonPools.reduce((s, p) => s + p.debited, 0);
      const corePackagePrice = Number(b.sellingPrice) || 0;
      const corePackagePaid = Number(b.clientPaid) || 0;
      const corePackageDue = Math.max(0, corePackagePrice - corePackagePaid);
      return {
        corePackagePrice,
        corePackagePaid,
        corePackageDue,
        addonPools,
        addonTotalCollected,
        addonTotalDebited,
        addonTotalBalance: addonTotalCollected - addonTotalDebited,
        grandTotalCollected: corePackagePaid + addonTotalCollected
      };
    }

    function renderPipeline() {
      const q = document.getElementById('pipelineSearch').value.trim().toLowerCase();
      const statusFilter = document.getElementById('pipelineStatusFilter').value;
      const typeFilter = document.getElementById('pipelineTypeFilter').value;
      const islandFilter = document.getElementById('pipelineIslandFilter').value;
      const clientFilter = document.getElementById('pipelineClientFilter').value;
      const windowFilter = document.getElementById('pipelineWindowFilter').value;
      const cRecoveryFilter = document.getElementById('cancelRecoveryFilter')?.value || 'all';
      const cClientEligFilter = document.getElementById('cancelClientEligFilter')?.value || 'all';
      const cServiceFilter = document.getElementById('cancelServiceFilter')?.value || 'all';
      const cIslandFilter = document.getElementById('cancelIslandFilter')?.value || 'all';

      document.getElementById('activeFiltersWrap')?.classList.toggle('hidden', pipelineMode !== 'active');
      document.getElementById('cancelledFiltersWrap')?.classList.toggle('hidden', pipelineMode !== 'cancelled');
      const pipeSearchEl = document.getElementById('pipelineSearch');
      if (pipeSearchEl) {
        pipeSearchEl.placeholder = pipelineMode === 'cancelled'
          ? 'Search cancelled client, ID, credit note #...'
          : 'Search client, ID, hotel, ferry...';
      }

      const activeBookings = state.bookings.filter(b => b.status !== 'cancelled' && b.status !== 'completed');
      const completedBookings = state.bookings.filter(b => b.status === 'completed');
      const cancelledBookings = state.bookings.filter(b => b.status === 'cancelled');
      const activeCountEl = document.getElementById('pipeActiveCount');
      const compCountEl = document.getElementById('pipeCompletedCount');
      const cancelCountEl = document.getElementById('pipeCancelledCount');
      if (activeCountEl) activeCountEl.textContent = String(activeBookings.length);
      if (compCountEl) compCountEl.textContent = String(completedBookings.length);
      if (cancelCountEl) cancelCountEl.textContent = String(cancelledBookings.length);

      const btnAct = document.getElementById('btnPipeTabActive');
      const btnComp = document.getElementById('btnPipeTabCompleted');
      const btnCan = document.getElementById('btnPipeTabCancelled');
      if (btnAct && btnCan) {
        btnAct.className = pipelineMode === 'active'
          ? 'px-3.5 py-1.5 rounded-lg text-xs font-bold bg-white text-slate-900 shadow-xs transition'
          : 'px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition';
        if (btnComp) {
          btnComp.className = pipelineMode === 'completed'
            ? 'px-3.5 py-1.5 rounded-lg text-xs font-bold bg-white text-emerald-700 shadow-xs transition'
            : 'px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition';
        }
        btnCan.className = pipelineMode === 'cancelled'
          ? 'px-3.5 py-1.5 rounded-lg text-xs font-bold bg-white text-rose-700 shadow-xs transition'
          : 'px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition';
      }
      if (pipelineMode === 'completed') {
        document.getElementById('activeFiltersWrap')?.classList.add('hidden');
        document.getElementById('cancelledFiltersWrap')?.classList.add('hidden');
        document.getElementById('pipelineCancelSummaryBar')?.classList.add('hidden');
        const compContainer = document.getElementById('pipelineContainer');
        if (compContainer) {
          const compList = completedBookings;
          compContainer.innerHTML = compList.length ? compList.map(b => {
            const phone = String(b.clientPhone || '').replace(/\D/g, '');
            const reviewMsg = encodeURIComponent(`Hi ${b.clientName}! Thank you for travelling to the Andaman Islands with TryTrabby (${b.id}). We hope you had an unforgettable trip! Could you take 30 seconds to share a quick Google review for our team?`);
            return `
              <div class="bg-white rounded-2xl border border-emerald-200 shadow-sm p-4 space-y-2.5 text-xs">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">Completed</span>
                    <span class="ml-1.5 font-bold text-slate-900">${escapeHtml(b.id)} — ${escapeHtml(b.clientName)}</span>
                    <span class="ml-1.5 text-[11px] text-slate-500">${formatDateShort(b.startDate)}</span>
                  </div>
                  <div class="flex flex-wrap items-center gap-1.5">
                    ${phone ? `<a href="https://wa.me/${phone.length === 10 ? '91' + phone : phone}?text=${reviewMsg}" target="_blank" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold">WhatsApp Review</a>` : ''}
                    <button type="button" data-v2-reopen-trip="${escapeAttr(b.id)}" class="px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 font-semibold text-slate-700">Reopen Trip</button>
                  </div>
                </div>
                <div class="flex flex-wrap items-center gap-2 pt-1.5 border-t border-slate-100">
                  <label class="font-semibold text-slate-600">NPS (1–5):</label>
                  <select data-v2-nps="${escapeAttr(b.id)}" class="px-2 py-1 border border-slate-300 rounded-lg bg-white">
                    <option value="">—</option>${[5,4,3,2,1].map(n => `<option value="${n}" ${String(b.feedbackNps||'')===String(n)?'selected':''}>${n} ★</option>`).join('')}
                  </select>
                  <label class="font-semibold text-slate-600 ml-2">Vendor Issue:</label>
                  <select data-v2-issue="${escapeAttr(b.id)}" class="px-2 py-1 border border-slate-300 rounded-lg bg-white">
                    ${['None','Hotel','Ferry','Cab','Activity','Other'].map(tag => `<option value="${tag}" ${(b.feedbackIssue||'None')===tag?'selected':''}>${tag}</option>`).join('')}
                  </select>
                </div>
              </div>`;
          }).join('') : '<div class="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">No completed trips archived yet. Expand any active booking and click <b>Mark Completed</b>.</div>';
        }
        return;
      }

      const cancelBar = document.getElementById('pipelineCancelSummaryBar');
      if (cancelBar) {
        cancelBar.classList.toggle('hidden', pipelineMode !== 'cancelled');
        if (pipelineMode === 'cancelled') {
          let sumCash = 0, sumCredits = 0, sumWallets = 0, sumPending = 0;
          cancelledBookings.forEach(cb => {
            const t = computeCancellationTotals(cb);
            sumCash += t.cashLeftWithUs;
            sumCredits += t.creditNotes;
            sumWallets += t.walletRefunds;
            sumPending += t.pendingCount;
          });
          document.getElementById('cancelSummaryCount').textContent = String(cancelledBookings.length);
          document.getElementById('cancelSummaryCashLeft').textContent = formatINR(sumCash);
          document.getElementById('cancelSummaryCredits').textContent = formatINR(sumCredits);
          document.getElementById('cancelSummaryWallets').textContent = formatINR(sumWallets);
          const pendEl = document.getElementById('cancelSummaryPending');
          if (pendEl) pendEl.textContent = String(sumPending);
        }
      }

      const container = document.getElementById('pipelineContainer');
      const cards = state.bookings.map(b => {
        const isCancelled = b.status === 'cancelled';
        if (pipelineMode === 'active' && isCancelled) return { booking: b, vendors: [], showEmptyLegacy: false };
        if (pipelineMode === 'cancelled' && !isCancelled) return { booking: b, vendors: [], showEmptyLegacy: false };
        if (GLOBAL_RANGE.isRange) {
          if (b.startDate < GLOBAL_RANGE.from || b.startDate > GLOBAL_RANGE.to) return { booking: b, vendors: [], showEmptyLegacy: false };
        }
        if (isCancelled) {
          const cElig = b.cancellation?.clientEligible || 'ineligible';
          if (cClientEligFilter !== 'all' && cElig !== cClientEligFilter) return { booking: b, vendors: [], showEmptyLegacy: false };
        } else {
          const clientDue = Math.max(0, b.sellingPrice - b.clientPaid);
          if (clientFilter === 'due' && clientDue <= 0) return { booking: b, vendors: [], showEmptyLegacy: false };
          if (clientFilter === 'paid' && clientDue > 0) return { booking: b, vendors: [], showEmptyLegacy: false };
          const arrDays = diffDays(TODAY, b.startDate);
          if (windowFilter === '7d' && (arrDays < 0 || arrDays > 7)) return { booking: b, vendors: [], showEmptyLegacy: false };
          if (windowFilter === '15d' && (arrDays < 0 || arrDays > 15)) return { booking: b, vendors: [], showEmptyLegacy: false };
          if (windowFilter === 'custom') {
            const dFrom = document.getElementById('pipelineDateFrom').value;
            const dTo = document.getElementById('pipelineDateTo').value;
            if (dFrom && dTo) {
              if (b.startDate < dFrom || b.startDate > dTo) return { booking: b, vendors: [], showEmptyLegacy: false };
            } else if (dFrom) {
              if (b.startDate !== dFrom) return { booking: b, vendors: [], showEmptyLegacy: false };
            } else if (dTo) {
              if (b.startDate > dTo) return { booking: b, vendors: [], showEmptyLegacy: false };
            }
          }
        }

        const matchingVendors = b.vendors.filter(v => {
          if (isCancelled) {
            if (!((v.type === 'hotel' || v.type === 'ferry') && (Number(v.paidAmount) || 0) > 0)) return false;
            const rec = (b.cancellation?.vendorRecoveries || []).find(r => r.vendorId === v.id);
            const recType = rec?.recoveryType || 'pending';
            const matchRec = cRecoveryFilter === 'all' || recType === cRecoveryFilter;
            const matchType = cServiceFilter === 'all' || v.type === cServiceFilter;
            const matchIsland = cIslandFilter === 'all' || (v.location || '').toLowerCase().includes(cIslandFilter);
            const hay = `${b.id} ${b.clientName} ${b.packageTitle} ${v.name} ${v.location} ${rec?.creditNoteRef || ''}`.toLowerCase();
            const matchQ = !q || hay.includes(q);
            return matchRec && matchType && matchIsland && matchQ;
          }
          const matchStatus = statusFilter === 'all' || v.status === statusFilter;
          const matchType = typeFilter === 'all' || v.type === typeFilter;
          const matchIsland = islandFilter === 'all' || (v.location || '').toLowerCase().includes(islandFilter);
          const hay = `${b.id} ${b.clientName} ${b.packageTitle} ${v.name} ${v.location}`.toLowerCase();
          const matchQ = !q || hay.includes(q);
          return matchStatus && matchType && matchIsland && matchQ;
        });
        const hayBooking = `${b.id} ${b.clientName} ${b.packageTitle || ''} ${b.salesExec || ''}`.toLowerCase();
        const showEmptyLegacy = isCancelled
          ? (matchingVendors.length === 0 && cRecoveryFilter === 'all' && cServiceFilter === 'all' && cIslandFilter === 'all' && (!q || hayBooking.includes(q)))
          : (Boolean(b.isLegacy) && matchingVendors.length === 0 && b.vendors.length === 0 && statusFilter === 'all' && typeFilter === 'all' && islandFilter === 'all' && (!q || hayBooking.includes(q)));
        return { booking: b, vendors: matchingVendors, showEmptyLegacy };
      }).filter(x => x.vendors.length > 0 || x.showEmptyLegacy);

      if (!cards.length) {
        container.innerHTML = `<div class="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">No bookings match your current search or filters.</div>`;
        return;
      }

      container.innerHTML = cards.map(({ booking, vendors }) => {
        const linkedCabIds = new Set(booking.vendors.filter(v => v.cabSheetId).map(v => v.cabSheetId));
        const unlinkedCabs = (state.cabSheets || []).filter(c => c.bookingId === booking.id && !linkedCabIds.has(c.id));
        const unlinkedCabCost = unlinkedCabs.reduce((s, c) => s + (Number(c.totalCost) || 0), 0);
        const unlinkedCabPaid = unlinkedCabs.filter(c => c.status === 'cleared').reduce((s, c) => s + (Number(c.totalCost) || 0), 0);
        const bookingPetties = (state.pettyExpenses || []).filter(p => p.bookingId === booking.id);
        const unlinkedPetties = bookingPetties.filter(p => !p.linkedVendorId);
        const pettyCost = unlinkedPetties.reduce((s, p) => s + (Number(p.amount) || 0), 0);
        const pettyPaid = unlinkedPetties.filter(p => p.status === 'refunded').reduce((s, p) => s + (Number(p.amount) || 0), 0);
        const totalVendorCost = booking.vendors.reduce((s, v) => s + (Number(v.totalCost) || 0), 0) + unlinkedCabCost + pettyCost;
        const totalVendorPaid = booking.vendors.reduce((s, v) => s + (Number(v.paidAmount) || 0), 0) + unlinkedCabPaid + pettyPaid;
        const clientDue = Math.max(0, booking.sellingPrice - booking.clientPaid);
        const isCancelled = booking.status === 'cancelled';
        const cTotals = isCancelled ? computeCancellationTotals(booking) : null;

        const _bf = computeBookingFinancials(booking);
        const _isExpanded = expandedPipelineIds.has(booking.id);
        const _addonSummaryPill = _bf.addonPools.length
          ? `<span class="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold">Add-Ons: ${formatINR(_bf.addonTotalCollected)}</span>`
          : '';
        const _poolBoxesHtml = _bf.addonPools.length ? `
          <div class="px-4 py-2.5 bg-amber-50/50 border-b border-amber-100 space-y-1.5">
            <div class="text-[10px] font-bold uppercase tracking-wider text-amber-900">On-Trip Add-On Pools (Separate from Core GST Package)</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              ${_bf.addonPools.map(p => `
                <div class="rounded-lg bg-white border border-amber-200 px-3 py-2 text-[11px] flex flex-col gap-0.5">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-bold text-slate-900">${escapeHtml(p.name)}</span>
                    <span class="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${p.taxType === 'gst' ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-600'}">${p.taxType === 'gst' ? 'GST' : 'Non-GST'}</span>
                  </div>
                  <div class="text-slate-600 tabular-nums">Collected: <b class="text-emerald-700">${formatINR(p.collected)}</b> • Debited: <b class="text-rose-700">${formatINR(p.debited)}</b></div>
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-bold tabular-nums ${p.balance >= 0 ? 'text-emerald-800' : 'text-rose-700'}">Pool Left: ${formatINR(p.balance)} (${escapeHtml(p.mode)})</span>
                    ${currentUser?.canEditOps ? `<button type="button" data-action="create-pool" data-booking="${escapeAttr(booking.id)}" data-pool="${escapeAttr(p.id)}" class="px-1.5 py-0.5 rounded bg-amber-100 hover:bg-amber-200 text-amber-900 text-[9px] font-bold">+ Top Up</button>` : ''}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>` : '';

        return `
          <div class="bg-white rounded-2xl border ${isCancelled ? 'border-rose-300' : 'border-slate-200/90'} shadow-sm overflow-hidden">
            <div data-pipe-toggle="${escapeAttr(booking.id)}" class="cursor-pointer select-none px-4 py-3 bg-white hover:bg-slate-50/80 transition flex flex-wrap items-center justify-between gap-2 border-b ${_isExpanded ? 'border-slate-200' : 'border-transparent'}">
              <div class="flex flex-wrap items-center gap-2 min-w-0">
                <span class="px-2 py-0.5 rounded-md bg-brand-900 text-white text-[10px] font-bold">${escapeHtml(booking.id)}</span>
                <span class="text-xs sm:text-sm font-bold text-slate-900 truncate">${escapeHtml(booking.clientName || '')}</span>
                <span class="text-[11px] text-slate-500">${formatDateShort(booking.startDate)}</span>
                ${isCancelled ? '<span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">Cancelled</span>' : ''}
              </div>
              <div class="flex flex-wrap items-center gap-2 text-[11px]">
                <span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold tabular-nums">Pkg: ${formatINR(_bf.corePackagePrice)}</span>
                <span class="px-2 py-0.5 rounded-full ${_bf.corePackageDue > 0 ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'} font-bold tabular-nums">${_bf.corePackageDue > 0 ? 'Due ' + formatINR(_bf.corePackageDue) : 'Paid'}</span>
                ${_addonSummaryPill}
                <span class="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md border border-slate-200 bg-slate-50 text-slate-600 font-bold text-[10px]">${_isExpanded ? 'Hide ▲' : 'Expand ▼'}</span>
              </div>
            </div>
            <div class="pipe-card-body ${_isExpanded ? '' : 'hidden'}">
            ${_poolBoxesHtml}
            <div class="p-4 sm:px-5 ${isCancelled ? 'bg-rose-50/50' : 'bg-slate-50/70'} border-b border-slate-200/80 space-y-3">
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="px-2 py-0.5 rounded-md bg-brand-900 text-white text-[11px] font-bold">${booking.id}</span>
                    ${isCancelled ? `<span class="px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-bold uppercase">Cancelled • ${formatDateShort(booking.cancellation?.cancelledAt || TODAY)}</span>` : ''}
                    ${(booking.isLegacy || booking.salesExec === 'Pre-App') ? '<span class="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-semibold">Pre-App / Legacy</span>' : ''}
                    <h3 class="text-sm sm:text-base font-bold text-slate-900">${booking.clientName}</h3>
                    <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-semibold">Sales: ${booking.salesExec || 'Anish'}</span>
                  </div>
                  <p class="text-xs text-slate-600 mt-1">${escapeHtml(formatCleanPackageTitle(booking.packageTitle))}</p>
                  <p class="text-[11px] text-slate-500 mt-0.5">Arrival: <span class="font-semibold text-slate-700">${formatDateShort(booking.startDate)}</span> • ${booking.clientPhone}</p>
                </div>
                ${isCancelled ? `
                  <span class="px-2.5 py-1 rounded-full text-xs font-bold shrink-0 ${cTotals.cashLeftWithUs >= 0 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-100 text-rose-800 border border-rose-200'}">
                    Left With Us ${formatINR(cTotals.cashLeftWithUs)}
                  </span>
                ` : `
                  <span class="px-2.5 py-1 rounded-full text-xs font-bold shrink-0 ${booking.sellingPrice - totalVendorCost >= 0 ? 'bg-cyan-50 text-brand-700 border border-cyan-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}">
                    Margin ${formatINR(booking.sellingPrice - totalVendorCost)}
                  </span>
                `}
              </div>

              ${(() => {
                const _coreVendors = (booking.vendors || []).filter(v => !(v.billingScope === 'addon' && v.addonPoolId));
                const _coreVendorCost = _coreVendors.reduce((s, v) => s + (Number(v.totalCost) || 0), 0) + unlinkedCabCost + pettyCost;
                const _coreVendorPaid = _coreVendors.reduce((s, v) => s + (Number(v.paidAmount) || 0), 0) + unlinkedCabPaid + pettyPaid;
                const _coreVendorDue = Math.max(0, _coreVendorCost - _coreVendorPaid);
                const _addonVendorCost = (booking.vendors || []).filter(v => v.billingScope === 'addon' && v.addonPoolId).reduce((s, v) => s + (Number(v.totalCost) || 0), 0);
                const _addonVendorPaid = (booking.vendors || []).filter(v => v.billingScope === 'addon' && v.addonPoolId).reduce((s, v) => s + (Number(v.paidAmount) || 0), 0);
                const _addonGstCollected = _bf.addonPools.filter(p => p.taxType === 'gst').reduce((s, p) => s + p.collected, 0);
                const _addonNonGstCollected = _bf.addonPools.filter(p => p.taxType !== 'gst').reduce((s, p) => s + p.collected, 0);
                const _totalGstCollected = _bf.corePackagePaid + _addonGstCollected;
                const _totalVendorDueAll = Math.max(0, totalVendorCost - totalVendorPaid);
                return `
                <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                  <div class="bg-white rounded-xl p-3 border border-slate-200/80 space-y-2">
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Client Paid Breakdown</span>
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${_bf.corePackageDue > 0 ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}">${_bf.corePackageDue > 0 ? 'Core Due: ' + formatINR(_bf.corePackageDue) : 'Core Fully Paid'}</span>
                    </div>
                    <div class="flex items-baseline justify-between gap-2 pb-1.5 border-b border-slate-100">
                      <span class="text-[11px] font-semibold text-slate-700">Core Package (GST)</span>
                      <span class="tabular-nums"><b class="text-emerald-700">${formatINR(_bf.corePackagePaid)}</b> <span class="text-slate-400">/ ${formatINR(_bf.corePackagePrice)}</span></span>
                    </div>
                    ${(booking.installments || []).length ? `<div class="flex flex-wrap gap-1">${booking.installments.map(inst => `<span class="px-1.5 py-0.5 rounded text-[10px] font-semibold ${inst.status === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}">${escapeHtml(inst.label)}: ${formatINR(inst.amount)} (${formatDateShort(inst.dueDate)})</span>`).join('')}</div>` : ''}
                    <div class="space-y-1 pt-0.5">
                      <div class="flex items-center justify-between gap-2 text-[11px]">
                        <span class="font-semibold text-amber-900">On-Trip Add-Ons Collected</span>
                        <span class="font-bold text-amber-800 tabular-nums">${formatINR(_bf.addonTotalCollected)}</span>
                      </div>
                      ${_bf.addonPools.length ? _bf.addonPools.map(p => `
                        <div class="flex items-center justify-between gap-2 text-[10px] bg-amber-50/70 border border-amber-200/70 rounded-lg px-2 py-1">
                          <span class="min-w-0 truncate flex items-center gap-1.5">
                            <b class="text-slate-800 truncate">${escapeHtml(p.name)}</b>
                            <span class="px-1 py-0.5 rounded text-[9px] font-bold uppercase shrink-0 ${p.taxType === 'gst' ? 'bg-indigo-50 text-indigo-700' : 'bg-white text-slate-600 border border-slate-200'}">${p.taxType === 'gst' ? 'GST' : 'Non-GST'}</span>
                            <span class="text-slate-500 shrink-0">${escapeHtml(p.mode)}</span>
                          </span>
                          <span class="font-bold text-emerald-700 tabular-nums shrink-0">${formatINR(p.collected)}</span>
                        </div>
                      `).join('') : '<div class="text-[10px] text-slate-400">No on-trip add-ons collected yet.</div>'}
                    </div>
                    <div class="pt-1.5 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-1.5">
                      <span class="text-[11px] font-bold text-slate-900 tabular-nums">Grand Total: ${formatINR(_bf.grandTotalCollected)}</span>
                      <span class="text-[10px] text-slate-500 tabular-nums">GST: <b class="text-slate-700">${formatINR(_totalGstCollected)}</b>${_addonNonGstCollected > 0 ? ` • Non-GST: <b class="text-amber-800">${formatINR(_addonNonGstCollected)}</b>` : ''}</span>
                    </div>
                  </div>
                  <div class="bg-white rounded-xl p-3 border border-slate-200/80 space-y-2">
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Vendor Settled Breakdown</span>
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${_totalVendorDueAll > 0 ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}">${_totalVendorDueAll > 0 ? 'Due: ' + formatINR(_totalVendorDueAll) : 'All Settled'}</span>
                    </div>
                    <div class="flex items-baseline justify-between gap-2 pb-1.5 border-b border-slate-100">
                      <span class="text-[11px] font-semibold text-slate-700">Core Package Vendors</span>
                      <span class="tabular-nums"><b class="text-slate-900">${formatINR(_coreVendorPaid)}</b> <span class="text-slate-400">/ ${formatINR(_coreVendorCost)}</span>${_coreVendorDue > 0 ? ` <span class="text-[10px] font-semibold text-rose-600">(Due ${formatINR(_coreVendorDue)})</span>` : ''}</span>
                    </div>
                    <div class="space-y-1 pt-0.5">
                      <div class="flex items-center justify-between gap-2 text-[11px]">
                        <span class="font-semibold text-amber-900">Add-On Pool Debits</span>
                        <span class="tabular-nums"><b class="text-rose-700">${formatINR(_bf.addonTotalDebited)}</b>${_addonVendorCost > 0 ? ` <span class="text-slate-400">/ ${formatINR(_addonVendorCost)} billed</span>` : ''}</span>
                      </div>
                      ${_bf.addonPools.length ? _bf.addonPools.map(p => {
                        const _pvCost = (booking.vendors || []).filter(v => v.billingScope === 'addon' && v.addonPoolId === p.id).reduce((s, v) => s + (Number(v.totalCost) || 0), 0);
                        return `
                        <div class="flex items-center justify-between gap-2 text-[10px] bg-slate-50 border border-slate-200/80 rounded-lg px-2 py-1">
                          <span class="min-w-0 truncate"><b class="text-slate-800">${escapeHtml(p.name)}</b> <span class="text-slate-500">(${_pvCost > 0 ? 'Billed ' + formatINR(_pvCost) + ' • ' : ''}Debited ${formatINR(p.debited)})</span></span>
                          <span class="font-bold tabular-nums shrink-0 ${p.balance >= 0 ? 'text-emerald-700' : 'text-rose-700'}">Left ${formatINR(p.balance)}</span>
                        </div>`;
                      }).join('') : '<div class="text-[10px] text-slate-400">No add-on pool debits yet.</div>'}
                    </div>
                    <div class="pt-1.5 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-1.5">
                      <span class="text-[11px] font-bold text-slate-900 tabular-nums">Total Settled: ${formatINR(totalVendorPaid)} <span class="font-normal text-slate-400">/ ${formatINR(totalVendorCost)}</span></span>
                      ${_bf.addonPools.length ? `<span class="text-[10px] font-bold tabular-nums ${_bf.addonTotalBalance >= 0 ? 'text-emerald-700' : 'text-rose-700'}">Add-On Pool Left: ${formatINR(_bf.addonTotalBalance)}</span>` : ''}
                    </div>
                  </div>
                </div>`;
              })()}

              ${isCancelled ? `
                <div class="bg-white rounded-xl p-3 border border-rose-200 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div><span class="block text-[10px] font-semibold uppercase text-slate-400">Client Refund</span><span class="font-bold ${cTotals.clientEligible ? 'text-rose-700' : 'text-slate-600'}">${cTotals.clientEligible ? formatINR(cTotals.clientRefunded) : 'Ineligible (₹0)'}</span></div>
                  <div><span class="block text-[10px] font-semibold uppercase text-slate-400">Bank Refund Rec'd</span><span class="font-bold text-emerald-700">${formatINR(cTotals.bankRefunds)}</span></div>
                  <div><span class="block text-[10px] font-semibold uppercase text-slate-400">Hotel Credit Notes</span><span class="font-bold text-indigo-700">${formatINR(cTotals.creditNotes)}</span></div>
                  <div><span class="block text-[10px] font-semibold uppercase text-slate-400">Ferry Wallet Credits</span><span class="font-bold text-cyan-700">${formatINR(cTotals.walletRefunds)}</span></div>
                  <div class="col-span-2 sm:col-span-4 pt-1.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <span>Cash Left With Us: <b class="${cTotals.cashLeftWithUs >= 0 ? 'text-emerald-700' : 'text-rose-700'}">${formatINR(cTotals.cashLeftWithUs)}</b></span>
                    <span>Total Value (Cash + Credits): <b class="text-slate-900">${formatINR(cTotals.totalValueWithUs)}</b></span>
                  </div>
                </div>
              ` : ''}

              <div class="flex flex-wrap items-center gap-2">
                ${!isCancelled ? `
                  ${clientDue > 0 ? `<button data-action="wa-remind" data-booking="${booking.id}" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold whitespace-nowrap transition">Remind (${formatINR(clientDue)})</button>` : '<span class="px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">Client Paid</span>'}
                  ${(currentUser?.role === 'super_admin' || currentUser?.role === 'ops' || (currentUser?.role === 'sales' && booking.salesExec === currentUser.name)) ? `<button data-action="edit-in-sales" data-booking="${booking.id}" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs font-semibold whitespace-nowrap transition"><i data-lucide="edit-3" class="w-3.5 h-3.5"></i> Edit Trip</button>` : ''}
                  ${currentUser?.canEditOps ? `<button data-action="create-pool" data-booking="${booking.id}" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-semibold whitespace-nowrap transition"><i data-lucide="wallet" class="w-3.5 h-3.5"></i> + Collect Pool</button>` : ''}
                  ${currentUser?.canEditOps ? `<button data-action="add-ontrip" data-booking="${booking.id}" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-amber-50 text-amber-800 border border-amber-300 text-xs font-semibold whitespace-nowrap transition"><i data-lucide="plus-circle" class="w-3.5 h-3.5"></i> On-Trip Add-On</button>` : ''}
                  ${(currentUser?.role === 'super_admin' || currentUser?.role === 'ops' || currentUser?.canEditOps) ? `<button type="button" data-v2-mark-complete="${booking.id}" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-semibold whitespace-nowrap transition"><i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i> Mark Completed</button>` : ''}
                  ${currentUser?.canEditOps ? `<button data-action="cancel-trip" data-booking="${booking.id}" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold whitespace-nowrap transition"><i data-lucide="x-circle" class="w-3.5 h-3.5"></i> Cancel Trip</button>` : ''}
                  <button data-action="group-wa" data-booking="${booking.id}" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold whitespace-nowrap transition">
                    <i data-lucide="message-square-share" class="w-3.5 h-3.5"></i> Group WA
                  </button>
                ` : `
                  ${currentUser?.canEditOps ? `<button data-action="cancel-trip" data-booking="${booking.id}" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold whitespace-nowrap transition"><i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i> Manage Refunds / Credits</button>` : ''}
                `}
                ${currentUser?.role === 'super_admin' ? `
                  <button type="button" data-action="delete-booking" data-booking="${escapeAttr(booking.id)}" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-semibold whitespace-nowrap transition ${pendingDeleteBookingId === booking.id ? 'bg-rose-600 text-white border-rose-600' : 'bg-white hover:bg-rose-50 text-rose-600 border-rose-200'}" title="Super Admin only: permanently delete duplicate package">
                    <i data-lucide="trash-2" class="w-3.5 h-3.5"></i> ${pendingDeleteBookingId === booking.id ? 'Confirm Delete?' : 'Delete Package'}
                  </button>
                ` : ''}
              </div>
            </div>
            <div class="divide-y divide-slate-100">
              ${vendors.length === 0 ? `<div class="p-4 sm:px-5 text-xs text-slate-500">${isCancelled ? 'No paid hotel or ferry advances on this cancelled trip.' : 'Cab duty sheet created — awaiting cab vendor bill or Sales handover details via <b>Edit Trip</b>.'}</div>` : ''}
              ${vendors.map(v => {
                const rem = Math.max(0, v.totalCost - v.paidAmount);
                const pUser = currentUser || TEAM_DIRECTORY['Anish'];
                let btn = '<span class="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold whitespace-nowrap">Voucher Ready</span>';
                if (isCancelled) {
                  const rec = (booking.cancellation?.vendorRecoveries || []).find(r => r.vendorId === v.id);
                  const recMap = {
                    cash_refund: ['bg-emerald-50 text-emerald-700 border-emerald-200', `Bank Refund ${formatINR(rec?.recoveredAmount || 0)}`],
                    credit_note: ['bg-indigo-50 text-indigo-700 border-indigo-200', `Credit Note ${formatINR(rec?.recoveredAmount || 0)}`],
                    wallet_refund: ['bg-cyan-50 text-cyan-700 border-cyan-200', `Credited to Wallet ${formatINR(rec?.recoveredAmount || 0)}`],
                    forfeited: ['bg-slate-100 text-slate-600 border-slate-200', `Forfeited ${formatINR(rec?.recoveredAmount || 0)}`],
                    pending: ['bg-amber-50 text-amber-800 border-amber-200', 'Pending / Mailed']
                  };
                  const [cls, lbl] = rec ? (recMap[rec.recoveryType] || recMap.pending) : ['bg-rose-50 text-rose-700 border-rose-200', 'Trip Cancelled'];
                  btn = `<span class="px-2.5 py-1 rounded-lg border ${cls} text-xs font-semibold whitespace-nowrap">${lbl}</span>`;
                } else if (v.status === 'pending_verification') {
                  btn = pUser.canVerify
                    ? `<button data-action="confirm-quote" data-booking="${booking.id}" data-vendor="${v.id}" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold whitespace-nowrap">Verify &amp; Approve</button>`
                    : '<span class="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold whitespace-nowrap">Awaiting Ops</span>';
                } else if (v.status === 'advance_due') {
                  btn = pUser.canPay
                    ? `<button data-action="pay-vendor" data-stage="advance" data-booking="${booking.id}" data-vendor="${v.id}" class="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold whitespace-nowrap">Pay ${v.type === 'hotel' ? 'Advance' : 'Full'}</button>`
                    : `<span class="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 text-xs font-semibold whitespace-nowrap">${v.type === 'hotel' ? 'Advance Due' : 'Payment Due'}</span>`;
                } else if (v.status === 'balance_due') {
                  btn = pUser.canPay
                    ? `<button data-action="pay-vendor" data-stage="balance" data-booking="${booking.id}" data-vendor="${v.id}" class="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold whitespace-nowrap">${v.type === 'cab' ? 'Clear Cab Bill' : 'Pay Balance'}</button>`
                    : '<span class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold whitespace-nowrap">Balance Due</span>';
                }

                return `
                  <div class="p-4 sm:px-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div class="space-y-1">
                      <div class="flex flex-wrap items-center gap-1.5">
                        <span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase ${v.type === 'hotel' ? 'bg-purple-50 text-purple-700' : v.type === 'ferry' ? 'bg-cyan-50 text-cyan-700' : v.type === 'cab' ? 'bg-indigo-50 text-indigo-700' : 'bg-amber-50 text-amber-800'}">${v.type}</span>
                        <span class="text-sm font-bold text-slate-900">${escapeHtml(v.name)}</span>
                      </div>
                      <div class="flex flex-wrap items-center gap-2">
                        ${statusBadgeHTML(v.status, v.type)}
                        ${v.confRef ? `<span class="text-[11px] text-slate-500 font-mono">Ref: ${v.confRef}</span>` : ''}
                      </div>
                      <p class="text-xs text-slate-600">${escapeHtml(v.location)} • ${escapeHtml(cleanVendorSpec(v.nightsOrRoute))}</p>${v.salesNote ? `<p class="mt-1 text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200/80 rounded-md px-2 py-0.5 inline-block">💬 Sales Note: ${escapeHtml(v.salesNote)}</p>` : ''}
                      <p class="text-[11px] text-slate-500">${getVendorDateLabel(v.type)}: <span class="font-medium text-slate-700">${formatDateShort(v.checkIn)}</span> • Bal Due: <span class="font-medium text-slate-700">${formatDateShort(effectiveBalanceDueDate(v))}</span></p>
                    </div>
                    <div class="flex items-center justify-between md:justify-end gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100 shrink-0">
                      <div class="text-xs space-y-0.5 md:text-right">
                        ${(Number(v.chargedAmount) || 0) > 0 ? `<div><span class="text-slate-500">Charged:</span> <span class="font-bold text-brand-700">${formatINR(v.chargedAmount)}</span> <span class="text-slate-300">•</span> <span class="text-slate-500">Margin:</span> <span class="font-bold ${(v.chargedAmount - v.totalCost) >= 0 ? 'text-emerald-700' : 'text-rose-600'}">${formatINR(v.chargedAmount - v.totalCost)}</span></div>` : ''}
                        <div><span class="text-slate-500">Vendor Cost:</span> <span class="font-bold text-slate-900">${formatINR(v.totalCost)}</span> <span class="text-slate-300">•</span> <span class="text-slate-500">Paid:</span> <span class="font-semibold text-emerald-700">${formatINR(v.paidAmount)}</span></div>
                        ${rem > 0 ? `<div class="text-rose-600 font-bold">Balance: ${formatINR(rem)}</div>` : ''}
                      </div>
                      <div class="flex items-center gap-2 shrink-0">
                        ${pUser.canEditOps ? `<button data-action="edit-vendor" data-booking="${booking.id}" data-vendor="${v.id}" class="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-100" title="Edit item details / cost"><i data-lucide="pencil" class="w-4 h-4"></i></button>` : ''}
                        ${btn}
                      </div>
                    </div>
                  </div>
                `;
              }).join('')}
              ${(typeFilter === 'all' || typeFilter === 'extra') ? bookingPetties.map(p => {
                const pBadge = p.status === 'refunded'
                  ? '<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">Refunded</span>'
                  : p.status === 'claimed'
                    ? '<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">Ops Refund • 2D SLA</span>'
                    : '<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">Draft • Bill Pending</span>';
                const pBtn = p.status === 'claimed'
                  ? (currentUser?.canClearPetty
                      ? `<button type="button" data-action="petty-clear" data-petty-id="${p.id}" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap">Clear Refund</button>`
                      : '<span class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold whitespace-nowrap">Pending Admin</span>')
                  : p.status === 'pending_bill'
                    ? (currentUser?.canEditOps
                        ? `<button type="button" data-action="petty-submit" data-petty-id="${p.id}" class="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold whitespace-nowrap">Submit Bill</button>`
                        : '<span class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold whitespace-nowrap">Bill Pending</span>')
                    : `<span class="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold whitespace-nowrap">${p.refundRef || 'Paid'}</span>`;
                return `
                  <div class="p-4 sm:px-5 bg-rose-50/20 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div class="space-y-1">
                      <div class="flex flex-wrap items-center gap-1.5">
                        <span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-rose-50 text-rose-700 border border-rose-200">PETTY</span>
                        <span class="text-sm font-bold text-slate-900">${p.category} (${escapeHtml(p.opsName)})</span>
                        ${pBadge}
                      </div>
                      <p class="text-xs text-slate-600">${p.notes || 'On-ground expense'} • Date: ${formatDateShort(p.date)} ${p.status === 'claimed' && p.dueBy ? `• Refund Due: ${formatDateShort(p.dueBy)}` : ''}</p>
                    </div>
                    <div class="flex items-center justify-between md:justify-end gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100 shrink-0">
                      <div class="text-xs space-y-0.5 md:text-right">
                        ${(Number(p.chargedAmount) || 0) > 0 ? `<div><span class="text-slate-500">Charged:</span> <span class="font-bold text-brand-700">${formatINR(p.chargedAmount)}</span> <span class="text-slate-300">•</span> <span class="text-slate-500">Margin:</span> <span class="font-bold ${(p.chargedAmount - p.amount) >= 0 ? 'text-emerald-700' : 'text-rose-600'}">${formatINR(p.chargedAmount - p.amount)}</span></div>` : ''}
                        <div>
                          <span class="text-slate-500">Cost:</span> <span class="font-bold text-slate-900">${formatINR(p.amount)}</span>
                          <span class="text-slate-300">•</span>
                          <span class="text-slate-500">Status:</span> <span class="font-semibold ${p.status === 'refunded' ? 'text-emerald-700' : 'text-rose-600'}">${p.status === 'refunded' ? 'Cleared' : 'Unpaid'}</span>
                        </div>
                      </div>
                      ${pBtn}
                    </div>
                  </div>`;
              }).join('') : ''}
            </div>
          </div>
          </div>
        `;
      }).join('');
      container.querySelectorAll('[data-pipe-toggle]').forEach(bar => {
        bar.addEventListener('click', () => {
          const id = bar.dataset.pipeToggle;
          if (!id) return;
          if (expandedPipelineIds.has(id)) expandedPipelineIds.delete(id);
          else expandedPipelineIds.add(id);
          renderPipeline();
          if (window.lucide && typeof window.lucide.createIcons === 'function') { try { window.lucide.createIcons(); } catch (e) {} }
        });
      });

    }

    let editingBookingId = null;

    function getSaleNights() {
      const sel = document.getElementById('saleDurationSelect');
      if (!sel) return 5;
      return sel.value === 'custom' ? (Number(document.getElementById('saleCustomNights').value) || 1) : Number(sel.value);
    }

    function generateTripId(startDateStr, clientName) {
      const dt = startDateStr || TODAY;
      const parts = dt.split('-');
      const ddmm = parts.length === 3 ? `${parts[2]}${parts[1]}` : '0000';
      const cleanName = (clientName || 'Client').trim().replace(/\s+/g, ' ').slice(0, 28);
      return `TT-${ddmm}-${cleanName}`;
    }

    function computeGstBreakdown(grossAmt, receivedIn) {
      const gross = Math.max(0, Number(grossAmt) || 0);
      const isCurrent = receivedIn === 'Current Account';
      const net = isCurrent ? Math.round(gross / 1.05) : gross;
      const gst = isCurrent ? (gross - net) : 0;
      return { net, gst, gross, isGst: isCurrent };
    }

    function updateSaleCostingSummary() {
      let totalCharged = 0;
      let totalCost = 0;
      document.querySelectorAll('.sale-vendor-row').forEach(r => {
        totalCharged += Number(r.querySelector('.sv-charged')?.value) || 0;
        totalCost += Number(r.querySelector('.sv-cost')?.value) || 0;
      });
      const margin = totalCharged - totalCost;
      const chEl = document.getElementById('saleItemsChargedTotal');
      const coEl = document.getElementById('saleItemsCostTotal');
      const mgEl = document.getElementById('saleItemsMarginTotal');
      if (chEl) chEl.textContent = formatINR(totalCharged);
      if (coEl) coEl.textContent = formatINR(totalCost);
      if (mgEl) {
        mgEl.textContent = formatINR(margin);
        mgEl.className = (margin >= 0 ? 'text-emerald-700' : 'text-rose-600') + ' tabular-nums';
      }
      return { totalCharged, totalCost, margin };
    }

    function updateSaleGstDisplay() {
      const recIn = document.getElementById('saleReceivedIn').value;
      const grossInput = document.getElementById('saleClientAdvance').value;
      const selling = Number(document.getElementById('saleSellingPrice').value) || 0;
      const startDt = document.getElementById('saleStartDate').value || TODAY;
      const { gst, gross, isGst } = computeGstBreakdown(grossInput, recIn);
      document.getElementById('saleGstAmount').value = formatINR(gst);
      const _remBox = document.getElementById('saleRemainingBalanceBox');
      if (_remBox) {
        const _sell = Number(document.getElementById('saleSellingPrice')?.value) || 0;
        _remBox.value = formatINR(Math.max(0, _sell - gross));
      }
      if (typeof syncSalePaymentDateUI === 'function') syncSalePaymentDateUI();
      const bal = Math.max(0, selling - gross);
      const arrPill = document.getElementById('saleArrivalBalancePill');
      if (arrPill) arrPill.textContent = `Balance on Arrival (${formatDateShort(startDt)}): ${formatINR(bal)}`;
      const pill = document.getElementById('saleGstStatusPill');
      if (isGst) {
        pill.textContent = 'Current Account • 5% GST Applicable';
        pill.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800';
      } else {
        pill.textContent = `${recIn} • Non-GST (0%)`;
        pill.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-200 text-slate-700';
      }
    }

    function updateTripDatesAndBounds() {
      const startInp = document.getElementById('saleStartDate');
      const endInp = document.getElementById('saleEndDate');
      if (!startInp.value) startInp.value = TODAY;
      const nights = getSaleNights();
      const endDate = addDays(startInp.value, nights);
      endInp.value = endDate;

      const clientName = document.getElementById('saleClientName').value;
      document.getElementById('saleTripIdBadge').textContent = editingBookingId ? editingBookingId : getEffectiveTripId(startInp.value, clientName, Boolean(document.getElementById('saleLegacyGuestChk')?.checked));

      document.querySelectorAll('.sale-vendor-row .sv-date').forEach(inp => {
        inp.min = startInp.value;
        inp.max = endDate;
        if (!inp.value || inp.value < startInp.value) inp.value = startInp.value;
        if (inp.value > endDate) inp.value = endDate;
      });
      document.querySelectorAll('.sale-vendor-row[data-type="hotel"]').forEach(syncHotelCheckout);
    }

    function syncHotelCheckout(row, fromCheckout = false) {
      const start = document.getElementById('saleStartDate').value || TODAY;
      const tripEnd = document.getElementById('saleEndDate').value || addDays(start, 5);
      const maxCheckIn = addDays(tripEnd, -1) >= start ? addDays(tripEnd, -1) : start;
      const ciInp = row.querySelector('.sv-date');
      const nInp = row.querySelector('.sv-nights');
      const coInp = row.querySelector('.sv-checkout');
      if (!ciInp || !nInp || !coInp) return;

      ciInp.min = start;
      ciInp.max = maxCheckIn;
      let ci = ciInp.value || start;
      if (ci < start) ci = start;
      if (ci > maxCheckIn) ci = maxCheckIn;
      ciInp.value = ci;

      const minCo = addDays(ci, 1);
      const maxCo = tripEnd >= minCo ? tripEnd : minCo;
      coInp.min = minCo;
      coInp.max = maxCo;
      const maxNights = Math.max(1, diffDays(ci, maxCo));
      nInp.max = maxNights;

      if (fromCheckout && coInp.value) {
        let co = coInp.value;
        if (co < minCo) {
          co = minCo;
          showToast('Check-out must be at least 1 day after Check-in.');
        }
        if (co > maxCo) co = maxCo;
        coInp.value = co;
        nInp.value = Math.max(1, diffDays(ci, co));
      } else {
        let nights = Math.max(1, Number(nInp.value) || 1);
        if (nights > maxNights) {
          nights = maxNights;
          nInp.value = nights;
        }
        coInp.value = addDays(ci, nights);
      }
      row.querySelectorAll('.sv-recheckin-row').forEach(sr => syncHotelRecheckinRow(sr, false));
      updateHotelRecheckinSummary(row);
    }

    function syncHotelRecheckinRow(subRow, fromCheckout = false) {
      const start = document.getElementById('saleStartDate').value || TODAY;
      const tripEnd = document.getElementById('saleEndDate').value || addDays(start, 5);
      const maxCheckIn = addDays(tripEnd, -1) >= start ? addDays(tripEnd, -1) : start;
      const ciInp = subRow.querySelector('.sv-rc-in');
      const coInp = subRow.querySelector('.sv-rc-out');
      const nInp = subRow.querySelector('.sv-rc-nights');
      if (!ciInp || !coInp || !nInp) return;

      ciInp.min = start;
      ciInp.max = maxCheckIn;
      let ci = ciInp.value || start;
      if (ci < start) ci = start;
      if (ci > maxCheckIn) ci = maxCheckIn;
      ciInp.value = ci;

      const minCo = addDays(ci, 1);
      const maxCo = tripEnd >= minCo ? tripEnd : minCo;
      coInp.min = minCo;
      coInp.max = maxCo;
      const maxNights = Math.max(1, diffDays(ci, maxCo));
      nInp.max = maxNights;

      if (fromCheckout && coInp.value) {
        let co = coInp.value;
        if (co < minCo) {
          co = minCo;
          showToast('Re-check-out must be at least 1 day after Re-check-in.');
        }
        if (co > maxCo) co = maxCo;
        coInp.value = co;
        nInp.value = Math.max(1, diffDays(ci, co));
      } else {
        let nights = Math.max(1, Number(nInp.value) || 1);
        if (nights > maxNights) {
          nights = maxNights;
          nInp.value = nights;
        }
        coInp.value = addDays(ci, nights);
      }
      const parent = subRow.closest('.sale-vendor-row');
      if (parent) updateHotelRecheckinSummary(parent);
    }

    function updateHotelRecheckinSummary(row) {
      if (!row || row.dataset.type !== 'hotel') return;
      const sumEl = row.querySelector('.sv-recheckin-summary');
      const rcRows = Array.from(row.querySelectorAll('.sv-recheckin-row'));
      rcRows.forEach((sr, i) => {
        const badge = sr.querySelector('.sv-rc-badge');
        if (badge) badge.textContent = `Re-check-in #${i + 2}`;
      });
      if (!sumEl) return;
      if (!rcRows.length) {
        sumEl.classList.add('hidden');
        sumEl.textContent = '';
        return;
      }
      const baseN = Math.max(1, Number(row.querySelector('.sv-nights')?.value) || 1);
      const extraN = rcRows.reduce((s, sr) => s + Math.max(1, Number(sr.querySelector('.sv-rc-nights')?.value) || 1), 0);
      const totalN = baseN + extraN;
      sumEl.textContent = `Total: ${totalN}N across ${rcRows.length + 1} stays (cost split by nights)`;
      sumEl.classList.remove('hidden');
    }

    function addHotelRecheckinRow(hotelRow, prefill = null) {
      const list = hotelRow.querySelector('.sv-recheckin-list');
      if (!list) return;
      const start = document.getElementById('saleStartDate').value || TODAY;
      const tripEnd = document.getElementById('saleEndDate').value || addDays(start, 5);
      const maxCheckIn = addDays(tripEnd, -1) >= start ? addDays(tripEnd, -1) : start;

      // Default next check-in after the last stay's check-out (+1 day gap if within trip)
      const prevRows = list.querySelectorAll('.sv-recheckin-row');
      const lastCo = prevRows.length
        ? prevRows[prevRows.length - 1].querySelector('.sv-rc-out')?.value
        : hotelRow.querySelector('.sv-checkout')?.value;
      let defaultCi = prefill?.checkIn || (lastCo ? addDays(lastCo, 1) : start);
      if (defaultCi > maxCheckIn) defaultCi = maxCheckIn;
      if (defaultCi < start) defaultCi = start;
      const defaultNights = Math.max(1, Number(prefill?.nights) || 1);

      const sr = document.createElement('div');
      sr.className = 'sv-recheckin-row flex flex-wrap sm:grid sm:grid-cols-12 gap-2 items-end bg-purple-50/60 border border-purple-200/80 rounded-lg px-2.5 py-2';
      sr.innerHTML = `
        <div class="sm:col-span-3 flex items-center h-8">
          <span class="sv-rc-badge inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-100 text-purple-800 border border-purple-200">Re-check-in</span>
        </div>
        <div class="flex-1 sm:col-span-3">
          <label class="block text-[10px] font-medium text-purple-900 mb-0.5">Re-check-in *</label>
          <input type="date" min="${start}" max="${maxCheckIn}" value="${defaultCi}" class="sv-rc-in w-full px-2 py-1 text-xs border border-purple-300 rounded-lg bg-white" required />
        </div>
        <div class="flex-1 sm:col-span-3">
          <label class="block text-[10px] font-medium text-purple-900 mb-0.5">Re-check-out *</label>
          <input type="date" min="${addDays(defaultCi, 1)}" max="${tripEnd}" class="sv-rc-out w-full px-2 py-1 text-xs border border-purple-300 rounded-lg bg-white" required />
        </div>
        <div class="w-16 sm:col-span-2">
          <label class="block text-[10px] font-medium text-purple-900 mb-0.5">Nights</label>
          <input type="number" min="1" value="${defaultNights}" class="sv-rc-nights w-full px-2 py-1 text-xs border border-purple-300 rounded-lg bg-white" required />
        </div>
        <div class="sm:col-span-1 flex justify-end">
          <button type="button" class="sv-rc-remove p-1 text-purple-400 hover:text-rose-600 rounded-lg" title="Remove re-check-in">
            <i data-lucide="x" class="w-4 h-4"></i>
          </button>
        </div>
      `;
      list.appendChild(sr);
      sr.querySelector('.sv-rc-in').addEventListener('change', () => syncHotelRecheckinRow(sr, false));
      sr.querySelector('.sv-rc-nights').addEventListener('input', () => syncHotelRecheckinRow(sr, false));
      sr.querySelector('.sv-rc-out').addEventListener('change', () => syncHotelRecheckinRow(sr, true));
      sr.querySelector('.sv-rc-remove').addEventListener('click', () => {
        sr.remove();
        updateHotelRecheckinSummary(hotelRow);
      });
      syncHotelRecheckinRow(sr, false);
      if (prefill?.checkOut) {
        sr.querySelector('.sv-rc-out').value = prefill.checkOut;
        syncHotelRecheckinRow(sr, true);
      }
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        try { window.lucide.createIcons(); } catch (e) {}
      }
    }

    function addSalesVendorRow(type, prefill = null) {
      const containerId = type === 'hotel' ? 'saleHotelRows' : type === 'ferry' ? 'saleFerryRows' : 'saleExtraRows';
      const container = document.getElementById(containerId);
      const row = document.createElement('div');
      row.className = 'sale-vendor-row p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5';
      row.dataset.type = type;

      const tripStart = document.getElementById('saleStartDate')?.value || TODAY;
      const tripEnd = document.getElementById('saleEndDate')?.value || addDays(tripStart, 5);

      let defaultDate = prefill?.checkIn || tripStart;
      if (type === 'hotel' && !prefill) {
        const existingHotels = container.querySelectorAll('.sale-vendor-row');
        if (existingHotels.length > 0) {
          const lastRow = existingHotels[existingHotels.length - 1];
          const allCos = [lastRow.querySelector('.sv-checkout')?.value, ...Array.from(lastRow.querySelectorAll('.sv-rc-out')).map(el => el.value)].filter(Boolean).sort();
          const lastCo = allCos[allCos.length - 1];
          if (lastCo && lastCo < tripEnd) defaultDate = lastCo;
        }
      }

      if (type === 'hotel') {
        const islands = Object.keys(HOTEL_CATALOG);
        row.innerHTML = `
          <div class="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
            <div class="sm:col-span-2">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Island *</label>
              <select class="sv-island w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white">
                ${islands.map(isl => `<option value="${isl}">${isl}</option>`).join('')}
              </select>
            </div>
            <div class="sm:col-span-3 space-y-1">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Hotel Name *</label>
              <select class="sv-hotel w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"></select>
              <input type="text" class="sv-hotel-custom hidden w-full px-2.5 py-1.5 text-xs border border-brand-400 rounded-lg bg-white" placeholder="Enter new hotel name..." />
            </div>
            <div class="sm:col-span-2 space-y-1">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Room Category *</label>
              <select class="sv-roomcat w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"></select>
              <input type="text" class="sv-roomcat-custom hidden w-full px-2.5 py-1.5 text-xs border border-brand-400 rounded-lg bg-white" placeholder="Enter new room category..." />
            </div>
            <div class="grid grid-cols-2 gap-2.5 sm:contents">
              <div class="sm:col-span-2">
                <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Check-in *</label>
                <input type="date" min="${tripStart}" max="${tripEnd}" class="sv-date w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" value="${defaultDate}" required />
              </div>
              <div class="sm:col-span-2">
                <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Check-out *</label>
                <input type="date" min="${addDays(defaultDate, 1)}" max="${tripEnd}" class="sv-checkout w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" required />
              </div>
            </div>
            <div class="sm:col-span-1 flex justify-end">
              <button type="button" class="sv-remove p-1.5 text-slate-400 hover:text-rose-600 rounded-lg" title="Remove hotel">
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
            <div class="sm:col-span-1">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Nights</label>
              <input type="number" min="1" value="${prefill?.nights || 2}" class="sv-nights w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" required />
            </div>
            <div class="sm:col-span-1">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Rooms</label>
              <input type="number" min="1" value="${prefill?.rooms || 1}" class="sv-rooms w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" required />
            </div>
            <div class="sm:col-span-2">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Ext. Mattress (Adult)</label>
              <input type="number" min="0" value="${prefill?.extAdult || 0}" class="sv-ext-adult w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" />
            </div>
            <div class="sm:col-span-2">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Ext. Mattress (Child)</label>
              <input type="number" min="0" value="${prefill?.extChild || 0}" class="sv-ext-child w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" />
            </div>
            <div class="sm:col-span-2">
              <label class="block text-[11px] font-semibold text-brand-700 mb-0.5">Price Charged (₹)</label>
              <input type="number" min="0" placeholder="Client ₹" value="${prefill?.charged ?? ''}" class="sv-charged w-full px-2.5 py-1.5 text-xs border border-brand-200 rounded-lg bg-white" />
            </div>
            <div class="sm:col-span-2">
              <label class="block text-[11px] font-semibold text-slate-700 mb-0.5">Vendor Cost (₹) *</label>
              <input type="number" min="0" placeholder="Vendor ₹" value="${prefill?.cost ?? ''}" class="sv-cost w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" required />
            </div>
          </div>
          <div class="sv-recheckin-wrap pt-1.5 border-t border-slate-200/70 space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <button type="button" class="sv-add-recheckin inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 transition" title="Add another check-in/out stay at the same hotel without creating a duplicate card">
                <i data-lucide="calendar-plus" class="w-3.5 h-3.5"></i> + Re-check-in (same hotel)
              </button>
              <span class="sv-recheckin-summary hidden text-[11px] font-semibold text-purple-800 bg-purple-50 border border-purple-200 rounded-full px-2.5 py-0.5"></span>
            </div>
            <div class="sv-recheckin-list space-y-1.5"></div>
            <div>
              <input type="text" class="sv-note w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white placeholder:text-slate-400 focus:ring-1 focus:ring-purple-400 focus:outline-none" placeholder="Sales comment for Ops / Hotel (optional — e.g., early check-in, honeymoon decor, sea view)" value="${escapeAttr(prefill?.note || '')}" />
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
          if (isCustomHotel) roomSel.value = '__custom__';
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
        row.querySelector('.sv-date').addEventListener('change', () => syncHotelCheckout(row, false));
        row.querySelector('.sv-nights').addEventListener('input', () => syncHotelCheckout(row, false));
        row.querySelector('.sv-checkout').addEventListener('change', () => syncHotelCheckout(row, true));
        row.querySelector('.sv-add-recheckin').addEventListener('click', () => addHotelRecheckinRow(row));
        if (prefill && Array.isArray(prefill.recheckins)) {
          prefill.recheckins.forEach(rc => addHotelRecheckinRow(row, rc));
        }
        populateHotels();

        if (prefill) {
          if (prefill.island && HOTEL_CATALOG[prefill.island]) {
            islandSel.value = prefill.island;
            populateHotels();
          }
          if (prefill.hotel) {
            if (Array.from(hotelSel.options).some(o => o.value === prefill.hotel)) {
              hotelSel.value = prefill.hotel;
              populateRooms();
            } else {
              hotelSel.value = '__custom__';
              populateRooms();
              hotelCustom.value = prefill.hotel;
            }
          }
          if (prefill.roomCat) {
            if (Array.from(roomSel.options).some(o => o.value === prefill.roomCat)) {
              roomSel.value = prefill.roomCat;
              toggleCustomRoom();
            } else {
              roomSel.value = '__custom__';
              toggleCustomRoom();
              roomCustom.value = prefill.roomCat;
            }
          }
          if (prefill.meal) row.querySelector('.sv-meal').value = prefill.meal;
        }
        syncHotelCheckout(row);
      } else if (type === 'ferry') {
        const operators = Object.keys(FERRY_CATALOG);
        row.innerHTML = `
          <div class="grid grid-cols-2 sm:grid-cols-12 gap-2.5 items-end">
            <div class="col-span-2 sm:col-span-2">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Ferry Operator *</label>
              <select class="sv-name sv-ferry-op w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white">
                ${operators.map(op => `<option value="${op}">${op}</option>`).join('')}
              </select>
            </div>
            <div class="col-span-2 sm:col-span-2">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Route *</label>
              <select class="sv-loc sv-ferry-route w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"></select>
            </div>
            <div class="sm:col-span-2 space-y-1">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Timing *</label>
              <select class="sv-ferry-time w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"></select>
              <input type="text" class="sv-ferry-time-custom hidden w-full px-2.5 py-1.5 text-xs border border-brand-400 rounded-lg bg-white" placeholder="e.g., 03:45 PM" />
            </div>
            <div class="sm:col-span-1">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Class *</label>
              <select class="sv-spec sv-ferry-class w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"></select>
            </div>
            <div class="col-span-2 sm:col-span-2">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Date *</label>
              <input type="date" min="${tripStart}" max="${tripEnd}" class="sv-date w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" value="${defaultDate}" required />
            </div>
            <div class="sm:col-span-1">
              <label class="block text-[11px] font-semibold text-brand-700 mb-0.5">Charged (₹)</label>
              <input type="number" min="0" placeholder="Client ₹" value="${prefill?.charged ?? ''}" class="sv-charged w-full px-2 py-1.5 text-xs border border-brand-200 rounded-lg bg-white" />
            </div>
            <div class="sm:col-span-1">
              <label class="block text-[11px] font-semibold text-slate-700 mb-0.5">Cost (₹) *</label>
              <input type="number" min="0" placeholder="Vendor ₹" value="${prefill?.cost ?? ''}" class="sv-cost w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" required />
            </div>
            <div class="col-span-2 sm:col-span-1 flex justify-end">
              <button type="button" class="sv-remove p-1.5 text-slate-400 hover:text-rose-600 rounded-lg" title="Remove ferry">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
              </button>
            </div>
            <div class="col-span-2 sm:col-span-12 pt-1 border-t border-slate-200/70">
              <input type="text" class="sv-note w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white placeholder:text-slate-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none" placeholder="Sales comment for Ops / Ferry (optional — e.g., window seats together, lower deck for seniors)" value="${escapeAttr(prefill?.note || '')}" />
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
          routeSel.innerHTML = Object.keys(opData.routes).map(r => `<option value="${r}">${r}</option>`).join('');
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
        if (prefill) {
          if (prefill.name && FERRY_CATALOG[prefill.name]) {
            opSel.value = prefill.name;
            populateFerryRoutesAndClasses();
          }
          if (prefill.loc && Array.from(routeSel.options).some(o => o.value === prefill.loc)) {
            routeSel.value = prefill.loc;
            populateFerryTimings();
          }
          if (prefill.cls && Array.from(classSel.options).some(o => o.value === prefill.cls)) {
            classSel.value = prefill.cls;
          }
          if (prefill.timing) {
            if (Array.from(timeSel.options).some(o => o.value === prefill.timing)) {
              timeSel.value = prefill.timing;
              toggleCustomFerryTime();
            } else {
              timeSel.value = '__custom__';
              toggleCustomFerryTime();
              timeCustom.value = prefill.timing;
            }
          }
        }
      } else {
        row.innerHTML = `
          <div class="grid grid-cols-2 sm:grid-cols-12 gap-2.5 items-end">
            <div class="col-span-2 sm:col-span-3 space-y-1">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Extra Service</label>
              <select class="sv-name sv-extra-sel w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white">
                <option value="Candle Light Dinner">Candle Light Dinner</option>
                <option value="Flower Bed Decoration">Flower Bed Decoration</option>
                <option value="Scuba Diving (Water Activity)">Scuba Diving (Water Activity)</option>
                <option value="Sea Walk (Water Activity)">Sea Walk (Water Activity)</option>
                <option value="Parasailing / Jet Ski">Parasailing / Jet Ski</option>
                <option value="Snorkeling & Boat Ride">Snorkeling &amp; Boat Ride</option>
                <option value="DSLR Beach Photoshoot">DSLR Beach Photoshoot</option>
                <option value="Private Cab / Sightseeing">Private Cab / Sightseeing</option>
                <option value="__custom__">+ Custom Extra Service...</option>
              </select>
              <input type="text" class="sv-extra-custom hidden w-full px-2.5 py-1.5 text-xs border border-brand-400 rounded-lg bg-white focus:ring-2 focus:ring-brand-500 focus:outline-none" placeholder="Enter custom service name..." />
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
              <input type="date" min="${tripStart}" max="${tripEnd}" class="sv-date w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" value="${defaultDate}" required />
            </div>
            <div class="col-span-2 sm:col-span-2">
              <label class="block text-[11px] font-medium text-slate-600 mb-0.5">Details / Pax</label>
              <input type="text" placeholder="e.g., 2 Pax • Beachside" value="${prefill?.spec || '2 Pax'}" class="sv-spec w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" required />
            </div>
            <div class="sm:col-span-1">
              <label class="block text-[11px] font-semibold text-brand-700 mb-0.5">Charged (₹)</label>
              <input type="number" min="0" placeholder="Client ₹" value="${prefill?.charged ?? ''}" class="sv-charged w-full px-2 py-1.5 text-xs border border-brand-200 rounded-lg bg-white" />
            </div>
            <div class="sm:col-span-1">
              <label class="block text-[11px] font-semibold text-slate-700 mb-0.5">Cost (₹) *</label>
              <input type="number" min="0" placeholder="Vendor ₹" value="${prefill?.cost ?? ''}" class="sv-cost w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" required />
            </div>
            <div class="col-span-2 sm:col-span-1 flex justify-end">
              <button type="button" class="sv-remove p-1.5 text-slate-400 hover:text-rose-600 rounded-lg" title="Remove service">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
              </button>
            </div>
            <div class="col-span-2 sm:col-span-12 flex flex-wrap items-center gap-2 pt-1.5 border-t border-slate-100">
              <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500">Billing Scope:</span>
              <select class="sv-pool px-2.5 py-1 text-[11px] font-semibold border border-slate-300 rounded-lg bg-white">
                ${getCabPoolOptionsHtml(editingBookingId || '', (prefill?.billingScope === 'addon' && prefill?.addonPoolId) ? ('addon:' + prefill.addonPoolId) : 'package')}
              </select>
              <span class="text-[10px] text-slate-400">Choose <b>Package Inclusive</b> for GST core items, or an <b>Add-On Pool</b> to debit separately.</span>
            </div>
            <div class="col-span-2 sm:col-span-12">
              <input type="text" class="sv-note w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white placeholder:text-slate-400 focus:ring-1 focus:ring-brand-400 focus:outline-none" placeholder="Sales comment for Ops / Vendor (optional — e.g., dietary prefs, sunset slot, surprise cake)" value="${escapeAttr(prefill?.note || '')}" />
            </div>
          </div>
        `;
      }

      if (type === 'extra') {
        const nameSel = row.querySelector('.sv-extra-sel');
        const nameCust = row.querySelector('.sv-extra-custom');
        const locSel = row.querySelector('.sv-loc');
        function toggleCustomExtra() {
          const isCust = nameSel.value === '__custom__';
          nameCust.classList.toggle('hidden', !isCust);
          nameCust.required = isCust;
        }
        nameSel.addEventListener('change', toggleCustomExtra);
        if (prefill) {
          if (prefill.name) {
            if (Array.from(nameSel.options).some(o => o.value === prefill.name)) {
              nameSel.value = prefill.name;
            } else {
              nameSel.value = '__custom__';
              nameCust.value = prefill.name;
            }
          }
          if (prefill.loc && Array.from(locSel.options).some(o => o.value === prefill.loc)) locSel.value = prefill.loc;
        }
        toggleCustomExtra();
      }

      row.querySelector('.sv-charged')?.addEventListener('input', updateSaleCostingSummary);
      const svPoolSel = row.querySelector('.sv-pool');
      if (svPoolSel) {
        const applyPoolTint = () => {
          const isAddon = svPoolSel.value.startsWith('addon:');
          row.classList.toggle('bg-amber-50/60', isAddon);
          row.classList.toggle('border-amber-300', isAddon);
        };
        applyPoolTint();
        svPoolSel.addEventListener('change', applyPoolTint);
      }
      row.querySelector('.sv-cost')?.addEventListener('input', updateSaleCostingSummary);
      row.querySelector('.sv-remove').addEventListener('click', () => { row.remove(); updateSaleCostingSummary(); });
      container.appendChild(row);
      updateSaleCostingSummary();
      if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } };
    }



    function loadBookingIntoSalesForm(bookingId) {
      const cancelBtn = document.getElementById('btnSaleCancelEdit');
      const submitLbl = document.getElementById('btnSaleSubmitLabel');
      document.getElementById('saleHotelRows').innerHTML = '';
      document.getElementById('saleFerryRows').innerHTML = '';
      document.getElementById('saleExtraRows').innerHTML = '';
      document.getElementById('saleSearchResults').classList.add('hidden');
      document.getElementById('saleQuickSearch').value = '';

      if (!bookingId || bookingId === '__new__') {
        editingBookingId = null;
        cancelBtn.classList.add('hidden');
        submitLbl.textContent = 'Handover to Operations';
        document.getElementById('salesHandoverForm').reset();
        document.getElementById('saleStartDate').value = TODAY;
        const _pdNew = document.getElementById('salePaymentDate');
        if (_pdNew) _pdNew.value = TODAY;
        document.getElementById('saleDurationSelect').value = '5';
        document.getElementById('saleCustomNights').classList.add('hidden');
            updateTripDatesAndBounds();
        updateSaleGstDisplay();
        addSalesVendorRow('hotel');
        addSalesVendorRow('ferry');
        loadSaleInstallments([]);
        updateSaleCostingSummary();
        return;
      }

      const b = state.bookings.find(x => x.id === bookingId);
      if (!b) return;
      editingBookingId = b.id;
      cancelBtn.classList.remove('hidden');
      submitLbl.textContent = `Save Changes (${b.id})`;
      document.getElementById('saleTripIdBadge').textContent = b.id;
      document.getElementById('saleLoggedBy').value = b.salesExec || 'Anish';
      const _legChk = document.getElementById('saleLegacyGuestChk');
      if (_legChk) _legChk.checked = Boolean(b.isLegacy || b.salesExec === 'Pre-App');
      {
        const _sp = splitClientSalutation(b.clientName || '');
        const _salEl = document.getElementById('saleClientSalutation');
        if (_salEl) _salEl.value = b.clientSalutation || _sp.salutation || '';
        document.getElementById('saleClientName').value = _sp.name;
      }
      document.getElementById('saleClientPhone').value = b.clientPhone || '';
      if (document.getElementById('saleFlightInNo')) document.getElementById('saleFlightInNo').value = b.flightInNo || '';
      if (document.getElementById('saleFlightInTime')) document.getElementById('saleFlightInTime').value = b.flightInTime || '';
      if (document.getElementById('saleFlightOutNo')) document.getElementById('saleFlightOutNo').value = b.flightOutNo || '';
      if (document.getElementById('saleFlightOutTime')) document.getElementById('saleFlightOutTime').value = b.flightOutTime || '';
      document.getElementById('salePackageTitle').value = cleanPackageTitleBase(b.packageTitle || '');
      document.getElementById('saleStartDate').value = b.startDate || TODAY;
      const nights = b.nights || 5;
      const durSel = document.getElementById('saleDurationSelect');
      if (['2','3','4','5','6','7','8'].includes(String(nights))) {
        durSel.value = String(nights);
        document.getElementById('saleCustomNights').classList.add('hidden');
      } else {
        durSel.value = 'custom';
        document.getElementById('saleCustomNights').classList.remove('hidden');
        document.getElementById('saleCustomNights').value = nights;
      }
      document.getElementById('saleSellingPrice').value = b.sellingPrice || '';
      document.getElementById('saleReceivedIn').value = b.receivedIn || 'Savings Account';
      document.getElementById('saleClientAdvance').value = b.clientPaid || 0;
      const _pdEdit = document.getElementById('salePaymentDate');
      if (_pdEdit) {
        const _saleTxnEdit = (state.ledger || []).find(t => t.bookingId === b.id && t.ref === 'SALE_' + b.id);
        _pdEdit.value = b.advancePaymentDate || _saleTxnEdit?.date || b.createdAt || TODAY;
      }
      document.getElementById('saleAdults').value = b.adults || 2;
      document.getElementById('saleChildren512').value = b.children512 || 0;
      document.getElementById('saleChildrenUnder5').value = b.childrenUnder5 || 0;
      document.getElementById('saleExtraAdult').value = b.extraAdult || 0;
      document.getElementById('saleExtraChild').value = b.extraChild || 0;
      updateTripDatesAndBounds();
      updateSaleGstDisplay();

      b.vendors.forEach(v => {
        if (v.type === 'hotel') {
          addSalesVendorRow('hotel', {
            island: v.location && HOTEL_CATALOG[v.location] ? v.location : (v.location.includes('Havelock') ? 'Havelock' : v.location.includes('Neil') ? 'Neil' : 'Port Blair'),
            hotel: v.name,
            checkIn: v.checkIn,
            charged: v.chargedAmount ?? '',
            cost: v.totalCost,
            note: v.salesNote || ''
          });
        } else if (v.type === 'ferry') {
          const parts = (v.nightsOrRoute || '').split('•').map(s => s.trim());
          addSalesVendorRow('ferry', { name: v.name, loc: v.location, cls: parts[0] || '', timing: parts[1] || '', checkIn: v.checkIn, charged: v.chargedAmount ?? '', cost: v.totalCost, note: v.salesNote || '' });
        } else if (v.type === 'extra') {
          addSalesVendorRow('extra', { name: v.name, loc: v.location, checkIn: v.checkIn, charged: v.chargedAmount ?? '', cost: v.totalCost, spec: stripTrailingPax(v.nightsOrRoute), billingScope: v.billingScope || 'package', addonPoolId: v.addonPoolId || '', addonPoolName: v.addonPoolName || '', note: v.salesNote || '' });
        }
      });
      loadSaleInstallments(b.installments || []);
      updateSaleCostingSummary();
    }

    function renderAccounting() {
      const selDate = document.getElementById('acctDateInput').value || TODAY;
      const inRange = dt => GLOBAL_RANGE.isRange ? (dt >= GLOBAL_RANGE.from && dt <= GLOBAL_RANGE.to) : (dt === selDate);
      const inflow = state.ledger.filter(t => inRange(t.date) && t.type === 'inflow').reduce((s, t) => s + t.amount, 0);
      const outflow = state.ledger.filter(t => inRange(t.date) && t.type === 'outflow').reduce((s, t) => s + t.amount, 0);

      let pendingPayables = 0;
      let clientReceivables = 0;
      state.bookings.forEach(b => {
        clientReceivables += Math.max(0, b.sellingPrice - b.clientPaid);
        b.vendors.forEach(v => {
          pendingPayables += Math.max(0, v.totalCost - v.paidAmount);
        });
      });
      (state.pettyExpenses || []).forEach(p => {
        if (p.status !== 'refunded') pendingPayables += (Number(p.amount) || 0);
      });

      document.getElementById('acctInflow').textContent = formatINR(inflow);
      document.getElementById('acctOutflow').textContent = formatINR(outflow);
      document.getElementById('acctPendingPayables').textContent = formatINR(pendingPayables);
      document.getElementById('acctReceivables').textContent = formatINR(clientReceivables);



      // Ledger Table
      const typeFilter = document.getElementById('ledgerTypeFilter').value;
      const dateScope = document.getElementById('ledgerDateScope').value;
      const rows = state.ledger
        .filter(t => (typeFilter === 'all' || t.type === typeFilter) && (GLOBAL_RANGE.isRange ? inRange(t.date) : (dateScope === 'all' || t.date === selDate)))
        .sort((a, b) => b.date.localeCompare(a.date));

      renderAcctDrilldown();
      renderPettyAccounting();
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

      const tbody = document.getElementById('ledgerTableBody');
      if (!rows.length) {
        tbody.innerHTML = `<tr><td colspan="6" class="px-4 py-8 text-center text-slate-500">No transactions recorded for this filter.</td></tr>`;
      } else {
        tbody.innerHTML = rows.map(t => `
          <tr class="hover:bg-slate-50">
            <td class="px-4 py-3 whitespace-nowrap text-slate-600">${formatDateShort(t.date)}</td>
            <td class="px-4 py-3 whitespace-nowrap">
              <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold ${t.type === 'inflow' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}">
                ${t.type === 'inflow' ? 'Collection' : 'Vendor Payout'}
              </span>
            </td>
            <td class="px-4 py-3">
              <div class="font-semibold text-slate-900 text-xs">${t.bookingId}</div>
              <div class="text-[11px] text-slate-500">${(state.bookings.find(b => b.id === t.bookingId)?.clientName) || t.party}</div>
            </td>
            <td class="px-4 py-3 text-slate-700">${escapeHtml(t.party)} — <span class="text-slate-500">${escapeHtml(t.description)}</span></td>
            <td class="px-4 py-3 text-xs text-slate-600 font-mono">${t.mode} (${escapeHtml(t.ref)})</td>
            <td class="px-4 py-3 text-right font-bold whitespace-nowrap ${t.type === 'inflow' ? 'text-emerald-600' : 'text-rose-600'}">
              <div class="inline-flex items-center justify-end gap-2">
                <span>${t.type === 'inflow' ? '+' : '-'}${formatINR(t.amount)}</span>
                ${t.type === 'inflow' && currentUser?.role === 'super_admin' ? `
                  <button type="button" data-action="reverse-receipt" data-txn-id="${escapeAttr(t.id)}" class="px-2 py-0.5 rounded text-[10px] font-semibold border transition ${pendingReverseReceiptId === t.id ? 'bg-rose-600 text-white border-rose-600' : 'bg-white hover:bg-rose-50 text-rose-600 border-rose-200'}" title="Reverse duplicate or mistaken receipt">
                    ${pendingReverseReceiptId === t.id ? 'Confirm?' : 'Reverse'}
                  </button>
                ` : ''}
              </div>
            </td>
          </tr>
        `).join('');
      }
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
        const unpaidPetties = (state.pettyExpenses || []).filter(p => p.status !== 'refunded');
        if (!items.length && !unpaidPetties.length) {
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
                  ${statusBadgeHTML(vendor.status, vendor.type)}
                </div>
                <p class="text-xs text-slate-500">Guest: ${booking.clientName} • ${getVendorDateLabel(vendor.type)}: ${formatDateShort(vendor.checkIn)} • Paid ${formatINR(vendor.paidAmount)} of ${formatINR(vendor.totalCost)}</p>
              </div>
              <div class="flex items-center justify-between sm:justify-end gap-3">
                <span class="text-sm font-bold text-amber-700">${formatINR(rem)} due</span>
                <button data-action="pay-vendor" data-stage="${stage}" data-booking="${booking.id}" data-vendor="${vendor.id}" class="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold">Pay Now</button>
              </div>
            </div>
          `;
        }).join('') + unpaidPetties.map(p => `
          <div class="px-5 py-3 bg-rose-50/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50">
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-xs font-bold text-slate-500">${p.bookingId}</span>
                <span class="text-sm font-semibold text-slate-900">${p.category} (${escapeHtml(p.opsName)})</span>
                <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">Ops Petty Refund</span>
              </div>
              <p class="text-xs text-slate-500">Guest: ${p.clientName} • ${p.notes || 'On-ground expense'}</p>
            </div>
            <div class="flex items-center justify-between sm:justify-end gap-3">
              <span class="text-sm font-bold text-amber-700">${formatINR(p.amount)} due</span>
              <button data-action="${p.status === 'claimed' ? 'petty-clear' : 'petty-submit'}" data-petty-id="${p.id}" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">${p.status === 'claimed' ? 'Clear Refund' : 'Submit Bill'}</button>
            </div>
          </div>
        `).join('');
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
      if (p.includes('petty refund')) return 'petty';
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
        if (cat === 'all' || cat === 'petty') {
          (state.pettyExpenses || []).filter(p => !p.linkedVendorId).forEach(p => vendorSet.add(`${p.opsName} (Ops Petty Refund)`));
        }
      }

      const sortedVendors = Array.from(vendorSet).sort((a, b) => a.localeCompare(b));
      const catLabelMap = { hotel: 'Hotels', ferry: 'Ferries', cab: 'Cab Vendors', extra: 'Extra Services', petty: 'Ops Petty Refunds', all: 'Vendors' };
      vendorSel.innerHTML = `<option value="all">All ${catLabelMap[cat] || 'Vendors'}</option>` +
        sortedVendors.map(v => `<option value="${v.replace(/"/g, '&quot;')}">${v}</option>`).join('');
      if (sortedVendors.includes(prevVendor)) vendorSel.value = prevVendor;

      const txns = getFilteredVendorOutflows();
      const total = txns.reduce((s, t) => s + t.amount, 0);
      document.getElementById('reportRangeTotal').textContent = formatINR(total);

      const dFrom = document.getElementById('reportDateFrom').value;
      const dTo = document.getElementById('reportDateTo').value;
      const grouped = {};
      const ensureGroup = (key, vt) => {
        if (!grouped[key]) grouped[key] = { party: key, vtype: vt, count: 0, paid: 0, charged: 0, cost: 0 };
        return grouped[key];
      };
      state.bookings.forEach(b => {
        (b.vendors || []).forEach(v => {
          if (cat !== 'all' && v.type !== cat) return;
          const key = normalizeReportVendorName(v.name, v.type);
          if (vendorSel.value !== 'all' && key !== vendorSel.value && v.name !== vendorSel.value) return;
          if (dFrom && v.checkIn < dFrom) return;
          if (dTo && v.checkIn > dTo) return;
          const g = ensureGroup(key, v.type);
          g.charged += Number(v.chargedAmount) || 0;
          g.cost += Number(v.totalCost) || 0;
        });
      });
      if (cat === 'all' || cat === 'petty') {
        (state.pettyExpenses || []).filter(p => !p.linkedVendorId).forEach(p => {
          const key = `${p.opsName} (Ops Petty Refund)`;
          if (vendorSel.value !== 'all' && vendorSel.value !== key) return;
          if (dFrom && p.date < dFrom) return;
          if (dTo && p.date > dTo) return;
          const g = ensureGroup(key, 'petty');
          g.charged += Number(p.chargedAmount) || 0;
          g.cost += Number(p.amount) || 0;
        });
      }
      txns.forEach(t => {
        const vt = inferVendorType(t);
        const key = normalizeReportVendorName(t.party, vt);
        const g = ensureGroup(key, vt);
        g.count++;
        g.paid += t.amount;
      });

      const rows = Object.values(grouped).sort((a, b) => (b.paid || b.cost) - (a.paid || a.cost));
      const tbody = document.getElementById('vendorReportBody');
      if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="8" class="px-4 py-6 text-center text-slate-500">No vendor records found in this date range.</td></tr>';
        return;
      }

      tbody.innerHTML = rows.map(r => {
        const margin = r.charged - r.cost;
        return `
        <tr class="hover:bg-slate-50">
          <td class="px-4 py-2.5">
            <span class="px-2 py-0.5 rounded text-[11px] font-semibold uppercase ${r.vtype === 'hotel' ? 'bg-purple-50 text-purple-700' : r.vtype === 'ferry' ? 'bg-cyan-50 text-cyan-700' : r.vtype === 'cab' ? 'bg-indigo-50 text-indigo-700' : 'bg-amber-50 text-amber-800'}">${r.vtype}</span>
          </td>
          <td class="px-4 py-2.5 font-semibold text-slate-900">${escapeHtml(r.party)}</td>
          <td class="px-4 py-2.5 text-slate-600">${r.count} payment${r.count === 1 ? '' : 's'}</td>
          <td class="px-4 py-2.5 text-right font-semibold text-brand-700 tabular-nums">${formatINR(r.charged)}</td>
          <td class="px-4 py-2.5 text-right font-semibold text-slate-800 tabular-nums">${formatINR(r.cost)}</td>
          <td class="px-4 py-2.5 text-right font-bold text-slate-900 tabular-nums">${formatINR(r.paid)}</td>
          <td class="px-4 py-2.5 text-right font-bold tabular-nums ${margin >= 0 ? 'text-emerald-700' : 'text-rose-600'}">${formatINR(margin)}</td>
          <td class="px-4 py-2.5 text-right">
            <button type="button" data-action="dl-vendor-csv" data-vendor-name="${r.party.replace(/"/g, '&quot;')}" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700">
              <i data-lucide="download" class="w-3 h-3"></i> CSV
            </button>
          </td>
        </tr>
      `; }).join('');
      if (window.lucide && typeof window.lucide.createIcons === 'function') { try { window.lucide.createIcons(); } catch (e) {} }
    }

    function downloadVendorReportCsv(vendorOverride) {
      const cat = vendorOverride ? 'all' : document.getElementById('reportCategorySelect').value;
      const vendor = vendorOverride || document.getElementById('reportVendorSelect').value;
      const dFrom = document.getElementById('reportDateFrom').value || '';
      const dTo = document.getElementById('reportDateTo').value || '';
      const esc = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

      const txns = getFilteredVendorOutflows(cat, vendor);
      const headers = ['Date', 'Status', 'Vendor Type', 'Vendor Name', 'Booking ID', 'Guest Name', 'Payment Description', 'Mode', 'UTR / Ref', 'Price Charged (INR)', 'Vendor Cost (INR)', 'Amount Paid (INR)', 'Item Margin (INR)', 'Billing Scope', 'Funding Source'];
      const exportRows = [];
      const paidVendorKeys = new Set();
      const matchedLegsByBooking = {};

      // 1. All actual outflow payments in ledger within date range (multi-leg aware)
      txns.forEach(t => {
        const b = state.bookings.find(x => x.id === t.bookingId);
        const guest = b ? b.clientName : '';
        const vt = inferVendorType(t);
        const normName = normalizeReportVendorName(t.party, vt);
        const amt = Number(t.amount) || 0;
        let mv = null;
        if (b && Array.isArray(b.vendors)) {
          if (!matchedLegsByBooking[b.id]) matchedLegsByBooking[b.id] = new Set();
          const usedSet = matchedLegsByBooking[b.id];
          const sameVendor = v => (v.name === t.party || normalizeReportVendorName(v.name, v.type) === normName);
          if (t.vendorId) {
            mv = b.vendors.find(v => v.id === t.vendorId) || null;
          }
          if (!mv) {
            mv = b.vendors.find(v => sameVendor(v) && !usedSet.has(v.id) && Number(v.totalCost) === amt) || null;
          }
          if (!mv) {
            mv = b.vendors.find(v => sameVendor(v) && !usedSet.has(v.id)) || null;
          }
          if (!mv) {
            mv = b.vendors.find(v => sameVendor(v)) || null;
          }
          if (mv) usedSet.add(mv.id);
        }
        const mp = vt === 'petty'
          ? (state.pettyExpenses || []).find(p => !p.linkedVendorId && p.bookingId === t.bookingId && `${p.opsName} (Ops Petty Refund)` === t.party)
          : null;
        const vKey = mv ? `V:${b.id}:${mv.id}` : null;
        const pKey = mp ? `P:${mp.id}` : null;
        const isRepeatPaymentOnSameLeg = (vKey && paidVendorKeys.has(vKey)) || (pKey && paidVendorKeys.has(pKey));
        if (vKey) paidVendorKeys.add(vKey);
        if (pKey) paidVendorKeys.add(pKey);
        // Only count Charged & Vendor Cost once per vendor leg so split payments don't inflate TOTAL row
        const ch = isRepeatPaymentOnSameLeg ? 0 : (mv ? (Number(mv.chargedAmount) || 0) : (mp ? (Number(mp.chargedAmount) || 0) : 0));
        const vc = isRepeatPaymentOnSameLeg ? 0 : (mv ? (Number(mv.totalCost) || 0) : (mp ? (Number(mp.amount) || 0) : amt));
        exportRows.push({
          date: t.date || '',
          status: 'Paid',
          vtype: vt.toUpperCase(),
          party: t.party || normName || '',
          bookingId: t.bookingId || '',
          guest,
          desc: (vt === 'ferry' && (!t.description || t.description === '50% Advance Payment')) ? 'Full Payment (100%)' : (t.description || 'Vendor Payment'),
          mode: t.mode || '',
          ref: t.ref || '',
          charged: ch,
          cost: vc,
          paid: amt,
          margin: ch - vc,
          scope: (mv?.billingScope === 'addon' || t.fundingSource === 'addon_pool') ? 'Non-Inclusive Add-On' : 'Package Inclusive',
          funding: t.fundingSource === 'addon_pool' ? ('Add-On Pool' + (t.addonPoolName ? ': ' + t.addonPoolName : '')) : 'Core Package Funds'
        });
      });

      // 2. Unpaid / pending booking vendor items matching category, vendor & date range
      state.bookings.forEach(b => {
        (b.vendors || []).forEach(v => {
          if (cat !== 'all' && v.type !== cat) return;
          const normName = normalizeReportVendorName(v.name, v.type);
          if (vendor !== 'all' && normName !== vendor && v.name !== vendor) return;
          if (dFrom && v.checkIn < dFrom) return;
          if (dTo && v.checkIn > dTo) return;
          if (paidVendorKeys.has(`V:${b.id}:${v.id}`)) return;
          const ch = Number(v.chargedAmount) || 0;
          const vc = Number(v.totalCost) || 0;
          const pd = Number(v.paidAmount) || 0;
          exportRows.push({
            date: v.checkIn || '',
            status: pd >= vc && vc > 0 ? 'Settled' : (pd > 0 ? 'Partially Paid' : 'Pending / Unpaid'),
            vtype: (v.type || '').toUpperCase(),
            party: normName || v.name || '',
            bookingId: b.id || '',
            guest: b.clientName || '',
            desc: v.nightsOrRoute || 'Service Booking',
            mode: '',
            ref: '',
            charged: ch,
            cost: vc,
            paid: pd,
            margin: ch - vc
          });
        });
      });

      // 3. Unpaid / pending Ops Petty Refund records matching category, vendor & date range
      if (cat === 'all' || cat === 'petty') {
        (state.pettyExpenses || []).filter(p => !p.linkedVendorId).forEach(p => {
          const key = `${p.opsName} (Ops Petty Refund)`;
          if (vendor !== 'all' && vendor !== key) return;
          if (dFrom && p.date < dFrom) return;
          if (dTo && p.date > dTo) return;
          if (paidVendorKeys.has(`P:${p.id}`)) return;
          const b = state.bookings.find(x => x.id === p.bookingId);
          const ch = Number(p.chargedAmount) || 0;
          const vc = Number(p.amount) || 0;
          const isRefunded = p.status === 'refunded';
          exportRows.push({
            date: p.date || '',
            status: isRefunded ? 'Refunded' : 'Pending / Unpaid',
            vtype: 'PETTY',
            party: key,
            bookingId: p.bookingId || '',
            guest: b ? b.clientName : '',
            desc: p.category || p.description || 'Ops Petty Expense',
            mode: p.mode || '',
            ref: p.refundRef || '',
            charged: ch,
            cost: vc,
            paid: isRefunded ? vc : 0,
            margin: ch - vc
          });
        });
      }

      exportRows.sort((a, b) => (a.date || '').localeCompare(b.date || ''));

      let sumCharged = 0, sumCost = 0, sumPaid = 0, sumMargin = 0;
      const lines = [headers.map(esc).join(',')];
      exportRows.forEach(r => {
        sumCharged += r.charged;
        sumCost += r.cost;
        sumPaid += r.paid;
        sumMargin += r.margin;
        lines.push([
          r.date, r.status, r.vtype, r.party, r.bookingId, r.guest,
          r.desc, r.mode, r.ref, r.charged, r.cost, r.paid, r.margin,
          r.scope || 'Package Inclusive', r.funding || 'Core Package Funds'
        ].map(esc).join(','));
      });
      const rangeLabel = `${dFrom || 'Start'} to ${dTo || 'End'}`;
      lines.push(['', '', '', 'TOTAL', '', '', rangeLabel, '', '', sumCharged, sumCost, sumPaid, sumMargin].map(esc).join(','));

      const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const label = (vendorOverride || cat).replace(/[^a-z0-9]/gi, '_');
      a.href = url;
      a.download = `TryTrabby_Payment_Report_${label}_${dFrom || 'Start'}_to_${dTo || 'End'}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast(`Vendor report CSV downloaded (${exportRows.length} row${exportRows.length === 1 ? '' : 's'})!`);
    }

    let activePettyClearId = null;

    function renderPettyAccounting() {
      const list = state.pettyExpenses || [];
      const pendingClaims = list.filter(p => p.status === 'claimed');
      const pendingSum = pendingClaims.reduce((s, p) => s + (Number(p.amount) || 0), 0);
      document.getElementById('pettyPendingPill').textContent = `${pendingClaims.length} Pending • ${formatINR(pendingSum)}`;

      const f = document.getElementById('pettyStatusFilter').value;
      const rows = list.filter(p => f === 'all' || p.status === f);
      const box = document.getElementById('pettyListContainer');
      if (!rows.length) {
        box.innerHTML = '<div class="p-6 text-center text-xs sm:text-sm text-slate-500">No petty expense claims for this filter.</div>';
        return;
      }

      const badgeMap = {
        pending_bill: '<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">Draft • Bill Pending</span>',
        claimed: '<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">Claimed • Clear in 2 Days</span>',
        refunded: '<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">Refunded</span>'
      };

      box.innerHTML = rows.map(p => {
        const isOverdue = p.status === 'claimed' && p.dueBy && p.dueBy < TODAY;
        let btn = '';
        if (p.status === 'pending_bill') {
          btn = `<button type="button" data-action="petty-submit" data-petty-id="${p.id}" class="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold whitespace-nowrap">Submit Bill (2D SLA)</button>`;
        } else if (p.status === 'claimed') {
          btn = `<button type="button" data-action="petty-clear" data-petty-id="${p.id}" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap">Clear Refund</button>`;
        } else {
          btn = `<span class="text-xs font-mono text-slate-400">${p.refundRef || 'Paid'}</span>`;
        }

        return `
          <div class="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70">
            <div class="space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-xs font-bold text-slate-500">${p.id}</span>
                <span class="text-sm font-bold text-slate-900">${p.category}</span>
                ${badgeMap[p.status] || p.status}
                ${isOverdue ? '<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700">OVERDUE</span>' : ''}
              </div>
              <p class="text-xs text-slate-600">${p.bookingId} • Guest: <b>${p.clientName}</b> • Ops: <b>${escapeHtml(p.opsName)}</b></p>
              <p class="text-[11px] text-slate-500">${p.notes || 'On-ground expense'} • Date: ${formatDateShort(p.date)} ${p.status === 'claimed' && p.dueBy ? `• <span class="font-semibold ${isOverdue ? 'text-rose-600' : 'text-amber-700'}">Refund Due By: ${formatDateShort(p.dueBy)}</span>` : ''}</p>
            </div>
            <div class="flex items-center justify-between sm:justify-end gap-3 shrink-0">
              <div class="text-right">
                ${(Number(p.chargedAmount) || 0) > 0 ? `<div class="text-[11px] font-semibold text-brand-700">Charged: ${formatINR(p.chargedAmount)}</div>` : ''}
                <span class="text-base font-bold text-slate-900 tabular-nums">${formatINR(p.amount)}</span>
              </div>
              ${btn}
            </div>
          </div>
        `;
      }).join('');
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

      const isHotel = v.type === 'hotel';
      const isFerry = v.type === 'ferry';
      const isHotelHostedExtra = !isHotel && !isFerry && /candle|flower|bed|decor|cake|honeymoon/i.test(`${v.name} ${v.nightsOrRoute}`);
      const dateLbl = isHotel ? 'Check-in' : (isFerry ? 'Travel Date' : 'Service Date');

      document.getElementById('quoteVendorLabel').innerHTML = `<strong>${b.id} • ${b.clientName}</strong><br>${escapeHtml(v.name)} — ${v.nightsOrRoute} (${dateLbl}: ${formatDateShort(v.checkIn)})`;

      const origTxtEl = document.getElementById('verifyOrigQuoteText');
      const secTxtEl = document.getElementById('verifySecondText');
      const refLblEl = document.getElementById('quoteRefLabel');
      const refInpEl = document.getElementById('quoteRefInput');

      if (isHotel) {
        origTxtEl.innerHTML = 'Verified against <strong>original Sales quote</strong> (room category, pax, meal plan &amp; dates match)';
        secTxtEl.innerHTML = 'Verified against <strong>hotel confirmation email</strong> &amp; agreed net rate';
        refLblEl.textContent = 'Hotel Email / Quote Ref *';
        refInpEl.placeholder = 'e.g., SS-HL-8821';
      } else if (isFerry) {
        origTxtEl.innerHTML = 'Verified against <strong>original Sales quote</strong> (ferry, route, class, pax &amp; travel date match)';
        secTxtEl.innerHTML = 'Verified against <strong>ferry operator fare</strong> &amp; seat availability';
        refLblEl.textContent = 'Ferry Booking / Quote Ref *';
        refInpEl.placeholder = 'e.g., GO-8821 / PNR';
      } else if (isHotelHostedExtra) {
        origTxtEl.innerHTML = 'Verified against <strong>original Sales quote</strong> (inclusions, pax &amp; date match)';
        secTxtEl.innerHTML = 'Verified against <strong>hotel confirmation email</strong> &amp; agreed net rate';
        refLblEl.textContent = 'Hotel Email / Quote Ref *';
        refInpEl.placeholder = 'e.g., SS-HL-8821';
      } else {
        origTxtEl.innerHTML = 'Verified against <strong>original Sales quote</strong> (activity, pax &amp; service date match)';
        secTxtEl.innerHTML = 'Confirmed <strong>net price &amp; slot with vendor</strong>';
        refLblEl.textContent = 'Vendor Confirmation / Quote Ref *';
        refInpEl.placeholder = 'e.g., VND-4410';
      }

      document.getElementById('verifyOrigQuoteChk').checked = false;
      document.getElementById('verifyHotelEmailChk').checked = false;
      document.getElementById('quoteChargedAmount').value = v.chargedAmount ?? '';
      document.getElementById('quoteTotalCost').value = v.totalCost || '';
      document.getElementById('quoteAdvanceDueDate').value = (v.status === 'pending_verification') ? TODAY : (v.advanceDueDate || TODAY);
      refInpEl.value = v.confRef || '';
      document.getElementById('verifyOpsName').value = v.verifiedBy || currentUser?.name || '';
      document.getElementById('modalQuote').classList.remove('hidden');
    }

    function openPayVendorModal(bookingId, vendorId, stage) {
      const b = state.bookings.find(x => x.id === bookingId);
      const v = b?.vendors.find(x => x.id === vendorId);
      if (!b || !v) return;
      modalContext = { bookingId, vendorId, payStage: stage };
      const rem = Math.max(0, v.totalCost - v.paidAmount);
      const suggestedAmt = stage === 'advance' && v.type === 'hotel' ? Math.round(v.totalCost * 0.5) : rem;

      document.getElementById('payModalTitle').textContent =
        v.type === 'ferry' ? 'Pay Ferry (Full)' :
        v.type === 'cab' ? 'Clear Cab Vendor Bill (3-Day SLA)' :
        v.type === 'extra' ? 'Pay Extra Service / Add-On' :
        (stage === 'advance' ? 'Pay Hotel Advance (24h Rule)' : 'Pay Pre-Check-in Balance (T-1 Rule)');
      document.getElementById('payVendorSummary').innerHTML = `
        <div class="font-bold text-slate-900">${escapeHtml(v.name)} (${b.id})</div>
        <div>Guest: ${b.clientName} • ${getVendorDateLabel(v.type)}: ${formatDateShort(v.checkIn)}</div>
        <div>Total Vendor Cost: <b>${formatINR(v.totalCost)}</b> • Already Paid: <b>${formatINR(v.paidAmount)}</b> • Remaining: <b class="text-rose-600">${formatINR(rem)}</b></div>
      `;
      document.getElementById('payAmountInput').value = suggestedAmt;
      document.getElementById('payDateInput').value = TODAY;
      const modeSel = document.getElementById('payModeSelect');
      const ruleBadge = document.getElementById('payModeRuleBadge');
      const clientRecIn = b.receivedIn || 'Savings Account';
      const restrictNonGst = v.type !== 'cab' && clientRecIn !== 'Current Account';
      if (restrictNonGst) {
        modeSel.innerHTML = '<option value="Savings Account">Savings Account</option><option value="Cash">Cash</option>';
        ruleBadge.textContent = `(Non-GST Client • Savings/Cash only)`;
      } else {
        modeSel.innerHTML = '<option value="Savings Account">Savings Account</option><option value="Current Account">Current Account</option><option value="Cash">Cash</option>';
        ruleBadge.textContent = v.type === 'cab' ? '(Bulk Cab • Any Account)' : '';
      }
      document.getElementById('payUtrInput').value = '';
      modalContext.appliedCreditId = null;
      const fsSel = document.getElementById('payFundingSource');
      const fsHint = document.getElementById('payFundingHint');
      if (fsSel) {
        const bf = computeBookingFinancials(b);
        fsSel.innerHTML = '<option value="package_pool">Core Package Funds</option>' +
          bf.addonPools.map(p => `<option value="addon:${escapeAttr(p.id)}">Add-On Pool: ${escapeHtml(p.name)} (Left: ${formatINR(p.balance)}, ${p.taxType === 'gst' ? 'GST' : 'Non-GST'})</option>`).join('');
        if (v.billingScope === 'addon' && v.addonPoolId && bf.addonPools.some(p => p.id === v.addonPoolId)) {
          fsSel.value = 'addon:' + v.addonPoolId;
        } else {
          fsSel.value = 'package_pool';
        }
        if (fsHint) {
          fsHint.textContent = v.billingScope === 'addon'
            ? 'Tagged as Non-Inclusive Add-On — debits from the selected Add-On Pool.'
            : 'Tagged as Core Package service.';
        }
      }
      if (typeof renderPayVendorCreditBanner === 'function') renderPayVendorCreditBanner(v);
      document.getElementById('modalPayVendor').classList.remove('hidden');
    }

    function updateClientReceiptGst() {
      const mode = document.getElementById('clientReceiptMode').value;
      const net = document.getElementById('clientReceiptAmt').value;
      const { gst, gross } = computeGstBreakdown(net, mode);
      document.getElementById('clientReceiptGst').value = formatINR(gst);
    }

    function openClientReceiptModal() {
      const first = state.bookings[0];
      document.getElementById('clientReceiptBooking').value = first ? first.id : '';
      document.getElementById('clientReceiptBookingSearch').value = first ? `${first.id} — ${first.clientName}` : '';
      document.getElementById('clientReceiptBookingResults').classList.add('hidden');
      document.getElementById('clientReceiptAmt').value = first ? Math.max(0, first.sellingPrice - first.clientPaid) : 10000;
      document.getElementById('clientReceiptRef').value = '';
      updateClientReceiptGst();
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
    let pendingDeleteCabId = null;

    function generateId(prefix) {
      try {
        if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
          return `${prefix}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
        }
        if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
          const buf = new Uint32Array(2);
          crypto.getRandomValues(buf);
          return `${prefix}-${buf[0].toString(36).slice(0, 4).toUpperCase()}${buf[1].toString(36).slice(0, 4).toUpperCase()}`;
        }
      } catch (e) { console.warn('SalesOps:', e?.message || e); }
      return `${prefix}-${Date.now().toString(36).slice(-5).toUpperCase()}${Math.floor(100 + Math.random() * 900)}`;
    }
    function escapeHtml(s) {
      return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    function escapeAttr(s) {
      return String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function formatTime12h(raw) {
      const s = String(raw || '').trim();
      if (!s) return '';
      // Match explicit AM/PM: e.g. "9:30 am", "09:30PM", "930p", "9 am"
      const mAmPm = s.match(/^(\d{1,2})(?::?(\d{2}))?\s*([ap])m?$/i);
      if (mAmPm) {
        let h = parseInt(mAmPm[1], 10);
        const min = mAmPm[2] ? parseInt(mAmPm[2], 10) : 0;
        const ap = mAmPm[3].toUpperCase() === 'P' ? 'PM' : 'AM';
        if (h >= 1 && h <= 12 && min >= 0 && min <= 59) {
          return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')} ${ap}`;
        }
      }
      // Match 24-hr HH:MM: e.g. "14:30", "09:05", "00:15"
      const m24 = s.match(/^(\d{1,2}):(\d{2})$/);
      if (m24) {
        let h = parseInt(m24[1], 10);
        const min = parseInt(m24[2], 10);
        if (h >= 0 && h <= 23 && min >= 0 && min <= 59) {
          const ap = h >= 12 ? 'PM' : 'AM';
          const h12 = h % 12 === 0 ? 12 : h % 12;
          return `${String(h12).padStart(2, '0')}:${String(min).padStart(2, '0')} ${ap}`;
        }
      }
      return s;
    }

    (function initCabTimePickerPopover() {
      if (typeof document === 'undefined' || !document.body || document.getElementById('cabTimePickerPopover')) return;
      const pop = document.createElement('div');
      pop.id = 'cabTimePickerPopover';
      pop.className = 'hidden fixed z-[120] w-[228px] bg-white rounded-xl border border-slate-200 shadow-xl p-2.5 select-none';
      const hours = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));
      const mins = ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'];
      pop.innerHTML = `
        <div class="flex items-center justify-between pb-1.5 mb-2 border-b border-slate-100">
          <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500">Pickup Time (12h)</span>
          <button type="button" data-tp-action="clear" class="text-[11px] font-semibold text-rose-600 hover:text-rose-700">Clear</button>
        </div>
        <div class="grid grid-cols-3 gap-1.5 text-center">
          <div>
            <div class="text-[10px] font-semibold text-slate-400 mb-1">Hr</div>
            <div class="tp-hrs max-h-40 overflow-y-auto space-y-0.5 pr-0.5">
              ${hours.map(h => `<button type="button" data-tp-hr="${h}" class="w-full py-1 rounded-md text-xs font-semibold text-slate-700 hover:bg-slate-100">${h}</button>`).join('')}
            </div>
          </div>
          <div>
            <div class="text-[10px] font-semibold text-slate-400 mb-1">Min</div>
            <div class="tp-mins max-h-40 overflow-y-auto space-y-0.5 pr-0.5">
              ${mins.map(m => `<button type="button" data-tp-min="${m}" class="w-full py-1 rounded-md text-xs font-semibold text-slate-700 hover:bg-slate-100">${m}</button>`).join('')}
            </div>
          </div>
          <div>
            <div class="text-[10px] font-semibold text-slate-400 mb-1">AM/PM</div>
            <div class="space-y-1">
              <button type="button" data-tp-ap="AM" class="w-full py-1.5 rounded-md text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200">AM</button>
              <button type="button" data-tp-ap="PM" class="w-full py-1.5 rounded-md text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200">PM</button>
            </div>
            <button type="button" data-tp-action="done" class="mt-3 w-full py-1.5 rounded-md text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800">Done</button>
          </div>
        </div>
      `;
      document.body.appendChild(pop);

      let activeInput = null;
      let selHr = '09', selMin = '30', selAp = 'AM';

      function syncHighlight() {
        pop.querySelectorAll('[data-tp-hr]').forEach(b => {
          const on = b.dataset.tpHr === selHr;
          b.className = `w-full py-1 rounded-md text-xs font-semibold ${on ? 'bg-brand-600 text-white' : 'text-slate-700 hover:bg-slate-100'}`;
        });
        pop.querySelectorAll('[data-tp-min]').forEach(b => {
          const on = b.dataset.tpMin === selMin;
          b.className = `w-full py-1 rounded-md text-xs font-semibold ${on ? 'bg-brand-600 text-white' : 'text-slate-700 hover:bg-slate-100'}`;
        });
        pop.querySelectorAll('[data-tp-ap]').forEach(b => {
          const on = b.dataset.tpAp === selAp;
          b.className = `w-full py-1.5 rounded-md text-xs font-bold ${on ? 'bg-brand-600 text-white' : 'text-slate-700 bg-slate-100 hover:bg-slate-200'}`;
        });
      }

      function applyToInput() {
        if (!activeInput) return;
        activeInput.value = `${selHr}:${selMin} ${selAp}`;
      }

      function openFor(inp) {
        activeInput = inp;
        const parsed = formatTime12h(inp.value).match(/^(\d{2}):(\d{2})\s+(AM|PM)$/);
        if (parsed) {
          selHr = parsed[1]; selMin = parsed[2]; selAp = parsed[3];
        } else {
          selHr = '09'; selMin = '30'; selAp = 'AM';
        }
        syncHighlight();
        pop.classList.remove('hidden');
        const rect = inp.getBoundingClientRect();
        const popH = 225;
        const popW = 228;
        let top = rect.bottom + 6;
        if (top + popH > window.innerHeight - 8 && rect.top - popH - 6 > 8) {
          top = rect.top - popH - 6;
        }
        let left = rect.left;
        if (left + popW > window.innerWidth - 8) left = Math.max(8, window.innerWidth - popW - 8);
        pop.style.top = `${Math.round(top)}px`;
        pop.style.left = `${Math.round(left)}px`;
      }

      pop.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        if (btn.dataset.tpHr) { selHr = btn.dataset.tpHr; syncHighlight(); applyToInput(); }
        else if (btn.dataset.tpMin) { selMin = btn.dataset.tpMin; syncHighlight(); applyToInput(); }
        else if (btn.dataset.tpAp) { selAp = btn.dataset.tpAp; syncHighlight(); applyToInput(); }
        else if (btn.dataset.tpAction === 'clear') {
          if (activeInput) activeInput.value = '';
          pop.classList.add('hidden');
          activeInput = null;
        } else if (btn.dataset.tpAction === 'done') {
          applyToInput();
          pop.classList.add('hidden');
          activeInput = null;
        }
      });

      document.addEventListener('focusin', (e) => {
        const inp = e.target;
        if (inp && inp.matches && inp.matches('.cd-time, .cp-time, .vp-time')) {
          openFor(inp);
        }
      });
      document.addEventListener('click', (e) => {
        if (pop.classList.contains('hidden')) return;
        if (pop.contains(e.target)) return;
        if (e.target && e.target.matches && e.target.matches('.cd-time, .cp-time, .vp-time')) {
          openFor(e.target);
          return;
        }
        pop.classList.add('hidden');
        activeInput = null;
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !pop.classList.contains('hidden')) {
          pop.classList.add('hidden');
          activeInput = null;
        }
      });
    })();

    let _cabDutyDragInit = false;
    function initCabDutyDragAndDrop() {
      if (_cabDutyDragInit) return;
      const box = document.getElementById('cabDutyRows');
      if (!box) return;
      _cabDutyDragInit = true;

      let dragRow = null;
      let activePointerId = null;

      const endDrag = () => {
        if (!dragRow) return;
        dragRow.classList.remove('ring-2', 'ring-brand-500', 'bg-brand-50/60', 'shadow-md', 'relative', 'z-10');
        dragRow.classList.add('bg-slate-50');
        dragRow = null;
        activePointerId = null;
      };

      box.addEventListener('pointerdown', (e) => {
        const handle = e.target.closest('.cd-drag');
        if (!handle) return;
        const row = handle.closest('.cab-duty-row');
        if (!row) return;
        e.preventDefault();
        dragRow = row;
        activePointerId = e.pointerId;
        try { handle.setPointerCapture(e.pointerId); } catch (err) { console.warn('SalesOps:', err?.message || err); }
        dragRow.classList.remove('bg-slate-50');
        dragRow.classList.add('ring-2', 'ring-brand-500', 'bg-brand-50/60', 'shadow-md', 'relative', 'z-10');
      });

      box.addEventListener('pointermove', (e) => {
        if (!dragRow || (activePointerId !== null && e.pointerId !== activePointerId)) return;
        const siblings = Array.from(box.querySelectorAll('.cab-duty-row')).filter(r => r !== dragRow);
        for (const sib of siblings) {
          const rect = sib.getBoundingClientRect();
          const mid = rect.top + rect.height / 2;
          if (e.clientY < mid) {
            if (dragRow.nextElementSibling !== sib) {
              box.insertBefore(dragRow, sib);
            }
            return;
          }
        }
        if (siblings.length) {
          const last = siblings[siblings.length - 1];
          if (last.nextElementSibling !== dragRow) {
            box.insertBefore(dragRow, last.nextSibling);
          }
        }
      });

      box.addEventListener('pointerup', endDrag);
      box.addEventListener('pointercancel', endDrag);
      window.addEventListener('pointerup', endDrag);
    }

    function getBookingAddonPoolsList(bookingId) {
      const b = state.bookings.find(x => x.id === bookingId);
      if (!b) return [];
      const bf = computeBookingFinancials(b);
      return Array.isArray(bf.addonPools) ? bf.addonPools : [];
    }

    function getCabPoolOptionsHtml(bookingId, selectedVal = 'package') {
      const pools = getBookingAddonPoolsList(bookingId);
      let html = `<option value="package"${selectedVal === 'package' || !selectedVal ? ' selected' : ''}>Package Inclusive</option>`;
      pools.forEach(p => {
        const val = 'addon:' + p.id;
        const taxLbl = p.taxType === 'gst' ? 'GST' : 'Non-GST';
        html += `<option value="${escapeAttr(val)}"${selectedVal === val ? ' selected' : ''}>Add-On: ${escapeHtml(p.name)} (${taxLbl})</option>`;
      });
      return html;
    }

    function parsePoolSelectValue(val, bookingId) {
      if (!val || !String(val).startsWith('addon:')) {
        return { billingScope: 'package', addonPoolId: '', addonPoolName: '' };
      }
      const poolId = String(val).slice(6);
      const pools = getBookingAddonPoolsList(bookingId);
      const found = pools.find(p => p.id === poolId);
      return {
        billingScope: 'addon',
        addonPoolId: poolId,
        addonPoolName: found ? found.name : 'Add-On Pool'
      };
    }

    function refreshCabDutyPoolDropdowns() {
      const bId = document.getElementById('cabBookingSelect')?.value || '';
      const isLegacy = Boolean(document.getElementById('cabLegacyGuestChk')?.checked);
      const activeBId = isLegacy ? '' : bId;
      document.querySelectorAll('.cab-duty-row .cd-pool').forEach(sel => {
        const prev = sel.value || 'package';
        sel.innerHTML = getCabPoolOptionsHtml(activeBId, prev);
        if ([...sel.options].some(o => o.value === prev)) sel.value = prev;
        else sel.value = 'package';
        const row = sel.closest('.cab-duty-row');
        if (row) {
          const isAddon = sel.value.startsWith('addon:');
          row.classList.toggle('bg-amber-50/70', isAddon);
          row.classList.toggle('border-amber-300', isAddon);
          row.classList.toggle('bg-slate-50', !isAddon);
          row.classList.toggle('border-slate-200', !isAddon);
        }
      });
    }

    function addCabDutyRow(dateVal = TODAY, routeVal = '', vehVal = 'Cab 4 / Cab 7 Seater', timeVal = '', poolVal = 'package') {
      const box = document.getElementById('cabDutyRows');
      initCabDutyDragAndDrop();
      const bId = document.getElementById('cabLegacyGuestChk')?.checked ? '' : (document.getElementById('cabBookingSelect')?.value || '');
      const div = document.createElement('div');
      const isAddonInit = String(poolVal || '').startsWith('addon:');
      div.className = `cab-duty-row flex items-start gap-1.5 ${isAddonInit ? 'bg-amber-50/70 border-amber-300' : 'bg-slate-50 border-slate-200'} p-2.5 rounded-xl border transition-shadow select-none overflow-hidden`;
      div.innerHTML = `
        <button type="button" class="cd-drag shrink-0 text-slate-400 hover:text-slate-600 cursor-grab active:cursor-grabbing touch-none pt-1.5 px-0.5 flex items-center justify-center" title="Drag to reorder" aria-label="Drag to reorder">
          <i data-lucide="grip-vertical" class="w-4 h-4"></i>
        </button>
        <div class="flex-1 min-w-0 space-y-1.5">
          <div class="grid grid-cols-12 gap-1.5">
            <input type="date" class="cd-date col-span-5 w-full min-w-0 px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" value="${dateVal}" required />
            <input type="text" class="cd-time col-span-3 w-full min-w-0 px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" value="${escapeAttr(formatTime12h(timeVal))}" placeholder="09:30 AM" title="Pickup time (12-hr AM/PM)" />
            <select class="cd-veh col-span-4 w-full min-w-0 px-1.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white">
              ${CAB_VEHICLES.map(v => `<option value="${v}" ${v === vehVal ? 'selected' : ''}>${v}</option>`).join('')}
            </select>
          </div>
          <div class="grid grid-cols-12 gap-1.5">
            <input type="text" class="cd-route col-span-7 sm:col-span-8 w-full min-w-0 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" placeholder="Pickup / Sightseeing route" value="${String(routeVal || '').replace(/"/g, '&quot;')}" required />
            <select class="cd-pool col-span-5 sm:col-span-4 w-full min-w-0 px-1.5 py-1.5 text-[11px] font-semibold border border-slate-300 rounded-lg bg-white" title="Billing pool for this cab duty">
              ${getCabPoolOptionsHtml(bId, poolVal)}
            </select>
          </div>
        </div>
        <button type="button" class="cd-del shrink-0 text-slate-400 hover:text-rose-600 pt-1.5 px-1 flex justify-center"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
      `;
      const timeInp = div.querySelector('.cd-time');
      if (timeInp) timeInp.addEventListener('blur', () => { timeInp.value = formatTime12h(timeInp.value); });
      const poolSel = div.querySelector('.cd-pool');
      if (poolSel) poolSel.addEventListener('change', () => {
        const isAddon = poolSel.value.startsWith('addon:');
        div.classList.toggle('bg-amber-50/70', isAddon);
        div.classList.toggle('border-amber-300', isAddon);
        div.classList.toggle('bg-slate-50', !isAddon);
        div.classList.toggle('border-slate-200', !isAddon);
      });
      div.querySelector('.cd-del').addEventListener('click', () => div.remove());
      box.appendChild(div);
      if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } };
    }

    function getCabShareUrl(sheet, baseOverride) {
      const base = (baseOverride && baseOverride.trim()) ? baseOverride.trim().split('?')[0].split('#')[0] : window.location.href.split('?')[0].split('#')[0];
      return `${base}?cabForm=${encodeURIComponent(sheet.id)}`;
    }

    let activeShareSheetId = null;
    function openShareCabModal(sheet) {
      activeShareSheetId = sheet.id;
      const isLocalOrBlob = window.location.protocol === 'blob:' || window.location.protocol === 'file:';
      document.getElementById('shareCabBlobNotice').classList.toggle('hidden', !isLocalOrBlob);
      let savedBase = '';
      try { savedBase = localStorage.getItem('trytrabby_base_url') || ''; } catch (e) { console.warn('SalesOps:', e?.message || e); }
      const baseInp = document.getElementById('shareBaseUrlOverride');
      if (baseInp) baseInp.value = savedBase;
      const url = getCabShareUrl(sheet, savedBase);
      const dutySummary = sheet.duties.map((d, i) => `${i + 1}. ${formatDateShort(d.date)}${d.pickupTime ? ' • ' + formatTime12h(d.pickupTime) : ''} (${d.vehicle}): ${d.route}`).join('\n');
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
      if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } };
    }

    function recalcCabPortalTotal() {
      let sum = 0;
      document.querySelectorAll('#cabPortalDutiesList .cab-duty-cost').forEach(inp => { sum += Number(inp.value) || 0; });
      document.getElementById('cabPortalTotal').value = sum;
    }

    function appendVendorExtraCabRow(d = { date: TODAY, vehicle: 'AC Ertiga', route: '', cost: 0 }, bookingId = '') {
      const list = document.getElementById('cabPortalDutiesList');
      const div = document.createElement('div');
      const initPoolVal = (d.billingScope === 'addon' && d.addonPoolId) ? ('addon:' + d.addonPoolId) : 'package';
      const activeBookingId = bookingId || (state.cabSheets.find(x => x.id === activeCabPortalId)?.bookingId || '');
      div.className = 'cab-portal-row cab-portal-extra p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2';
      div.dataset.billingScope = d.billingScope === 'addon' ? 'addon' : 'package';
      div.dataset.addonPoolId = d.addonPoolId || '';
      div.dataset.addonPoolName = d.addonPoolName || '';
      div.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-200 text-amber-900">Additional On-Trip Cab</span>
          <div class="flex items-center gap-2">
            <select class="cp-pool px-2 py-1 text-[11px] font-semibold border border-amber-300 rounded-lg bg-white" title="Billing pool">
              ${getCabPoolOptionsHtml(activeBookingId, initPoolVal)}
            </select>
            <button type="button" class="cab-extra-del text-slate-400 hover:text-rose-600"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
          <div class="sm:col-span-2">
            <label class="block text-[10px] font-semibold text-slate-600 uppercase">Date</label>
            <input type="date" value="${d.date || TODAY}" class="cp-date w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" required />
          </div>
          <div class="sm:col-span-2">
            <label class="block text-[10px] font-semibold text-slate-600 uppercase">Pickup Time</label>
            <input type="text" value="${escapeAttr(formatTime12h(d.pickupTime || ''))}" placeholder="09:30 AM" class="cp-time w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" />
          </div>
          <div class="sm:col-span-2">
            <label class="block text-[10px] font-semibold text-slate-600 uppercase">Vehicle</label>
            <select class="cp-veh w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white">${CAB_VEHICLES.map(v => `<option value="${v}" ${v === d.vehicle ? 'selected' : ''}>${v}</option>`).join('')}</select>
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
      if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } };
    }

    function appendPortalCabDutyRow(d = { date: TODAY, vehicle: 'Cab 4 / Cab 7 Seater', route: '', pickupTime: '', cost: 0 }, bookingId = '') {
      const list = document.getElementById('cabPortalDutiesList');
      const activeBookingId = bookingId || (state.cabSheets.find(x => x.id === activeCabPortalId)?.bookingId || '');
      const isAddon = d.billingScope === 'addon' && Boolean(d.addonPoolId);
      const initPoolVal = isAddon ? ('addon:' + d.addonPoolId) : 'package';
      const div = document.createElement('div');
      div.className = `cab-portal-row p-3 rounded-xl ${isAddon ? 'bg-amber-50/70 border-amber-300' : 'bg-slate-50 border-slate-200'} border space-y-2`;
      div.dataset.date = d.date || TODAY;
      div.dataset.vehicle = d.vehicle || 'Cab 4 / Cab 7 Seater';
      div.dataset.route = d.route || '';
      div.dataset.billingScope = isAddon ? 'addon' : 'package';
      div.dataset.addonPoolId = d.addonPoolId || '';
      div.dataset.addonPoolName = d.addonPoolName || '';
      div.innerHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
          <div class="sm:col-span-3">
            <label class="block text-[10px] font-semibold text-slate-500 uppercase">Date</label>
            <input type="date" value="${escapeAttr(d.date || TODAY)}" class="cp-date w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" required />
          </div>
          <div class="sm:col-span-2">
            <label class="block text-[10px] font-semibold text-slate-500 uppercase">Pickup Time</label>
            <input type="text" value="${escapeAttr(formatTime12h(d.pickupTime || ''))}" placeholder="09:30 AM" class="cp-time w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" />
          </div>
          <div class="sm:col-span-3">
            <label class="block text-[10px] font-semibold text-slate-500 uppercase">Vehicle</label>
            <select class="cp-veh w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white">
              ${CAB_VEHICLES.map(v => `<option value="${escapeAttr(v)}" ${v === d.vehicle ? 'selected' : ''}>${escapeHtml(v)}</option>`).join('')}
              ${d.vehicle && !CAB_VEHICLES.includes(d.vehicle) ? `<option value="${escapeAttr(d.vehicle)}" selected>${escapeHtml(d.vehicle)}</option>` : ''}
            </select>
          </div>
          <div class="sm:col-span-3">
            <label class="block text-[10px] font-semibold text-slate-500 uppercase">Actual Cost (₹)</label>
            <input type="number" min="0" value="${d.cost || 0}" class="cab-duty-cost w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg bg-white" />
          </div>
          <div class="sm:col-span-1 flex justify-end">
            <button type="button" class="cab-duty-del p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition" title="Delete cab duty" aria-label="Delete cab duty">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
          <input type="text" value="${escapeAttr(d.route || '')}" placeholder="Pickup / Sightseeing route" class="cp-route sm:col-span-8 w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" required />
          <select class="cp-pool sm:col-span-4 w-full px-2 py-1.5 text-[11px] font-semibold border border-slate-300 rounded-lg bg-white" title="Billing pool">
            ${getCabPoolOptionsHtml(activeBookingId, initPoolVal)}
          </select>
        </div>
      `;
      const cpPool = div.querySelector('.cp-pool');
      if (cpPool) cpPool.addEventListener('change', () => {
        const add = cpPool.value.startsWith('addon:');
        div.classList.toggle('bg-amber-50/70', add);
        div.classList.toggle('border-amber-300', add);
        div.classList.toggle('bg-slate-50', !add);
        div.classList.toggle('border-slate-200', !add);
      });
      div.querySelector('.cab-duty-cost').addEventListener('input', recalcCabPortalTotal);
      div.querySelector('.cab-duty-del').addEventListener('click', () => {
        div.remove();
        recalcCabPortalTotal();
      });
      list.appendChild(div);
      recalcCabPortalTotal();
      if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } };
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
          appendVendorExtraCabRow(d, sheet.bookingId);
        } else {
          appendPortalCabDutyRow(d, sheet.bookingId);
        }
      });

      recalcCabPortalTotal();
      document.getElementById('modalCabPortal').classList.remove('hidden');
      if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } };
    }

    function syncCabSheetsToVendors() {
      (state.cabSheets || []).forEach(sheet => {
        if (sheet.status !== 'sent_for_payment' && sheet.status !== 'cleared') return;
        const b = state.bookings.find(x => x.id === sheet.bookingId);
        if (!b) return;
        if (!Array.isArray(b.vendors)) b.vendors = [];
        const isl = sheet.island || 'Port Blair';
        const duties = Array.isArray(sheet.duties) ? sheet.duties : [];

        // Group duties by pool key: 'package' vs 'addon:<poolId>'
        const groups = new Map();
        let hasAddon = false;
        duties.forEach(d => {
          const isAddon = d && d.billingScope === 'addon' && Boolean(d.addonPoolId);
          if (isAddon) hasAddon = true;
          const key = isAddon ? ('addon:' + d.addonPoolId) : 'package';
          if (!groups.has(key)) {
            groups.set(key, {
              key,
              isAddon,
              addonPoolId: isAddon ? d.addonPoolId : '',
              addonPoolName: isAddon ? (d.addonPoolName || 'Add-On Pool') : '',
              duties: [],
              totalCost: 0,
              firstDate: d?.date || TODAY
            });
          }
          const g = groups.get(key);
          g.duties.push(d);
          g.totalCost += Number(d?.cost) || 0;
          if (d?.date && (!g.firstDate || d.date < g.firstDate)) g.firstDate = d.date;
        });

        // Legacy fallback: empty duties array keeps single V-CAB-<sheetId> line
        if (!groups.size) {
          groups.set('package', {
            key: 'package',
            isAddon: false,
            addonPoolId: '',
            addonPoolName: '',
            duties: [],
            totalCost: Number(sheet.totalCost) || 0,
            firstDate: TODAY
          });
        }

        const expectedIds = new Set();
        groups.forEach(g => {
          const vId = g.isAddon ? `V-CAB-${sheet.id}-${g.addonPoolId}` : `V-CAB-${sheet.id}`;
          expectedIds.add(vId);
          const routeLabel = `${g.duties.length} cab ${g.duties.length === 1 ? 'duty' : 'duties'} • ${sheet.driverInfo || 'Vendor Bill'}`;
          const displayName = !hasAddon
            ? `${sheet.vendorName} (Cab Logistics)`
            : g.isAddon
              ? `${sheet.vendorName} (Cab — ${g.addonPoolName})`
              : `${sheet.vendorName} (Cab Logistics — Core Package)`;
          const poolCharged = g.isAddon ? 0 : (Number(sheet.chargedAmount) || 0);
          const existing = b.vendors.find(v => v.id === vId);
          if (existing) {
            existing.cabSheetId = sheet.id;
            existing.name = displayName;
            existing.location = isl;
            existing.checkIn = g.firstDate;
            existing.chargedAmount = poolCharged;
            existing.totalCost = g.totalCost;
            existing.billingScope = g.isAddon ? 'addon' : 'package';
            existing.addonPoolId = g.addonPoolId;
            existing.addonPoolName = g.addonPoolName;
            existing.balanceDueDate = sheet.dueBy || existing.balanceDueDate;
            existing.nightsOrRoute = routeLabel;
            if (sheet.status === 'cleared' || (Number(existing.paidAmount) || 0) >= existing.totalCost) {
              existing.status = 'settled';
            } else {
              existing.status = 'balance_due';
            }
          } else {
            b.vendors.push({
              id: vId,
              cabSheetId: sheet.id,
              type: 'cab',
              name: displayName,
              email: 'vendor@cabs.com',
              location: isl,
              checkIn: g.firstDate,
              nightsOrRoute: routeLabel,
              chargedAmount: poolCharged,
              totalCost: g.totalCost,
              paidAmount: sheet.status === 'cleared' ? g.totalCost : 0,
              status: sheet.status === 'cleared' ? 'settled' : 'balance_due',
              advanceDueDate: TODAY,
              balanceDueDate: sheet.dueBy || addDays(TODAY, 3),
              confRef: sheet.id,
              billingScope: g.isAddon ? 'addon' : 'package',
              addonPoolId: g.addonPoolId,
              addonPoolName: g.addonPoolName
            });
          }
        });

        // Remove stale unpaid lines for this sheet if duties were re-tagged (never drop paid lines)
        b.vendors = b.vendors.filter(v => {
          if (v.cabSheetId !== sheet.id) return true;
          if (expectedIds.has(v.id)) return true;
          return (Number(v.paidAmount) || 0) > 0;
        });

        // Keep sheet.status in sync when all split vendor lines are paid
        const sheetVendors = b.vendors.filter(v => v.cabSheetId === sheet.id);
        if (sheetVendors.length && sheetVendors.every(v => (Number(v.paidAmount) || 0) >= (Number(v.totalCost) || 0))) {
          sheet.status = 'cleared';
        }
      });
    }

    function parseTime12hToMinutes(raw) {
      const s = formatTime12h(raw);
      if (!s) return 9999;
      const m = s.match(/^(\d{2}):(\d{2})\s+(AM|PM)$/i);
      if (!m) return 9998;
      let h = parseInt(m[1], 10);
      const min = parseInt(m[2], 10);
      const ap = m[3].toUpperCase();
      if (ap === 'AM') {
        if (h === 12) h = 0;
      } else {
        if (h !== 12) h += 12;
      }
      return h * 60 + min;
    }

    function getDailyCabMovements(dateStr, vendorFilter = 'all', islandFilter = 'all') {
      const bookingsById = new Map((state.bookings || []).map(b => [b.id, b]));
      const rows = [];
      (state.cabSheets || []).forEach(sheet => {
        if (!sheet) return;
        const bk = bookingsById.get(sheet.bookingId);
        if (bk && bk.status === 'cancelled') return;
        const island = sheet.island || 'Port Blair';
        if (vendorFilter !== 'all' && (sheet.vendorName || '') !== vendorFilter) return;
        if (islandFilter !== 'all' && island !== islandFilter) return;
        (sheet.duties || []).forEach(d => {
          if (!d || d.date !== dateStr) return;
          const timeFormatted = formatTime12h(d.pickupTime || '');
          rows.push({
            sheetId: sheet.id,
            bookingId: sheet.bookingId || '',
            vendorName: sheet.vendorName || 'Unassigned',
            island,
            clientName: sheet.clientName || (bk ? bk.clientName : 'Guest'),
            clientPhone: (bk && bk.clientPhone && bk.clientPhone !== 'N/A') ? bk.clientPhone : '',
            pax: (bk && bk.pax && bk.pax !== 'Legacy Pkg') ? bk.pax : '',
            pickupTime: timeFormatted,
            sortMin: parseTime12hToMinutes(timeFormatted),
            route: d.route || '',
            vehicle: d.vehicle || '',
            driverInfo: sheet.driverInfo || '',
            isAdditional: Boolean(d.isAdditional)
          });
        });
      });
      rows.sort((a, b) => {
        if (a.sortMin !== b.sortMin) return a.sortMin - b.sortMin;
        if (a.vendorName !== b.vendorName) return a.vendorName.localeCompare(b.vendorName);
        return a.clientName.localeCompare(b.clientName);
      });
      return rows;
    }

    function renderDailyCabMovement() {
      const dateInp = document.getElementById('dailyCabDate');
      const vSel = document.getElementById('dailyCabVendorFilter');
      const iSel = document.getElementById('dailyCabIslandFilter');
      const wrap = document.getElementById('dailyCabMovementWrap');
      const badge = document.getElementById('dailyCabCountBadge');
      if (!dateInp || !vSel || !iSel || !wrap) return;

      if (!dateInp.value) dateInp.value = TODAY;
      const selectedVendor = vSel.value || 'all';
      const vendors = Array.from(new Set((state.cabSheets || []).map(c => c.vendorName).filter(Boolean))).sort((a, b) => a.localeCompare(b));
      vSel.innerHTML = '<option value="all">All Vendors</option>' + vendors.map(v => `<option value="${escapeAttr(v)}">${escapeAttr(v)}</option>`).join('');
      vSel.value = vendors.includes(selectedVendor) ? selectedVendor : 'all';

      const rows = getDailyCabMovements(dateInp.value, vSel.value, iSel.value);
      if (badge) badge.textContent = `${rows.length} movement${rows.length === 1 ? '' : 's'}`;

      if (!rows.length) {
        wrap.innerHTML = `<div class="p-6 text-center text-xs sm:text-sm text-slate-500">No cab movements scheduled for <b>${formatDateShort(dateInp.value)}</b> with the current filters.</div>`;
        return;
      }

      const showVendorCol = vSel.value === 'all';
      wrap.innerHTML = `
        <table class="min-w-full divide-y divide-slate-200 text-xs">
          <thead class="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] font-bold">
            <tr>
              <th class="px-3 py-2.5 text-left w-8">#</th>
              <th class="px-3 py-2.5 text-left whitespace-nowrap">Pickup Time</th>
              <th class="px-3 py-2.5 text-left">Guest</th>
              <th class="px-3 py-2.5 text-left">Route / Service</th>
              <th class="px-3 py-2.5 text-left whitespace-nowrap">Vehicle</th>
              ${showVendorCol ? '<th class="px-3 py-2.5 text-left whitespace-nowrap">Vendor / Island</th>' : '<th class="px-3 py-2.5 text-left whitespace-nowrap">Island</th>'}
              <th class="px-3 py-2.5 text-left whitespace-nowrap">Driver</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 bg-white">
            ${rows.map((r, idx) => `
              <tr class="hover:bg-slate-50/70">
                <td class="px-3 py-2.5 font-semibold text-slate-400">${idx + 1}</td>
                <td class="px-3 py-2.5 font-bold text-slate-900 whitespace-nowrap">${r.pickupTime ? escapeAttr(r.pickupTime) : '<span class="text-slate-400 font-normal">TBD</span>'}</td>
                <td class="px-3 py-2.5">
                  <div class="font-semibold text-slate-900">${escapeAttr(r.clientName)}</div>
                  <div class="text-[11px] text-slate-500">${escapeAttr(r.bookingId)}${r.pax ? ' • ' + escapeAttr(r.pax) : ''}${r.clientPhone ? ' • ' + escapeAttr(r.clientPhone) : ''}</div>
                </td>
                <td class="px-3 py-2.5 text-slate-700">${escapeAttr(r.route)}${r.isAdditional ? ' <span class="ml-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">Extra</span>' : ''}</td>
                <td class="px-3 py-2.5 text-slate-700 whitespace-nowrap">${escapeAttr(r.vehicle)}</td>
                <td class="px-3 py-2.5 whitespace-nowrap">
                  ${showVendorCol ? `<div class="font-semibold text-slate-800">${escapeAttr(r.vendorName)}</div><div class="text-[11px] text-slate-500">${escapeAttr(r.island)}</div>` : `<span class="text-slate-700">${escapeAttr(r.island)}</span>`}
                </td>
                <td class="px-3 py-2.5 text-slate-600 whitespace-nowrap">${r.driverInfo ? escapeAttr(r.driverInfo) : '<span class="text-slate-300">—</span>'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    }

    function buildDailyCabWhatsAppText(dateStr, vendorFilter, islandFilter, rows) {
      const titleVendor = vendorFilter === 'all' ? 'All Vendors' : vendorFilter;
      const titleIsland = islandFilter === 'all' ? 'All Islands' : islandFilter;
      const header = `*TryTrabby Daily Cab Movement Sheet*\nDate: *${formatDateShort(dateStr)}*\nVendor: *${titleVendor}* | Island: *${titleIsland}*\nTotal Movements: *${rows.length}*`;
      const byVendor = new Map();
      rows.forEach(r => {
        if (!byVendor.has(r.vendorName)) byVendor.set(r.vendorName, []);
        byVendor.get(r.vendorName).push(r);
      });
      const sections = [];
      byVendor.forEach((items, vName) => {
        const lines = items.map((r, i) => {
          const t = r.pickupTime || 'Time TBD';
          const guestMeta = [r.pax, r.clientPhone].filter(Boolean).join(', ');
          return `${i + 1}. *${t}* — *${r.clientName}*${guestMeta ? ' (' + guestMeta + ')' : ''}\n   Route: ${r.route}${r.isAdditional ? ' [Extra]' : ''}\n   Vehicle: ${r.vehicle} | ${r.island}${r.driverInfo ? ' | Driver: ' + r.driverInfo : ''}`;
        }).join('\n');
        sections.push((vendorFilter === 'all' ? `\n*--- ${vName} ---*\n` : '\n') + lines);
      });
      return header + '\n' + sections.join('\n');
    }

    function downloadDailyCabCsv() {
      const dateStr = document.getElementById('dailyCabDate')?.value || TODAY;
      const vFilter = document.getElementById('dailyCabVendorFilter')?.value || 'all';
      const iFilter = document.getElementById('dailyCabIslandFilter')?.value || 'all';
      const rows = getDailyCabMovements(dateStr, vFilter, iFilter);
      if (!rows.length) { showToast('No cab movements to export for this date.'); return; }
      const escCsv = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const header = ['#', 'Date', 'Pickup Time', 'Vendor', 'Island', 'Booking ID', 'Guest Name', 'Pax', 'Phone', 'Route / Service', 'Vehicle', 'Driver / Notes', 'Type'];
      const body = rows.map((r, i) => [
        i + 1, formatDateShort(dateStr), r.pickupTime || 'TBD', r.vendorName, r.island,
        r.bookingId, r.clientName, r.pax, r.clientPhone, r.route, r.vehicle, r.driverInfo,
        r.isAdditional ? 'Extra' : 'Scheduled'
      ].map(escCsv).join(','));
      const csv = '\uFEFF' + [header.map(escCsv).join(','), ...body].join('\n');
      const slugV = vFilter === 'all' ? 'All_Vendors' : vFilter.replace(/[^A-Za-z0-9]+/g, '_');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `TryTrabby_Cab_Movements_${dateStr}_${slugV}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast(`Downloaded CSV (${rows.length} movements)`);
    }

    function printDailyCabSheet() {
      const dateStr = document.getElementById('dailyCabDate')?.value || TODAY;
      const vFilter = document.getElementById('dailyCabVendorFilter')?.value || 'all';
      const iFilter = document.getElementById('dailyCabIslandFilter')?.value || 'all';
      const rows = getDailyCabMovements(dateStr, vFilter, iFilter);
      if (!rows.length) { showToast('No cab movements to print for this date.'); return; }
      const titleVendor = vFilter === 'all' ? 'All Vendors' : vFilter;
      const titleIsland = iFilter === 'all' ? 'All Islands' : iFilter;
      const logoSrc = document.getElementById('appBrandLogo')?.src || '';
      const tableRows = rows.map((r, i) => `
        <tr>
          <td>${i + 1}</td>
          <td style="font-weight:700;white-space:nowrap;">${escapeAttr(r.pickupTime || 'TBD')}</td>
          <td><strong>${escapeAttr(r.clientName)}</strong><br><span style="color:#64748b;font-size:11px;">${escapeAttr(r.bookingId)}${r.pax ? ' • ' + escapeAttr(r.pax) : ''}${r.clientPhone ? ' • ' + escapeAttr(r.clientPhone) : ''}</span></td>
          <td>${escapeAttr(r.route)}${r.isAdditional ? ' <strong>[Extra]</strong>' : ''}</td>
          <td style="white-space:nowrap;">${escapeAttr(r.vehicle)}</td>
          <td style="white-space:nowrap;">${escapeAttr(vFilter === 'all' ? r.vendorName + ' (' + r.island + ')' : r.island)}</td>
          <td>${escapeAttr(r.driverInfo || '—')}</td>
        </tr>`).join('');
      const docHtml = `<!doctype html><html><head><meta charset="utf-8"><title>TryTrabby Daily Cab Sheet - ${dateStr}</title>
        <style>
          body{font-family:Inter,Arial,sans-serif;color:#0f172a;margin:24px;font-size:12px;}
          .hdr{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0f172a;padding-bottom:12px;margin-bottom:16px;}
          .brand{display:flex;align-items:center;gap:10px;}
          .brand img{height:38px;width:auto;}
          h1{margin:0;font-size:18px;}
          .meta{text-align:right;font-size:12px;color:#334155;}
          table{width:100%;border-collapse:collapse;margin-top:8px;}
          th,td{border:1px solid #cbd5e1;padding:7px 8px;text-align:left;vertical-align:top;}
          th{background:#f1f5f9;font-size:10px;text-transform:uppercase;letter-spacing:.04em;color:#475569;}
          .footer{margin-top:16px;font-size:10px;color:#64748b;display:flex;justify-content:space-between;}
          .noprint{margin-bottom:14px;display:flex;justify-content:flex-end;gap:8px;}
          @media print{.noprint{display:none;}body{margin:12px;}}
        </style></head><body>
        <div class="noprint"><button onclick="window.print()" style="padding:7px 14px;background:#0f172a;color:#fff;border:none;border-radius:6px;font-weight:600;cursor:pointer;">Print / Save PDF</button></div>
        <div class="hdr">
          <div class="brand">${logoSrc ? `<img src="${logoSrc}" alt="TryTrabby">` : ''}<div><h1>Daily Cab Movement Sheet</h1><div style="color:#475569;font-size:11px;">TryTrabby SalesOps • Andaman &amp; Nicobar Islands</div></div></div>
          <div class="meta"><div><strong>Date:</strong> ${escapeAttr(formatDateShort(dateStr))}</div><div><strong>Vendor:</strong> ${escapeAttr(titleVendor)} | <strong>Island:</strong> ${escapeAttr(titleIsland)}</div><div><strong>Total Movements:</strong> ${rows.length}</div></div>
        </div>
        <table><thead><tr><th>#</th><th>Time</th><th>Guest</th><th>Route / Service</th><th>Vehicle</th><th>${vFilter === 'all' ? 'Vendor / Island' : 'Island'}</th><th>Driver / Notes</th></tr></thead><tbody>${tableRows}</tbody></table>
        <div class="footer"><span>Generated from TryTrabby SalesOps</span><span>Please confirm driver &amp; vehicle details for each pickup.</span></div>
        </body></html>`;

      const win = window.open('', '_blank');
      if (win) {
        win.document.open();
        win.document.write(docHtml);
        win.document.close();
        setTimeout(() => { try { win.focus(); win.print(); } catch (e) { console.warn('SalesOps:', e?.message || e); } }, 250);
      } else {
        const slugV = vFilter === 'all' ? 'All_Vendors' : vFilter.replace(/[^A-Za-z0-9]+/g, '_');
        const blob = new Blob([docHtml], { type: 'text/html;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `TryTrabby_Cab_Movements_${dateStr}_${slugV}.html`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast('Pop-up blocked — downloaded printable HTML sheet instead.');
      }
    }

    function copyDailyCabWhatsApp() {
      const dateStr = document.getElementById('dailyCabDate')?.value || TODAY;
      const vFilter = document.getElementById('dailyCabVendorFilter')?.value || 'all';
      const iFilter = document.getElementById('dailyCabIslandFilter')?.value || 'all';
      const rows = getDailyCabMovements(dateStr, vFilter, iFilter);
      if (!rows.length) { showToast('No cab movements to copy for this date.'); return; }
      const text = buildDailyCabWhatsAppText(dateStr, vFilter, iFilter, rows);
      copyTextSafely(text);
      showToast(`Copied WhatsApp sheet (${rows.length} movements)!`);
    }

    function renderCabs() {
      renderDailyCabMovement();
      const hid = document.getElementById('cabBookingSelect');
      const inp = document.getElementById('cabBookingSearch');
      if (hid && !hid.value && state.bookings[0]) {
        hid.value = state.bookings[0].id;
        if (inp) inp.value = `${state.bookings[0].id} — ${state.bookings[0].clientName}`;
      }
      refreshCabDutyPoolDropdowns();

      const pendingCnt = state.cabSheets.filter(c => c.status === 'sent_for_payment').length;
      document.getElementById('badgeCabPending').textContent = String(pendingCnt);
      document.getElementById('mobBadgeCabs').textContent = String(pendingCnt);

      // Populate Vendor dropdown dynamically while preserving selection
      const vSel = document.getElementById('cabVendorFilter');
      if (vSel) {
        const prevV = vSel.value || 'all';
        const vendors = Array.from(new Set((state.cabSheets || []).map(c => (c.vendorName || '').trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b));
        vSel.innerHTML = '<option value="all">All Vendors</option>' + vendors.map(v => `<option value="${escapeAttr(v)}">${escapeAttr(v)}</option>`).join('');
        vSel.value = vendors.includes(prevV) ? prevV : 'all';
      }

      const q = (document.getElementById('cabSearchInput')?.value || '').trim().toLowerCase();
      const f = document.getElementById('cabStatusFilter')?.value || 'all';
      const islFilter = document.getElementById('cabIslandFilter')?.value || 'all';
      const vendFilter = document.getElementById('cabVendorFilter')?.value || 'all';
      const sortBy = document.getElementById('cabSortSelect')?.value || 'newest';
      const nowIso = new Date().toISOString().slice(0, 10);

      let rows = (state.cabSheets || []).filter(c => {
        const isExpired = Boolean(c.expiresAt && String(c.expiresAt).slice(0, 10) < nowIso);
        const matchStatus =
          f === 'all' ? true :
          f === 'locked' ? Boolean(c.isLocked) :
          f === 'expired' ? isExpired :
          c.status === f;
        const matchIsl = islFilter === 'all' || (c.island || 'Port Blair') === islFilter;
        const matchVend = vendFilter === 'all' || (c.vendorName || '').trim() === vendFilter;
        const matchRange = !GLOBAL_RANGE.isRange || (c.duties || []).some(d => d.date >= GLOBAL_RANGE.from && d.date <= GLOBAL_RANGE.to);
        const matchQ = !q || [
          c.id, c.bookingId, c.clientName, c.vendorName, c.island, c.driverInfo,
          ...(c.duties || []).map(d => `${d.route || ''} ${d.vehicle || ''} ${d.date || ''}`)
        ].join(' ').toLowerCase().includes(q);
        return matchStatus && matchIsl && matchVend && matchRange && matchQ;
      });

      const firstDutyDate = (c) => {
        const ds = (c.duties || []).map(d => d.date).filter(Boolean).sort();
        return ds[0] || '9999-12-31';
      };
      if (sortBy === 'duty_asc') {
        rows = rows.slice().sort((a, b) => firstDutyDate(a).localeCompare(firstDutyDate(b)));
      } else if (sortBy === 'cost_desc') {
        rows = rows.slice().sort((a, b) => (Number(b.totalCost) || 0) - (Number(a.totalCost) || 0));
      } else if (sortBy === 'guest_asc') {
        rows = rows.slice().sort((a, b) => String(a.clientName || '').localeCompare(String(b.clientName || '')));
      }

      const cntEl = document.getElementById('cabResultCount');
      if (cntEl) cntEl.textContent = `${rows.length}/${(state.cabSheets || []).length}`;
      const clearBtn = document.getElementById('btnCabClearFilters');
      const hasActiveFilter = Boolean(q) || f !== 'all' || islFilter !== 'all' || vendFilter !== 'all' || sortBy !== 'newest';
      if (clearBtn) clearBtn.classList.toggle('hidden', !hasActiveFilter);

      const list = document.getElementById('cabSheetsList');
      if (!rows.length) {
        list.innerHTML = '<div class="p-8 text-center text-sm text-slate-500">No cab duty sheets match your search or filters.</div>';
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
              ${(() => {
                const counts = new Map();
                (c.duties || []).forEach(d => {
                  const k = (d && d.billingScope === 'addon' && d.addonPoolId) ? ('addon:' + (d.addonPoolName || 'Add-On')) : 'pkg';
                  counts.set(k, (counts.get(k) || 0) + 1);
                });
                const hasAddon = [...counts.keys()].some(k => k.startsWith('addon:'));
                if (!hasAddon) return '';
                const chips = [];
                if (counts.has('pkg')) chips.push(`<span class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">${counts.get('pkg')} Core Pkg</span>`);
                counts.forEach((cnt, k) => {
                  if (k.startsWith('addon:')) {
                    chips.push(`<span class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-900 border border-amber-300">${cnt} Add-On: ${escapeHtml(k.slice(6))}</span>`);
                  }
                });
                return `<div class="flex flex-wrap items-center gap-1.5 mt-1">${chips.join('')}</div>`;
              })()}
              ${c.dueBy && c.status === 'sent_for_payment' ? `<p class="text-xs font-semibold text-rose-600 mt-0.5">Clearance Due By: ${formatDateShort(c.dueBy)} (3-Day SLA)</p>` : ''}
            </div>
            <div class="text-right">
              ${(Number(c.chargedAmount) || 0) > 0 ? `<div class="text-[11px] font-semibold text-brand-700">Charged: ${formatINR(c.chargedAmount)}</div>` : ''}
              <div class="text-[11px] text-slate-500">Vendor Bill</div>
              <div class="text-base font-bold text-slate-900">${formatINR(c.totalCost)}</div>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2 pt-1">
            <button type="button" data-action="cab-edit-sheet" data-cab-id="${c.id}" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-50 hover:bg-brand-100 text-brand-700 border border-brand-200 text-xs font-semibold">
              <i data-lucide="pencil" class="w-3.5 h-3.5"></i> Edit Sheet
            </button>
            <button type="button" data-action="cab-open-portal" data-cab-id="${c.id}" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold">
              <i data-lucide="external-link" class="w-3.5 h-3.5"></i> Open Vendor Form
            </button>
            <button type="button" data-action="cab-copy-link" data-cab-id="${c.id}" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs font-semibold">
              <i data-lucide="copy" class="w-3.5 h-3.5"></i> Copy Form Link
            </button>
            ${(currentUser?.canEditOps || currentUser?.role === 'super_admin') ? `
              <button type="button" data-action="cab-delete" data-cab-id="${c.id}" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg ${pendingDeleteCabId === c.id ? 'bg-rose-600 text-white border-rose-600' : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200'} border text-xs font-semibold transition">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i> ${pendingDeleteCabId === c.id ? 'Confirm Delete?' : 'Delete'}
              </button>
            ` : ''}
            ${c.status === 'sent_for_payment' ? `<button type="button" data-action="cab-clear-pay" data-cab-id="${c.id}" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">Verify &amp; Clear Payment</button>` : ''}
          </div>
        </div>
      `).join('');
      if (typeof enhanceCabCards === 'function') enhanceCabCards();
      if (window.lucide && typeof window.lucide.createIcons === 'function') { try { window.lucide.createIcons(); } catch (e) {} }
    }

    function renderAll() {
      syncCabSheetsToVendors();
      renderRadar();
      renderPipeline();
      renderCabs();
      renderAccounting();
      if (typeof renderDataSafetyAndControls === 'function') renderDataSafetyAndControls();
      if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } };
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
      const targetId = pipelineMode === 'cancelled' ? 'cancelledFiltersPanel' : 'pipelineFiltersPanel';
      document.getElementById(targetId)?.classList.toggle('hidden');
    });
    document.getElementById('btnToggleRadarFilters').addEventListener('click', () => {
      document.getElementById('radarFiltersPanel').classList.toggle('hidden');
    });




    ['radarFilterSelect', 'radarTypeFilter', 'radarIslandFilter', 'radarSortSelect'].forEach(id => {
      document.getElementById(id).addEventListener('change', () => { renderRadar(); if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } }; });
    });
    document.getElementById('radarSearchInput').addEventListener('input', () => { renderRadar(); if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } }; });
    document.getElementById('btnClearRadarFilters').addEventListener('click', () => {
      document.getElementById('radarSearchInput').value = '';
      document.getElementById('radarFilterSelect').value = 'all';
      document.getElementById('radarTypeFilter').value = 'all';
      document.getElementById('radarIslandFilter').value = 'all';
      document.getElementById('radarSortSelect').value = 'urgency';
      renderRadar();
      if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } };
    });

    document.querySelectorAll('.kpi-card').forEach(card => {
      card.addEventListener('click', () => {
        const sel = document.getElementById('radarFilterSelect');
        const key = card.dataset.kpiFilter;
        sel.value = sel.value === key ? 'all' : key;
        renderRadar();
        if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } };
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
      } catch (err) { console.warn('SalesOps:', err?.message || err); }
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
      if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } };
      showToast('WhatsApp Ops Digest ready & copied!');
    });

    document.getElementById('btnCopyDigestModal').addEventListener('click', () => {
      const ta = document.getElementById('digestTextarea');
      copyTextSafely(ta.value, ta);
      showToast('Digest copied to clipboard!');
    });

    document.getElementById('pipelineSearch').addEventListener('input', renderPipeline);
    ['pipelineStatusFilter', 'pipelineTypeFilter', 'pipelineIslandFilter', 'pipelineClientFilter', 'cancelRecoveryFilter', 'cancelClientEligFilter', 'cancelServiceFilter', 'cancelIslandFilter'].forEach(id => {
      document.getElementById(id)?.addEventListener('change', () => { renderPipeline(); if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } }; });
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
      if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } };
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
          } else {
            document.getElementById('ledgerTypeFilter').value = 'all';
            document.getElementById('ledgerDateScope').value = 'all';
          }
        }
        renderAccounting();
        if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } };
      });
    });
    document.getElementById('ledgerTypeFilter').addEventListener('change', renderAccounting);
    document.getElementById('ledgerDateScope').addEventListener('change', renderAccounting);
    document.getElementById('btnExportCsv').addEventListener('click', exportLedgerCsv);
    document.getElementById('btnDownloadVendorReport').addEventListener('click', () => downloadVendorReportCsv());
    ['reportCategorySelect', 'reportVendorSelect', 'reportDateFrom', 'reportDateTo'].forEach(id => {
      document.getElementById(id).addEventListener('change', () => { renderVendorReport(); if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } }; });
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
      else if (action === 'delete-booking') {
        if (currentUser?.role !== 'super_admin') { showToast('Only Super Admin can delete a package.'); return; }
        const targetId = btn.dataset.booking;
        if (!targetId) return;
        if (pendingDeleteBookingId === targetId) {
          deleteBookingPermanent(targetId);
        } else {
          pendingDeleteBookingId = targetId;
          renderPipeline();
          setTimeout(() => {
            if (pendingDeleteBookingId === targetId) {
              pendingDeleteBookingId = null;
              renderPipeline();
            }
          }, 4000);
        }
      }
      else if (action === 'reverse-receipt') {
        if (currentUser?.role !== 'super_admin') { showToast('Only Super Admin can reverse client receipts.'); return; }
        const txnId = btn.dataset.txnId;
        if (!txnId) return;
        if (pendingReverseReceiptId === txnId) {
          reverseClientReceipt(txnId);
        } else {
          pendingReverseReceiptId = txnId;
          renderAccounting();
        }
      }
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
        if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } };
        showToast(`Group WhatsApp message ready for ${b.id}!`);
      } else if (action === 'dl-vendor-csv') {
        downloadVendorReportCsv(btn.dataset.vendorName);
      } else if (action === 'edit-in-sales') {
        switchTab('sales');
        loadBookingIntoSalesForm(bId);
      } else if (action === 'cancel-trip') {
        openCancelTripModal(bId);
      } else if (action === 'create-pool') {
        const b = state.bookings.find(x => x.id === bId);
        if (!b) return;
        modalContext = { bookingId: bId, vendorId: null, payStage: null };
        document.getElementById('createPoolBookingLabel').textContent = `${b.id} • ${b.clientName} (${b.packageTitle})`;
        document.getElementById('formCreatePool').reset();
        document.getElementById('cpDate').value = TODAY;
        document.getElementById('cpAmount').value = '0';
        const cpSel = document.getElementById('cpPoolSelect');
        populatePoolDropdown(cpSel, b);
        const targetPoolId = btn.dataset.pool || '__new__';
        if (targetPoolId !== '__new__' && [...cpSel.options].some(o => o.value === targetPoolId)) {
          cpSel.value = targetPoolId;
        }
        document.getElementById('cpNewPoolNameWrap').classList.toggle('hidden', cpSel.value !== '__new__');
        document.getElementById('modalCreatePool').classList.remove('hidden');
      } else if (action === 'add-ontrip') {
        const b = state.bookings.find(x => x.id === bId);
        if (!b) return;
        modalContext = { bookingId: bId, vendorId: null, payStage: null };
        document.getElementById('onTripBookingLabel').textContent = `${b.id} • ${b.clientName} (${b.packageTitle})`;
        document.getElementById('formOnTrip').reset();
        const otChg = document.getElementById('onTripCharged');
        if (otChg) { otChg.readOnly = false; otChg.classList.remove('bg-slate-100', 'text-slate-500'); }
        document.getElementById('onTripDate').value = TODAY;
        document.getElementById('onTripPayFields').classList.add('hidden');
        document.getElementById('onTripPaidBy').value = 'company';
        document.getElementById('onTripCompanyFields').classList.remove('hidden');
        document.getElementById('onTripOpsFields').classList.add('hidden');
        document.getElementById('onTripOpsName').value = currentUser?.name || '';
        document.getElementById('onTripOpsName').required = false;
        const otMode = document.getElementById('onTripPayMode');
        const clientRecIn = b.receivedIn || 'Savings Account';
        if (clientRecIn !== 'Current Account') {
          otMode.innerHTML = '<option value="Savings Account">Savings Account</option><option value="Cash">Cash</option>';
        } else {
          otMode.innerHTML = '<option value="Savings Account">Savings Account</option><option value="Current Account">Current Account</option><option value="Cash">Cash</option>';
        }
        populatePoolDropdown(document.getElementById('onTripPoolSelect'), b);
        document.getElementById('onTripNewPoolName')?.classList.remove('hidden');
        const _otCabSel = document.getElementById('onTripCabSheetSelect');
        if (_otCabSel) {
          const _bSheets = (state.cabSheets || []).filter(s => s.bookingId === b.id);
          _otCabSel.innerHTML = '<option value="__new__">+ New Cab Vendor Sheet</option>' +
            _bSheets.map(s => `<option value="${escapeAttr(s.id)}">${escapeHtml(s.id)} • ${escapeHtml(s.vendorName)} (${escapeHtml(s.island || 'PB')})</option>`).join('');
        }
        if (typeof syncOnTripCabLinkUI === 'function') syncOnTripCabLinkUI();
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
        document.getElementById('editVendorCharged').value = v.chargedAmount ?? 0;
        document.getElementById('editVendorCost').value = v.totalCost;
        document.getElementById('editVendorBalDate').value = v.type === 'ferry' ? v.advanceDueDate : addDays(v.checkIn, -1);
        document.getElementById('editVendorDate').onchange = ev => {
          document.getElementById('editVendorBalDate').value = v.type === 'ferry' ? v.advanceDueDate : addDays(ev.target.value, -1);
        };
        if (typeof window.injectEditVendorStructuredFields === 'function') window.injectEditVendorStructuredFields();
        if (document.getElementById('evVessel')) document.getElementById('evVessel').value = v.vessel || '';
        if (document.getElementById('evPnr')) document.getElementById('evPnr').value = v.pnr || '';
        if (document.getElementById('evSlot')) document.getElementById('evSlot').value = v.slot || '';
        if (document.getElementById('evRoomCategory')) document.getElementById('evRoomCategory').value = v.roomCategory || '';
        if (document.getElementById('evMealPlan')) document.getElementById('evMealPlan').value = v.mealPlan || '';
        if (document.getElementById('evIsDelayed')) document.getElementById('evIsDelayed').checked = Boolean(v.isDelayed);
        pendingReverseTxnKey = null;
        renderEditVendorPayments(b, v);
        document.getElementById('modalEditVendor').classList.remove('hidden');
      } else if (action === 'cab-edit-sheet') { loadCabSheetIntoForm(btn.dataset.cabId); return; }
      if (action === 'cab-open-portal') {
        openCabPortalModal(btn.dataset.cabId);
      } else if (action === 'cab-copy-link') {
        const sheet = state.cabSheets.find(x => x.id === btn.dataset.cabId);
        if (sheet) openShareCabModal(sheet);
      } else if (action === 'cab-delete') {
        const cabId = btn.dataset.cabId;
        const sheet = state.cabSheets.find(x => x.id === cabId);
        if (!sheet) return;
        if (pendingDeleteCabId !== cabId) {
          // Reset any previously armed delete button without re-rendering the whole list
          if (pendingDeleteCabId) {
            const prevBtn = document.querySelector(`[data-action="cab-delete"][data-cab-id="${pendingDeleteCabId}"]`);
            if (prevBtn) {
              prevBtn.classList.remove('bg-rose-600', 'text-white', 'border-rose-600');
              prevBtn.classList.add('bg-rose-50', 'hover:bg-rose-100', 'text-rose-700', 'border-rose-200');
              const lbl = prevBtn.lastChild;
              if (lbl && lbl.nodeType === 3) lbl.textContent = ' Delete';
            }
          }
          pendingDeleteCabId = cabId;
          btn.classList.remove('bg-rose-50', 'hover:bg-rose-100', 'text-rose-700', 'border-rose-200');
          btn.classList.add('bg-rose-600', 'text-white', 'border-rose-600');
          const lbl = btn.lastChild;
          if (lbl && lbl.nodeType === 3) lbl.textContent = ' Confirm Delete?';
          setTimeout(() => {
            if (pendingDeleteCabId === cabId) {
              pendingDeleteCabId = null;
              const armedBtn = document.querySelector(`[data-action="cab-delete"][data-cab-id="${cabId}"]`);
              if (armedBtn) {
                armedBtn.classList.remove('bg-rose-600', 'text-white', 'border-rose-600');
                armedBtn.classList.add('bg-rose-50', 'hover:bg-rose-100', 'text-rose-700', 'border-rose-200');
                const l = armedBtn.lastChild;
                if (l && l.nodeType === 3) l.textContent = ' Delete';
              }
            }
          }, 4000);
          return;
        }
        pendingDeleteCabId = null;
        // Optimistic instant DOM removal
        const cardEl = btn.closest('.p-4');
        if (cardEl) cardEl.remove();
        state.cabSheets = (state.cabSheets || []).filter(x => x.id !== cabId);
        state.deletedCabIds = Array.from(new Set([...(state.deletedCabIds || []), cabId]));
        recordAudit('Cab Sheet Deleted', `Deleted cab sheet ${cabId} (${sheet.vendorName || 'Cab'})`, sheet.bookingId || '');
        const parentB = (state.bookings || []).find(b => b.id === sheet.bookingId);
        if (parentB) {
          parentB.vendors = (parentB.vendors || []).filter(v => v.cabSheetId !== cabId);
          if (sheet.sellingApplied && (Number(sheet.chargedAmount) || 0) > 0) {
            parentB.sellingPrice = Math.max(0, (Number(parentB.sellingPrice) || 0) - Number(sheet.chargedAmount));
          }
        }
        const pendingCnt = state.cabSheets.filter(c => c.status === 'sent_for_payment').length;
        document.getElementById('badgeCabPending').textContent = String(pendingCnt);
        document.getElementById('mobBadgeCabs').textContent = String(pendingCnt);
        if (state.cabSheets.length === 0) {
          const listEl = document.getElementById('cabSheetsList');
          if (listEl) listEl.innerHTML = '<div class="p-8 text-center text-sm text-slate-500">No cab duty sheets for this filter.</div>';
        }
        showToast(`Deleted cab sheet ${cabId}`);
        // Defer cloud sync & off-screen tab re-renders so UI responds in 0ms
        setTimeout(() => {
          if (sbClient) {
            try { sbClient.from('trytrabby_cab_forms').delete().eq('id', cabId).then(() => {}, () => {}); } catch (err) { console.warn('SalesOps:', err?.message || err); }
          }
          saveState();
          syncCabSheetsToVendors();
          renderRadar();
          renderPipeline();
          renderAccounting();
        }, 0);
      } else if (action === 'cab-clear-pay') {
        const sheet = state.cabSheets.find(x => x.id === btn.dataset.cabId);
        if (!sheet) return;
        syncCabSheetsToVendors();
        const b = state.bookings.find(x => x.id === sheet.bookingId);
        if (b) {
          const lines = b.vendors.filter(x => x.cabSheetId === sheet.id);
          const v = lines.find(x => (Number(x.paidAmount) || 0) < (Number(x.totalCost) || 0)) || lines[0];
          if (v) openPayVendorModal(b.id, v.id, 'balance');
        }
      } else if (action === 'petty-submit') {
        const p = (state.pettyExpenses || []).find(x => x.id === btn.dataset.pettyId);
        if (p) {
          p.status = 'claimed';
          p.submittedAt = TODAY;
          p.dueBy = addDays(TODAY, 2);
          saveState();
          renderAll();
          showToast(`Submitted ${p.id} for refund! Due by ${formatDateShort(p.dueBy)} (2-Day SLA).`);
        }
      } else if (action === 'petty-clear') {
        const p = (state.pettyExpenses || []).find(x => x.id === btn.dataset.pettyId);
        if (!p) return;
        activePettyClearId = p.id;
        document.getElementById('clearPettySummary').innerHTML = `
          <div class="font-bold text-slate-900">${p.category} — ${formatINR(p.amount)}</div>
          <div>Ops Executive: <b>${escapeHtml(p.opsName)}</b> • Guest: ${p.clientName} (${p.bookingId})</div>
          <div>${p.notes || ''}</div>`;
        document.getElementById('clearPettyDate').value = TODAY;
        document.getElementById('clearPettyRef').value = '';
        document.getElementById('modalClearPetty').classList.remove('hidden');
      } else if (action === 'acct-collect') {
        openClientReceiptModal();
        const b = state.bookings.find(x => x.id === bId);
        if (b) {
          document.getElementById('clientReceiptBooking').value = b.id;
          document.getElementById('clientReceiptBookingSearch').value = `${b.id} — ${b.clientName}`;
          document.getElementById('clientReceiptAmt').value = Math.max(0, b.sellingPrice - b.clientPaid);
          updateClientReceiptGst();
        }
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
• Balance Payable: ${formatINR(due)}${(b.installments || []).some(i => i.status !== 'paid') ? '\n\n*Upcoming Installments:*\n' + b.installments.filter(i => i.status !== 'paid').map(i => `• ${i.label}: ${formatINR(Math.max(0, (i.amount || 0) - (i.paidAmount || 0)))} (Due: ${formatDateShort(i.dueDate)})`).join('\n') : ''}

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
      const qChEl = document.getElementById('quoteChargedAmount');
      if (qChEl && qChEl.value !== '') v.chargedAmount = Number(qChEl.value) || 0;
      v.totalCost = Number(document.getElementById('quoteTotalCost').value);
      v.advanceDueDate = document.getElementById('quoteAdvanceDueDate').value || TODAY;
      if (v.type === 'ferry') v.balanceDueDate = v.advanceDueDate;
      v.confRef = document.getElementById('quoteRefInput').value.trim();
      v.verifiedBy = document.getElementById('verifyOpsName').value.trim() || 'Ops Team';
      v.approvedAt = TODAY;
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
      if (isMonthLocked(pDate)) {
        showToast(`Month ${(pDate || '').slice(0, 7)} is locked. Unlock it in Reports first.`);
        return;
      }
      const mode = document.getElementById('payModeSelect').value;
      const utr = document.getElementById('payUtrInput').value.trim();

      v.paidAmount += amt;
      recordAudit('Vendor Payment', `Paid ${formatINR(amt)} to ${v.name} (${mode}${utr ? ', ' + utr : ''})`, b.id);
      if (v.paidAmount >= v.totalCost) {
        v.status = 'settled';
      } else {
        v.status = 'balance_due';
      }

      const newTxnId = generateId('TXN');
      const appliedCreditId = modalContext.appliedCreditId || (mode === 'Credit Note / Wallet' && utr.startsWith('CREDIT-') ? utr.replace(/^CREDIT-/, '') : null);
      if (appliedCreditId && Array.isArray(state.vendorCredits)) {
        const cr = state.vendorCredits.find(c => c.id === appliedCreditId);
        if (cr) {
          const prevRem = cr.remainingAmount !== undefined ? Number(cr.remainingAmount) : (Number(cr.amount) || 0);
          if (amt > prevRem + 0.01) {
            showToast(`Amount (${formatINR(amt)}) exceeds available credit balance (${formatINR(prevRem)}).`);
            return;
          }
          const nextRem = Math.max(0, prevRem - amt);
          cr.remainingAmount = nextRem;
          cr.status = nextRem <= 0 ? 'used' : 'open';
          cr.usedOnBookingId = b.id;
          cr.usedAt = pDate;
          cr.updatedAt = Date.now();
          recordAudit('Credit Note Applied', `Applied ${formatINR(amt)} from ${cr.vendorName} credit (${cr.id}) onto ${b.id}`, b.id);
        }
      }
      modalContext.appliedCreditId = null;

      state.ledger.unshift({
        id: newTxnId,
        date: pDate,
        type: 'outflow',
        vendorType: v.type,
        bookingId: b.id,
        vendorId: v.id,
        party: v.name,
        description: appliedCreditId
          ? `Credit Note / Wallet Redemption (${v.type === 'ferry' ? 'Ferry' : 'Vendor'})`
          : (v.type === 'hotel' ? (modalContext.payStage === 'advance' ? 'Advance Payment' : 'Pre-Check-in Balance Payment') : 'Full Payment'),
        mode,
        ref: utr,
        amount: amt,
        creditNoteId: appliedCreditId || '',
        fundingSource: (document.getElementById('payFundingSource')?.value || '').startsWith('addon:') ? 'addon_pool' : 'package_pool',
        addonPoolId: (document.getElementById('payFundingSource')?.value || '').startsWith('addon:') ? document.getElementById('payFundingSource').value.slice(6) : '',
        addonPoolName: (() => {
          const val = document.getElementById('payFundingSource')?.value || '';
          if (!val.startsWith('addon:')) return '';
          const pid = val.slice(6);
          return (b.addonPools || []).find(p => p.id === pid)?.name || '';
        })()
      });

      saveState();
      document.getElementById('modalPayVendor').classList.add('hidden');
      renderAll();
      showToast(`Recorded ${formatINR(amt)} payout to ${v.name} & posted to Daily Ledger.`);
    });

    // Client Receipt Form
    document.getElementById('clientReceiptMode').addEventListener('change', updateClientReceiptGst);
    document.getElementById('clientReceiptAmt').addEventListener('input', updateClientReceiptGst);
    document.getElementById('formClientReceipt').addEventListener('submit', e => {
      e.preventDefault();
      const bId = document.getElementById('clientReceiptBooking').value;
      const b = state.bookings.find(x => x.id === bId);
      if (!b) return;
      const net = Number(document.getElementById('clientReceiptAmt').value);
      const dt = document.getElementById('clientReceiptDate').value;
      if (isMonthLocked(dt)) {
        showToast(`Month ${(dt || '').slice(0, 7)} is locked. Unlock it in Reports first.`);
        return;
      }
      const mode = document.getElementById('clientReceiptMode').value;
      const ref = document.getElementById('clientReceiptRef').value.trim();
      const rcScope = document.getElementById('clientReceiptScope')?.value || 'package';
      const rcTaxChoice = document.getElementById('clientReceiptTaxType')?.value || 'auto';
      const isAddonReceipt = rcScope === 'addon';
      const isGst = rcTaxChoice === 'gst' ? true : (rcTaxChoice === 'non_gst' ? false : mode === 'Current Account');
      const netClean = isGst ? Math.round(net / 1.05) : net;
      const gst = isGst ? (net - netClean) : 0;
      const gross = net;

      let addonPoolId = '';
      let addonPoolName = '';
      if (isAddonReceipt) {
        if (!Array.isArray(b.addonPools)) b.addonPools = [];
        const selPool = document.getElementById('clientReceiptPoolSelect')?.value || '__new__';
        if (selPool === '__new__') {
          addonPoolName = (document.getElementById('clientReceiptNewPoolName')?.value || '').trim() || 'On-Trip Add-On';
          addonPoolId = generateId('POOL');
          b.addonPools.push({ id: addonPoolId, name: addonPoolName, taxType: isGst ? 'gst' : 'non_gst', mode, createdAt: Date.now() });
        } else {
          addonPoolId = selPool;
          const existingP = b.addonPools.find(p => p.id === selPool);
          addonPoolName = existingP?.name || 'On-Trip Add-On';
          if (existingP) { existingP.taxType = isGst ? 'gst' : 'non_gst'; existingP.mode = mode; }
        }
        recordAudit('Add-On Receipt', `Collected ${formatINR(gross)} (${isGst ? 'GST' : 'Non-GST'}, ${mode}) for ${addonPoolName}`, b.id);
      } else {
        b.clientPaid += gross;
        recordAudit('Client Receipt', `Received ${formatINR(gross)} (${isGst ? 'GST' : 'Non-GST'}) from ${b.clientName} (${mode}${ref ? ', ' + ref : ''})`, b.id);
      }
      if (!isAddonReceipt && Array.isArray(b.installments) && b.installments.length) {
        let toApply = gross;
        b.installments.forEach(inst => {
          if (toApply <= 0 || inst.status === 'paid') return;
          const owed = Math.max(0, (Number(inst.amount) || 0) - (Number(inst.paidAmount) || 0));
          if (owed <= 0) { inst.status = 'paid'; return; }
          const applied = Math.min(toApply, owed);
          inst.paidAmount = (Number(inst.paidAmount) || 0) + applied;
          toApply -= applied;
          if (inst.paidAmount >= inst.amount) inst.status = 'paid';
        });
      }
      state.ledger.unshift({
        id: generateId('TXN'),
        date: dt,
        type: 'inflow',
        bookingId: b.id,
        party: b.clientName,
        description: isAddonReceipt
          ? `On-Trip Add-On: ${addonPoolName} (${isGst ? 'GST' : 'Non-GST'})`
          : (isGst ? `Client Receipt (Net ${formatINR(netClean)} + 5% GST ${formatINR(gst)})` : 'Client Receipt (Non-GST)'),
        mode,
        ref,
        amount: gross,
        gstAmount: gst,
        billingScope: isAddonReceipt ? 'addon' : 'package',
        taxType: isGst ? 'gst' : 'non_gst',
        addonPoolId,
        addonPoolName
      });
      saveState();
      document.getElementById('modalClientReceipt').classList.add('hidden');
      renderAll();
      showToast(`Recorded ${formatINR(gross)} from ${b.clientName}.`);
    });

    // Sales Handover Form
    function extractSaleRowData(row) {
      const type = row.dataset.type;
      const checkIn = row.querySelector('.sv-date').value;
      const charged = Number(row.querySelector('.sv-charged')?.value) || 0;
      const cost = Number(row.querySelector('.sv-cost').value) || 0;
      const salesNote = (row.querySelector('.sv-note')?.value || '').trim();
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
        const nights = Math.max(1, Number(row.querySelector('.sv-nights').value) || 1);
        const checkOut = row.querySelector('.sv-checkout')?.value || addDays(checkIn, nights);
        const rooms = row.querySelector('.sv-rooms').value;
        const extA = Number(row.querySelector('.sv-ext-adult').value) || 0;
        const extC = Number(row.querySelector('.sv-ext-child').value) || 0;
        let extTxt = '';
        if (extA > 0 || extC > 0) extTxt = ` | Ext Mattress: ${extA} Adult, ${extC} Child`;
        const recheckins = Array.from(row.querySelectorAll('.sv-recheckin-row')).map(sr => ({
          checkIn: sr.querySelector('.sv-rc-in')?.value || '',
          checkOut: sr.querySelector('.sv-rc-out')?.value || '',
          nights: Math.max(1, Number(sr.querySelector('.sv-rc-nights')?.value) || 1)
        })).filter(rc => rc.checkIn && rc.checkOut);
        const totalNights = nights + recheckins.reduce((sum, rc) => sum + rc.nights, 0);
        return {
          type, name, loc, checkIn, checkOut, nights, rooms, roomCat, meal, extTxt,
          recheckins, totalNights, charged, cost, salesNote,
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
          charged,
          cost,
          spec: `${cls} • ${timing}`, salesNote
        };
      }
      const rawExtraName = row.querySelector('.sv-name').value;
      const extraName = rawExtraName === '__custom__' ? (row.querySelector('.sv-extra-custom')?.value.trim() || 'Custom Extra Service') : rawExtraName;
      const _svPoolVal = row.querySelector('.sv-pool')?.value || 'package';
      const _svPoolMeta = parsePoolSelectValue(_svPoolVal, editingBookingId || '');
      return {
        type,
        name: extraName,
        billingScope: _svPoolMeta.billingScope,
        addonPoolId: _svPoolMeta.addonPoolId,
        addonPoolName: _svPoolMeta.addonPoolName,
        loc: row.querySelector('.sv-loc').value,
        checkIn,
        charged,
        cost,
        spec: row.querySelector('.sv-spec').value, salesNote
      };
    }

    ['saleClientName', 'saleStartDate', 'saleLegacyGuestChk'].forEach(id => {
      document.getElementById(id).addEventListener('input', updateTripDatesAndBounds);
      document.getElementById(id).addEventListener('change', updateTripDatesAndBounds);
    });
    document.getElementById('saleDurationSelect').addEventListener('change', e => {
      document.getElementById('saleCustomNights').classList.toggle('hidden', e.target.value !== 'custom');
      updateTripDatesAndBounds();
    });
    document.getElementById('saleCustomNights').addEventListener('input', updateTripDatesAndBounds);
    document.getElementById('saleReceivedIn').addEventListener('change', updateSaleGstDisplay);
    function syncSalePaymentDateUI() {
      const inp = document.getElementById('salePaymentDate');
      const wrap = document.getElementById('salePaymentDateWrap');
      const hint = document.getElementById('salePaymentDateHint');
      if (!inp || !wrap || !hint) return;
      const amt = Number(document.getElementById('saleClientAdvance')?.value) || 0;
      const isLegacy = Boolean(document.getElementById('saleLegacyGuestChk')?.checked);
      const val = inp.value || TODAY;
      wrap.classList.toggle('opacity-60', amt <= 0);
      inp.classList.toggle('border-amber-400', isLegacy && amt > 0);
      inp.classList.toggle('bg-amber-50/40', isLegacy && amt > 0);
      if (isLegacy && amt > 0) {
        hint.className = 'mt-1 text-[11px] font-medium text-amber-700 leading-tight';
        hint.textContent = 'Pre-App / Legacy — select the actual date collected.';
      } else if (amt > 0 && val && val !== TODAY) {
        hint.className = 'mt-1 text-[11px] font-medium text-brand-700 leading-tight';
        hint.textContent = 'Logged in Accounting under selected payment date.';
      } else {
        hint.className = 'mt-1 text-[11px] text-slate-500 leading-tight';
        hint.textContent = amt > 0 ? 'Defaults to today — change if collected earlier.' : 'Used once Collected Now is above ₹0.';
      }
    }
    document.getElementById('saleClientAdvance').addEventListener('input', () => { updateSaleGstDisplay(); updateInstallmentSummary(); });
    document.getElementById('salePaymentDate')?.addEventListener('change', syncSalePaymentDateUI);
    document.getElementById('saleLegacyGuestChk')?.addEventListener('change', syncSalePaymentDateUI);
    document.getElementById('saleSellingPrice')?.addEventListener('input', updateSaleGstDisplay);
    document.getElementById('saleSellingPrice').addEventListener('input', () => { updateSaleGstDisplay(); updateInstallmentSummary(); });
    document.querySelectorAll('.sale-adv-pct').forEach(btn => {
      btn.addEventListener('click', () => {
        const selling = Number(document.getElementById('saleSellingPrice').value) || 0;
        const pct = Number(btn.dataset.advPct) || 0;
        if (selling <= 0) { showToast('Enter Package Selling Price first.'); return; }
        document.getElementById('saleClientAdvance').value = Math.round(selling * (pct / 100));
        updateSaleGstDisplay();
        updateInstallmentSummary();
      });
    });
    document.getElementById('btnApplyChargedToSelling').addEventListener('click', () => {
      const { totalCharged } = updateSaleCostingSummary();
      if (totalCharged <= 0) { showToast('Enter Price Charged on items first.'); return; }
      document.getElementById('saleSellingPrice').value = totalCharged;
      updateSaleGstDisplay();
      updateInstallmentSummary();
      showToast(`Selling Price set to ${formatINR(totalCharged)}`);
    });

    function updateInstallmentSummary() {
      const selling = Number(document.getElementById('saleSellingPrice')?.value) || 0;
      const collected = Number(document.getElementById('saleClientAdvance')?.value) || 0;
      const rem = Math.max(0, selling - collected);
      let scheduled = 0;
      document.querySelectorAll('.sale-inst-row').forEach(r => {
        scheduled += Number(r.querySelector('.si-amt')?.value) || 0;
      });
      const pill = document.getElementById('saleInstallmentSummaryPill');
      if (!pill) return;
      const rowsCount = document.querySelectorAll('.sale-inst-row').length;
      if (rowsCount === 0) {
        pill.textContent = rem > 0 ? `Balance ${formatINR(rem)} unscheduled` : 'Paid in full';
        pill.className = 'px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700';
      } else if (scheduled === rem) {
        pill.textContent = `${rowsCount} installment${rowsCount === 1 ? '' : 's'} • ${formatINR(scheduled)} matched`;
        pill.className = 'px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200';
      } else {
        pill.textContent = `Scheduled ${formatINR(scheduled)} / Balance ${formatINR(rem)}`;
        pill.className = 'px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200';
      }
    }

    function addSaleInstallmentRow(prefill = null) {
      const box = document.getElementById('saleInstallmentRows');
      if (!box) return;
      const idx = box.querySelectorAll('.sale-inst-row').length + 2;
      const selling = Number(document.getElementById('saleSellingPrice')?.value) || 0;
      const startDt = document.getElementById('saleStartDate')?.value || TODAY;
      const amtVal = prefill?.amount ?? 0;
      const pctVal = prefill?.percent ?? (selling > 0 && amtVal > 0 ? Math.round((amtVal / selling) * 100) : '');
      const row = document.createElement('div');
      row.className = 'sale-inst-row grid grid-cols-2 sm:grid-cols-12 gap-2 items-end bg-white p-2.5 rounded-xl border border-slate-200';
      row.innerHTML = `
        <div class="col-span-2 sm:col-span-4">
          <label class="block text-[10px] font-semibold text-slate-500 mb-0.5">Installment Label</label>
          <input type="text" value="${(prefill?.label || `Installment ${idx}`).replace(/"/g, '&quot;')}" class="si-label w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" required />
        </div>
        <div class="sm:col-span-2">
          <label class="block text-[10px] font-semibold text-slate-500 mb-0.5">% of Total</label>
          <input type="number" min="0" max="100" step="any" placeholder="%" value="${pctVal}" class="si-pct w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" />
        </div>
        <div class="sm:col-span-2">
          <label class="block text-[10px] font-semibold text-slate-700 mb-0.5">Amount (₹) *</label>
          <input type="number" min="0" value="${amtVal}" class="si-amt w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg bg-white" required />
        </div>
        <div class="sm:col-span-3">
          <label class="block text-[10px] font-semibold text-slate-500 mb-0.5">Due Date *</label>
          <input type="date" value="${prefill?.dueDate || startDt}" class="si-date w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" required />
        </div>
        <div class="col-span-2 sm:col-span-1 flex justify-end">
          <button type="button" class="si-remove p-1.5 text-slate-400 hover:text-rose-600 rounded-lg" title="Remove installment">
            <i data-lucide="trash-2" class="w-4 h-4"></i>
          </button>
        </div>
      `;
      row.dataset.instStatus = prefill?.status || 'pending';
      row.dataset.instPaid = String(prefill?.paidAmount || 0);
      const pctInp = row.querySelector('.si-pct');
      const amtInp = row.querySelector('.si-amt');
      pctInp.addEventListener('input', () => {
        const s = Number(document.getElementById('saleSellingPrice')?.value) || 0;
        const pVal = Number(pctInp.value) || 0;
        if (s > 0) amtInp.value = Math.round(s * (pVal / 100));
        updateInstallmentSummary();
      });
      amtInp.addEventListener('input', () => {
        const s = Number(document.getElementById('saleSellingPrice')?.value) || 0;
        const aVal = Number(amtInp.value) || 0;
        if (s > 0) pctInp.value = Math.round((aVal / s) * 1000) / 10;
        updateInstallmentSummary();
      });
      row.querySelector('.si-remove').addEventListener('click', () => {
        row.remove();
        updateInstallmentSummary();
      });
      box.appendChild(row);
      updateInstallmentSummary();
      if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } };
    }

    function loadSaleInstallments(list) {
      const box = document.getElementById('saleInstallmentRows');
      if (!box) return;
      box.innerHTML = '';
      (list || []).forEach(inst => addSaleInstallmentRow(inst));
      updateInstallmentSummary();
    }

    function extractSaleInstallments() {
      const rows = Array.from(document.querySelectorAll('.sale-inst-row'));
      return rows.map((r, idx) => ({
        id: 'INST-' + Date.now() + '-' + idx,
        label: r.querySelector('.si-label').value.trim() || `Installment ${idx + 2}`,
        percent: Number(r.querySelector('.si-pct').value) || 0,
        amount: Number(r.querySelector('.si-amt').value) || 0,
        dueDate: r.querySelector('.si-date').value || TODAY,
        status: r.dataset.instStatus || 'pending',
        paidAmount: Number(r.dataset.instPaid) || 0
      }));
    }

    document.getElementById('btnAddInstallmentRow').addEventListener('click', () => addSaleInstallmentRow());
    document.getElementById('btnInstSplitRemaining').addEventListener('click', () => {
      const selling = Number(document.getElementById('saleSellingPrice').value) || 0;
      const collected = Number(document.getElementById('saleClientAdvance').value) || 0;
      const startDt = document.getElementById('saleStartDate').value || TODAY;
      const rem = Math.max(0, selling - collected);
      if (rem <= 0) { showToast('No remaining balance to schedule.'); return; }
      const preArrivalDt = addDays(startDt, -7) > TODAY ? addDays(startDt, -7) : startDt;
      const box = document.getElementById('saleInstallmentRows');
      box.innerHTML = '';
      if (collected > 0 && collected < selling * 0.45 && startDt > addDays(TODAY, 10)) {
        const midAmt = Math.round(rem * 0.5);
        const finalAmt = rem - midAmt;
        addSaleInstallmentRow({ label: '2nd Installment (Pre-Arrival)', amount: midAmt, dueDate: preArrivalDt });
        addSaleInstallmentRow({ label: 'Final Balance (On Arrival)', amount: finalAmt, dueDate: startDt });
      } else {
        addSaleInstallmentRow({ label: 'Balance on Arrival', amount: rem, dueDate: startDt });
      }
    });
    document.getElementById('saleQuickSearch').addEventListener('input', e => {
      const q = e.target.value.trim().toLowerCase();
      const box = document.getElementById('saleSearchResults');
      if (!q) { box.classList.add('hidden'); return; }
      const matches = state.bookings.filter(b =>
        `${b.id} ${b.clientName} ${b.clientPhone}`.toLowerCase().includes(q)
      ).slice(0, 6);
      if (!matches.length) {
        box.innerHTML = '<div class="px-3.5 py-2.5 text-xs text-slate-500">No matching trips found</div>';
      } else {
        box.innerHTML = matches.map(b => `
          <button type="button" data-pick-trip="${b.id}" class="w-full px-3.5 py-2.5 text-left hover:bg-slate-50 flex items-center justify-between gap-2">
            <div>
              <div class="text-xs font-bold text-slate-900">${b.clientName}</div>
              <div class="text-[11px] text-slate-500">${b.id} • ${formatDateShort(b.startDate)}</div>
            </div>
            <span class="text-[11px] font-semibold text-brand-700">Edit</span>
          </button>
        `).join('');
      }
      box.classList.remove('hidden');
    });
    document.getElementById('saleSearchResults').addEventListener('click', e => {
      const btn = e.target.closest('[data-pick-trip]');
      if (btn) loadBookingIntoSalesForm(btn.dataset.pickTrip);
    });
    document.getElementById('btnSaleCancelEdit').addEventListener('click', () => loadBookingIntoSalesForm('__new__'));

    document.getElementById('btnSaleGroupWa').addEventListener('click', () => {
      const clientName = document.getElementById('saleClientName').value.trim() || 'New Guest';
      const clientPhone = document.getElementById('saleClientPhone').value.trim() || 'Phone TBD';
      const startDate = document.getElementById('saleStartDate').value;
      const endDate = document.getElementById('saleEndDate').value;
      const nights = getSaleNights();
      const tripId = document.getElementById('saleTripIdBadge').textContent;
      const packageTitle = document.getElementById('salePackageTitle').value.trim() || `${nights}N/${nights + 1}D Andaman Package`;
      const sellingPrice = Number(document.getElementById('saleSellingPrice').value) || 0;
      const recIn = document.getElementById('saleReceivedIn').value;
      const { net, gst, gross } = computeGstBreakdown(document.getElementById('saleClientAdvance').value, recIn);
      const adults = document.getElementById('saleAdults').value || 2;
      const ch512 = document.getElementById('saleChildren512').value || 0;
      const chU5 = document.getElementById('saleChildrenUnder5').value || 0;
      const extA = document.getElementById('saleExtraAdult').value || 0;
      const extC = document.getElementById('saleExtraChild').value || 0;
      const rowEls = document.querySelectorAll('.sale-vendor-row');

      const lines = [
        `*NEW PACKAGE SOLD — ${tripId}*`,
        `*Sales Exec:* ${document.getElementById('saleLoggedBy').value || 'Anish'}`,
        `*Guest:* ${clientName} (${clientPhone})`,
        `*Pax:* ${adults} Adults, ${ch512} Child (5-12y), ${chU5} Child (<5y) | *Ext. Mattress:* ${extA} Adult, ${extC} Child`,
        `*Trip Dates:* ${formatDateShort(startDate)} to ${formatDateShort(endDate)} (${nights}N/${nights + 1}D) • ${packageTitle}`,
        `*Selling:* ${formatINR(sellingPrice)} | *Collected (${recIn}):* ${formatINR(gross)} (Net ${formatINR(net)} + GST ${formatINR(gst)}) | *Client Bal:* ${formatINR(Math.max(0, sellingPrice - gross))}`,
        '',
        '*Hotels, Ferries & Extra Services:*'
      ];
      rowEls.forEach((row, idx) => {
        const d = extractSaleRowData(row);
        if (d.type === 'hotel' && Array.isArray(d.recheckins) && d.recheckins.length) {
          const allStays = [{ checkIn: d.checkIn, checkOut: d.checkOut, nights: d.nights }, ...d.recheckins];
          const staysStr = allStays.map((s, si) => `${si === 0 ? 'Stay 1' : `Re-check-in ${si + 1}`}: ${formatDateShort(s.checkIn)} → ${formatDateShort(s.checkOut)} (${s.nights}N)`).join(' ; ');
          lines.push(`${idx + 1}. [HOTEL] ${d.name} (${d.loc}) — ${d.totalNights}N total (${allStays.length} stays) | ${staysStr} | ${d.rooms} Rm (${d.roomCat}) • ${d.meal}${d.extTxt || ''}${d.charged > 0 ? ` | Charged: ${formatINR(d.charged)}` : ``} | Vendor Cost: ${formatINR(d.cost)}${d.salesNote ? ` | Note: ${d.salesNote}` : ``}`);
        } else {
          lines.push(`${idx + 1}. [${d.type.toUpperCase()}] ${d.name} (${d.loc}) — ${formatDateShort(d.checkIn)} | ${d.spec}${d.charged > 0 ? ` | Charged: ${formatINR(d.charged)}` : ``} | Vendor Cost: ${formatINR(d.cost)}${d.salesNote ? ` | Note: ${d.salesNote}` : ``}`);
        }
      });
      const text = lines.join('\n');
      const ta = document.getElementById('digestTextarea');
      ta.value = text;
      document.getElementById('btnOpenDigestWa').href = 'https://wa.me/?text=' + encodeURIComponent(text);
      document.getElementById('modalDigest').classList.remove('hidden');
      copyTextSafely(text, ta);
      if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } };
      showToast('Group WhatsApp handover message ready & copied!');
    });

    document.getElementById('btnAddHotelRow').addEventListener('click', () => addSalesVendorRow('hotel'));
    document.getElementById('btnAddFerryRow').addEventListener('click', () => addSalesVendorRow('ferry'));
    document.getElementById('btnAddExtraRow').addEventListener('click', () => addSalesVendorRow('extra'));

    document.getElementById('salesHandoverForm').addEventListener('submit', e => {
      e.preventDefault();
      const errBox = document.getElementById('saleValidationMsg');
      errBox.classList.add('hidden');

      const startDate = document.getElementById('saleStartDate').value;
      const endDate = document.getElementById('saleEndDate').value;
      const nights = getSaleNights();
      const rowEls = document.querySelectorAll('.sale-vendor-row');
      if (!rowEls.length) {
        errBox.textContent = 'Please add at least one hotel, ferry, or service.';
        errBox.classList.remove('hidden');
        return;
      }

      for (const row of rowEls) {
        const dt = row.querySelector('.sv-date').value;
        if (dt < startDate || dt > endDate) {
          errBox.textContent = `Service date (${formatDateShort(dt)}) must be between Trip Start (${formatDateShort(startDate)}) and Trip End (${formatDateShort(endDate)}).`;
          errBox.classList.remove('hidden');
          return;
        }
        if (row.dataset.type === 'hotel') {
          const co = row.querySelector('.sv-checkout').value;
          if (co <= dt) {
            errBox.textContent = 'Hotel Check-out date must be after Check-in date (minimum 1 night).';
            errBox.classList.remove('hidden');
            return;
          }
          if (co > endDate) {
            errBox.textContent = `Hotel check-out (${formatDateShort(co)}) cannot exceed Trip End Date (${formatDateShort(endDate)}).`;
            errBox.classList.remove('hidden');
            return;
          }
          const rcRows = row.querySelectorAll('.sv-recheckin-row');
          for (let rci = 0; rci < rcRows.length; rci++) {
            const rIn = rcRows[rci].querySelector('.sv-rc-in')?.value || '';
            const rOut = rcRows[rci].querySelector('.sv-rc-out')?.value || '';
            if (!rIn || !rOut) {
              errBox.textContent = `Please fill both Re-check-in and Re-check-out dates for Re-check-in #${rci + 2}.`;
              errBox.classList.remove('hidden');
              return;
            }
            if (rIn < startDate || rIn > endDate) {
              errBox.textContent = `Re-check-in date (${formatDateShort(rIn)}) must be between Trip Start (${formatDateShort(startDate)}) and Trip End (${formatDateShort(endDate)}).`;
              errBox.classList.remove('hidden');
              return;
            }
            if (rOut <= rIn) {
              errBox.textContent = `Re-check-out date must be after Re-check-in date (minimum 1 night) for Re-check-in #${rci + 2}.`;
              errBox.classList.remove('hidden');
              return;
            }
            if (rOut > endDate) {
              errBox.textContent = `Re-check-out (${formatDateShort(rOut)}) cannot exceed Trip End Date (${formatDateShort(endDate)}).`;
              errBox.classList.remove('hidden');
              return;
            }
          }
          // Reject overlapping or duplicate dates within the same hotel card
          if (rcRows.length > 0) {
            const stayRanges = [{ ci: dt, co, label: 'Stay 1' }];
            rcRows.forEach((rc, rci) => {
              stayRanges.push({ ci: rc.querySelector('.sv-rc-in').value, co: rc.querySelector('.sv-rc-out').value, label: `Re-check-in #${rci + 2}` });
            });
            stayRanges.sort((a, b) => a.ci.localeCompare(b.ci));
            for (let si = 1; si < stayRanges.length; si++) {
              if (stayRanges[si].ci < stayRanges[si - 1].co) {
                errBox.textContent = `Overlapping dates on the same hotel: ${stayRanges[si - 1].label} (${formatDateShort(stayRanges[si - 1].ci)} → ${formatDateShort(stayRanges[si - 1].co)}) overlaps ${stayRanges[si].label} (${formatDateShort(stayRanges[si].ci)} → ${formatDateShort(stayRanges[si].co)}).`;
                errBox.classList.remove('hidden');
                return;
              }
            }
          }
        }
      }

      const editingId = editingBookingId;
      const _salRaw = document.getElementById('saleClientSalutation')?.value.trim() || '';
      const _rawName = document.getElementById('saleClientName').value.trim();
      const _cleanName = splitClientSalutation(_rawName).name;
      const clientSalutation = _salRaw || splitClientSalutation(_rawName).salutation || '';
      const clientName = formatClientNameWithSalutation(clientSalutation, _cleanName);
      const clientPhone = document.getElementById('saleClientPhone').value.trim();
      const saleIsLegacy = Boolean(document.getElementById('saleLegacyGuestChk')?.checked);
      const bId = editingId ? editingId : getEffectiveTripId(startDate, _cleanName || clientName, saleIsLegacy);
      const pkgLabel = cleanPackageTitleBase(document.getElementById('salePackageTitle').value) || 'Andaman Package';
      const sellingPrice = Number(document.getElementById('saleSellingPrice').value);
      const recIn = document.getElementById('saleReceivedIn').value;
      const { net, gst, gross, isGst } = computeGstBreakdown(document.getElementById('saleClientAdvance').value, recIn);

      const adults = document.getElementById('saleAdults').value || 2;
      const ch512 = document.getElementById('saleChildren512').value || 0;
      const chU5 = document.getElementById('saleChildrenUnder5').value || 0;
      const extA = document.getElementById('saleExtraAdult').value || 0;
      const extC = document.getElementById('saleExtraChild').value || 0;
      const paxLabel = `${adults}A${Number(ch512) ? '+' + ch512 + 'C(5-12)' : ''}${Number(chU5) ? '+' + chU5 + 'C(<5)' : ''}`;

      const existingBooking = editingId ? state.bookings.find(x => x.id === editingId) : null;
      const existingVendors = existingBooking ? existingBooking.vendors : [];
      const splitByNights = (total, stays) => {
        const totN = stays.reduce((s, x) => s + x.nights, 0) || 1;
        let used = 0;
        return stays.map((st, si) => {
          if (si === stays.length - 1) return Math.max(0, Math.round(total - used));
          const part = Math.round((total * st.nights) / totN);
          used += part;
          return part;
        });
      };
      let vSeq = 0;
      const usedPrevIds = new Set();
      const claimPrev = (pred) => {
        const hit = existingVendors.find(ev => !usedPrevIds.has(ev.id) && pred(ev));
        if (hit) usedPrevIds.add(hit.id);
        return hit || null;
      };
      const vendors = Array.from(rowEls).flatMap((row) => {
        const d = extractSaleRowData(row);
        if (d.type === 'hotel' && Array.isArray(d.recheckins) && d.recheckins.length) {
          const allStays = [{ checkIn: d.checkIn, checkOut: d.checkOut, nights: d.nights }, ...d.recheckins];
          const costParts = splitByNights(d.cost, allStays);
          const chargedParts = splitByNights(d.charged, allStays);
          return allStays.map((stay, si) => {
            const idx = vSeq++;
            const stayCost = costParts[si];
            const stayCharged = chargedParts[si];
            const prev = claimPrev(ev => ev.type === 'hotel' && ev.name === d.name && ev.checkIn === stay.checkIn);
            const paid = prev ? (Number(prev.paidAmount) || 0) : 0;
            let st = prev ? prev.status : 'pending_verification';
            if (stayCost > 0 && paid >= stayCost) st = 'settled';
            const tag = si === 0 ? `Stay 1/${allStays.length}` : `Re-check-in ${si + 1}/${allStays.length}`;
            const spec = `${stay.nights}N • ${d.rooms} Rm (${d.roomCat}) • ${d.meal}${d.extTxt || ''} • ${tag}`;
            return {
              id: prev ? prev.id : ('V-' + Date.now() + '-' + idx),
              type: 'hotel',
              isOnTrip: Boolean(prev?.isOnTrip),
              vessel: prev?.vessel || '',
              pnr: prev?.pnr || '',
              slot: prev?.slot || '',
              roomCategory: prev?.roomCategory || d.roomCat || '',
              mealPlan: prev?.mealPlan || d.meal || '',
              isDelayed: Boolean(prev?.isDelayed),
              paidBy: prev?.paidBy || '',
              name: d.name,
              email: prev?.email || 'reservations@hotel.com',
              location: d.loc,
              checkIn: stay.checkIn,
              nightsOrRoute: `${stripTrailingPax(spec)} • ${paxLabel}`,
              chargedAmount: stayCharged,
              totalCost: stayCost,
              paidAmount: paid,
              status: st,
              advanceDueDate: prev?.advanceDueDate || TODAY,
              balanceDueDate: addDays(stay.checkIn, -1),
              confRef: prev?.confRef || '',
              verifiedBy: prev?.verifiedBy || '',
              billingScope: prev?.billingScope || 'package',
              addonPoolId: prev?.addonPoolId || '',
              addonPoolName: prev?.addonPoolName || '',
              salesNote: d.salesNote
            };
          });
        }
        const idx = vSeq++;
        const prev = claimPrev(ev => ev.type === d.type && ev.name === d.name && ev.checkIn === d.checkIn);
        const paid = prev ? (Number(prev.paidAmount) || 0) : 0;
        let st = prev ? prev.status : 'pending_verification';
        if (d.cost > 0 && paid >= d.cost) st = 'settled';
        return [{
          id: prev ? prev.id : ('V-' + Date.now() + '-' + idx),
          type: d.type,
          isOnTrip: Boolean(prev?.isOnTrip),
          vessel: prev?.vessel || '',
          pnr: prev?.pnr || '',
          slot: prev?.slot || '',
          roomCategory: prev?.roomCategory || '',
          mealPlan: prev?.mealPlan || '',
          isDelayed: Boolean(prev?.isDelayed),
          paidBy: prev?.paidBy || '',
          name: d.name,
          email: prev?.email || (d.type === 'hotel' ? 'reservations@hotel.com' : d.type === 'ferry' ? 'bookings@ferry.com' : 'ops@trytrabby.com'),
          location: d.loc,
          checkIn: d.checkIn,
          nightsOrRoute: `${stripTrailingPax(d.spec)} • ${paxLabel}`,
          chargedAmount: d.charged,
          totalCost: d.cost,
          paidAmount: paid,
          status: st,
          advanceDueDate: prev?.advanceDueDate || TODAY,
          balanceDueDate: d.type === 'ferry' ? (prev?.advanceDueDate || TODAY) : addDays(d.checkIn, -1),
          confRef: prev?.confRef || '',
          verifiedBy: prev?.verifiedBy || '',
          billingScope: d.type === 'extra' ? (d.billingScope || prev?.billingScope || 'package') : (prev?.billingScope || 'package'),
          addonPoolId: d.type === 'extra' ? (d.addonPoolId || '') : (prev?.addonPoolId || ''),
          addonPoolName: d.type === 'extra' ? (d.addonPoolName || '') : (prev?.addonPoolName || ''),
          salesNote: d.salesNote
        }];
      });
      // Keep any linked cab logistics items when editing in Sales
      existingVendors.filter(ev => ev.cabSheetId).forEach(cv => vendors.push(cv));

      // Sync existing ledger outflow pool tags when a vendor's Billing Scope changes
      vendors.forEach(nv => {
        (state.ledger || []).forEach(t => {
          if (t.type === 'outflow' && t.bookingId === bId && (t.vendorId === nv.id || (!t.vendorId && t.party && String(t.party).trim().toLowerCase() === String(nv.name || '').trim().toLowerCase()))) {
            if (nv.billingScope === 'addon' && nv.addonPoolId) {
              t.fundingSource = 'addon_pool';
              t.addonPoolId = nv.addonPoolId;
              t.addonPoolName = nv.addonPoolName || '';
            } else {
              t.fundingSource = 'package_pool';
              t.addonPoolId = '';
              t.addonPoolName = '';
            }
          }
        });
      });

      const salesExec = document.getElementById('saleLoggedBy').value || 'Anish';
      const bookingPayload = {
        id: bId,
        salesExec,
        clientName,
        clientPhone,
        packageTitle: `${paxLabel} • ${nights}N/${nights + 1}D • ${pkgLabel}`,
        startDate,
        endDate,
        nights,
        sellingPrice,
        clientPaid: gross,
        advancePaymentDate: (document.getElementById('salePaymentDate')?.value || existingBooking?.advancePaymentDate || TODAY),
        receivedIn: recIn,
        adults: Number(adults),
        children512: Number(ch512),
        childrenUnder5: Number(chU5),
        extraAdult: Number(extA),
        extraChild: Number(extC),
        installments: extractSaleInstallments(),
        createdAt: existingBooking?.createdAt || TODAY,
        isLegacy: saleIsLegacy,
        status: existingBooking?.status,
        completedAt: existingBooking?.completedAt,
        feedbackNps: existingBooking?.feedbackNps,
        feedbackIssue: existingBooking?.feedbackIssue,
        cancellation: existingBooking?.cancellation,
        flightInNo: document.getElementById('saleFlightInNo')?.value.trim() || existingBooking?.flightInNo || '',
        flightInTime: document.getElementById('saleFlightInTime')?.value.trim() || existingBooking?.flightInTime || '',
        flightOutNo: document.getElementById('saleFlightOutNo')?.value.trim() || existingBooking?.flightOutNo || '',
        flightOutTime: document.getElementById('saleFlightOutTime')?.value.trim() || existingBooking?.flightOutTime || '',
        vendors
      };

      const salePayDate = bookingPayload.advancePaymentDate || TODAY;
      if (editingId) {
        const idx = state.bookings.findIndex(x => x.id === editingId);
        if (idx >= 0) state.bookings[idx] = bookingPayload;
        const saleTxn = state.ledger.find(t => t.bookingId === bId && t.ref === 'SALE_' + bId);
        if (saleTxn && gross > 0) {
          saleTxn.date = salePayDate;
          saleTxn.party = clientName;
          saleTxn.mode = recIn;
          saleTxn.amount = gross;
          saleTxn.description = isGst ? `Initial Advance (Net ${formatINR(net)} + 5% GST ${formatINR(gst)})` : 'Initial Advance (Non-GST)';
        } else if (!saleTxn && gross > 0) {
          state.ledger.unshift({
            id: generateId('TXN'),
            date: salePayDate,
            type: 'inflow',
            bookingId: bId,
            party: clientName,
            description: isGst ? `Initial Advance (Net ${formatINR(net)} + 5% GST ${formatINR(gst)})` : 'Initial Advance (Non-GST)',
            mode: recIn,
            ref: 'SALE_' + bId,
            amount: gross
          });
        }
        (state.cabSheets || []).forEach(c => { if (c.bookingId === bId) c.clientName = clientName; });
        (state.pettyExpenses || []).forEach(p => { if (p.bookingId === bId) p.clientName = clientName; });
        showToast(`Updated ${bId} across Pipeline, Radar & Accounting!`);
      } else {
        state.bookings.unshift(bookingPayload);
        if (gross > 0) {
          state.ledger.unshift({
            id: generateId('TXN'),
            date: salePayDate,
            type: 'inflow',
            bookingId: bId,
            party: clientName,
            description: isGst ? `Initial Advance (Net ${formatINR(net)} + 5% GST ${formatINR(gst)})` : 'Initial Advance (Non-GST)',
            mode: recIn,
            ref: 'SALE_' + bId,
            amount: gross
          });
        }
        showToast(`Created ${bId} & handed over to Operations!`);
      }

      saveState();
      loadBookingIntoSalesForm('__new__');
      switchTab('pipeline');
    });

    function syncOnTripPaidByUI() {
      const paidNow = document.getElementById('onTripPaidNow').checked;
      const paidBy = document.getElementById('onTripPaidBy').value;
      const isOps = paidNow && paidBy === 'ops';
      document.getElementById('onTripPayFields').classList.toggle('hidden', !paidNow);
      document.getElementById('onTripCompanyFields').classList.toggle('hidden', isOps);
      document.getElementById('onTripOpsFields').classList.toggle('hidden', !isOps);
      const opsInp = document.getElementById('onTripOpsName');
      opsInp.required = isOps;
      if (isOps && !opsInp.value.trim()) opsInp.value = currentUser?.name || '';
    }
    document.getElementById('onTripPaidNow').addEventListener('change', syncOnTripPaidByUI);
    document.getElementById('onTripPaidBy').addEventListener('change', syncOnTripPaidByUI);

    function normalizeCabIslandForCatalog(island) {
      const raw = String(island || 'Port Blair').trim();
      if (CAB_VENDOR_CATALOG[raw]) return raw;
      const stripped = raw.replace(/\s*Island$/i, '').trim();
      if (CAB_VENDOR_CATALOG[stripped]) return stripped;
      return raw;
    }

    function normalizeCabIslandForSelect(island) {
      const raw = String(island || 'Port Blair').trim();
      if (/^neil$/i.test(raw)) return 'Neil Island';
      return raw;
    }

    function populateOnTripCabVendorCatalog() {
      const islSel = document.getElementById('onTripCabIsland');
      const vCatSel = document.getElementById('onTripCabVendorSelect');
      const vInput = document.getElementById('onTripVendor');
      if (!vCatSel) return;
      const catKey = normalizeCabIslandForCatalog(islSel?.value || 'Port Blair');
      const list = CAB_VENDOR_CATALOG[catKey] || ['Arasu'];
      const prevVal = vCatSel.value;
      vCatSel.innerHTML = list.map(v => `<option value="${escapeAttr(v)}">${escapeHtml(v)}</option>`).join('') +
        '<option value="__custom__">+ Other Vendor (type below)</option>';
      if (prevVal && [...vCatSel.options].some(o => o.value === prevVal)) {
        vCatSel.value = prevVal;
      } else {
        vCatSel.value = list[0];
      }
      if (vInput && vCatSel.value !== '__custom__') {
        vInput.value = vCatSel.value;
      }
    }

    function syncOnTripCabLinkUI() {
      const cat = document.getElementById('onTripCategory')?.value || '';
      const wrap = document.getElementById('onTripCabLinkWrap');
      const chk = document.getElementById('onTripLinkCabSheet');
      const fields = document.getElementById('onTripCabSheetFields');
      const sheetSel = document.getElementById('onTripCabSheetSelect');
      const catWrap = document.getElementById('onTripCabVendorCatalogWrap');
      const islSel = document.getElementById('onTripCabIsland');
      const vInput = document.getElementById('onTripVendor');
      const isExtraCab = cat === 'Extra Cab / Transfer';
      if (wrap) wrap.classList.toggle('hidden', !isExtraCab);
      const active = isExtraCab && Boolean(chk?.checked);
      if (fields) fields.classList.toggle('hidden', !active);
      if (!active) return;
      const selVal = sheetSel?.value || '__new__';
      if (selVal === '__new__') {
        if (catWrap) catWrap.classList.remove('hidden');
        populateOnTripCabVendorCatalog();
      } else {
        if (catWrap) catWrap.classList.add('hidden');
        const sheet = (state.cabSheets || []).find(s => s.id === selVal);
        if (sheet) {
          if (islSel) {
            const normIsl = normalizeCabIslandForSelect(sheet.island);
            if ([...islSel.options].some(o => o.value === normIsl)) islSel.value = normIsl;
          }
          if (vInput && sheet.vendorName) vInput.value = sheet.vendorName;
        }
      }
    }

    document.getElementById('onTripCategory')?.addEventListener('change', syncOnTripCabLinkUI);
    document.getElementById('onTripLinkCabSheet')?.addEventListener('change', syncOnTripCabLinkUI);
    document.getElementById('onTripCabSheetSelect')?.addEventListener('change', syncOnTripCabLinkUI);
    document.getElementById('onTripCabIsland')?.addEventListener('change', () => {
      if ((document.getElementById('onTripCabSheetSelect')?.value || '__new__') === '__new__') {
        populateOnTripCabVendorCatalog();
      }
    });
    document.getElementById('onTripCabVendorSelect')?.addEventListener('change', (e) => {
      const vInput = document.getElementById('onTripVendor');
      if (!vInput) return;
      if (e.target.value === '__custom__') {
        vInput.value = '';
        vInput.focus();
      } else {
        vInput.value = e.target.value;
      }
    });

    document.getElementById('cpPoolSelect')?.addEventListener('change', (e) => {
      document.getElementById('cpNewPoolNameWrap')?.classList.toggle('hidden', e.target.value !== '__new__');
    });

    document.getElementById('formCreatePool')?.addEventListener('submit', e => {
      e.preventDefault();
      const b = state.bookings.find(x => x.id === modalContext.bookingId);
      if (!b) return;
      if (!Array.isArray(b.addonPools)) b.addonPools = [];
      const selP = document.getElementById('cpPoolSelect')?.value || '__new__';
      const amt = Math.max(0, Number(document.getElementById('cpAmount')?.value) || 0);
      const dt = document.getElementById('cpDate')?.value || TODAY;
      const taxType = document.getElementById('cpTaxType')?.value || 'non_gst';
      const mode = document.getElementById('cpMode')?.value || 'Cash';
      const notes = (document.getElementById('cpNotes')?.value || '').trim();
      let poolId = '';
      let poolName = '';
      let isNew = false;
      if (selP === '__new__') {
        poolName = (document.getElementById('cpPoolName')?.value || '').trim();
        if (!poolName) {
          showToast('Please enter a pool name.');
          document.getElementById('cpPoolName')?.focus();
          return;
        }
        poolId = generateId('POOL');
        b.addonPools.push({ id: poolId, name: poolName, taxType, mode, createdAt: Date.now() });
        isNew = true;
      } else {
        poolId = selP;
        const ep = b.addonPools.find(p => p.id === selP);
        poolName = ep?.name || 'Add-On Pool';
      }
      if (amt > 0) {
        const gst = taxType === 'gst' ? Math.round(amt * 0.05) : 0;
        const gross = amt + gst;
        state.ledger.unshift({
          id: generateId('TXN'),
          date: dt,
          type: 'inflow',
          bookingId: b.id,
          party: b.clientName,
          description: `Add-On Pool Collected (${poolName})${notes ? ': ' + notes : ''}${taxType === 'gst' ? ` (Net ${formatINR(amt)} + 5% GST ${formatINR(gst)})` : ' (Non-GST)'}`,
          mode,
          ref: notes || 'POOL',
          amount: gross,
          netAmount: amt,
          gstAmount: gst,
          billingScope: 'addon',
          taxType,
          fundingSource: 'addon_pool',
          addonPoolId: poolId,
          addonPoolName: poolName
        });
      }
      b.updatedAt = Date.now();
      recordAudit(isNew ? 'Add-On Pool Created' : 'Add-On Pool Topped Up', `${poolName}${amt > 0 ? ' • ' + formatINR(amt) : ' (empty pool)'}`, b.id);
      saveState();
      document.getElementById('modalCreatePool')?.classList.add('hidden');
      renderAll();
      showToast(isNew
        ? (amt > 0 ? `Created pool "${poolName}" with ${formatINR(amt)} collected!` : `Created empty pool "${poolName}"!`)
        : (amt > 0 ? `Added ${formatINR(amt)} to pool "${poolName}"!` : `Pool "${poolName}" updated.`));
    });

    document.getElementById('formOnTrip').addEventListener('submit', e => {
      e.preventDefault();
      const b = state.bookings.find(x => x.id === modalContext.bookingId);
      if (!b) return;
      const cat = document.getElementById('onTripCategory').value;
      const dt = document.getElementById('onTripDate').value;
      const vendor = document.getElementById('onTripVendor').value.trim();
      const otScopePre = document.getElementById('onTripBillingScope')?.value || 'addon';
      const isOtIncluded = otScopePre === 'included';
      const charged = isOtIncluded ? 0 : (Number(document.getElementById('onTripCharged').value) || 0);
      const cost = Number(document.getElementById('onTripCost').value) || 0;
      const notes = document.getElementById('onTripNotes').value.trim();
      const paidNow = document.getElementById('onTripPaidNow').checked;
      const paidBy = document.getElementById('onTripPaidBy').value;
      const isOpsPaid = paidNow && paidBy === 'ops';
      const mode = document.getElementById('onTripPayMode').value;
      const ref = isOpsPaid
        ? (document.getElementById('onTripOpsBillRef').value.trim() || 'OPS-PETTY')
        : (document.getElementById('onTripPayRef').value.trim() || 'ONTRIP');
      const opsName = document.getElementById('onTripOpsName').value.trim() || currentUser?.name || 'Ops Team';

      const otScope = document.getElementById('onTripBillingScope')?.value || 'addon';
      const isOtAddon = otScope === 'addon';
      let otPoolId = '';
      let otPoolName = '';
      let otTaxType = 'non_gst';
      let otCollectMode = 'Cash';
      if (isOtAddon) {
        if (!Array.isArray(b.addonPools)) b.addonPools = [];
        const selP = document.getElementById('onTripPoolSelect')?.value || '__new__';
        otTaxType = document.getElementById('onTripTaxType')?.value || 'non_gst';
        otCollectMode = document.getElementById('onTripCollectMode')?.value || 'Cash';
        if (selP === '__new__') {
          otPoolName = (document.getElementById('onTripNewPoolName')?.value || '').trim() || cat.split('(')[0].trim() || 'On-Trip Add-On';
          otPoolId = generateId('POOL');
          b.addonPools.push({ id: otPoolId, name: otPoolName, taxType: otTaxType, mode: otCollectMode, createdAt: Date.now() });
          b.updatedAt = Date.now();
        } else {
          otPoolId = selP;
          const ep = b.addonPools.find(p => p.id === selP);
          otPoolName = ep?.name || 'On-Trip Add-On';
        }
        const collectedNow = Boolean(document.getElementById('onTripCollectedNow')?.checked);
        const collectedAmt = Number(document.getElementById('onTripCollectedAmt')?.value) || 0;
        if (collectedNow && collectedAmt > 0) {
          const isGstCol = otTaxType === 'gst';
          const netCol = isGstCol ? Math.round(collectedAmt / 1.05) : collectedAmt;
          const gstCol = isGstCol ? (collectedAmt - netCol) : 0;
          state.ledger.unshift({
            id: generateId('TXN'),
            date: dt,
            type: 'inflow',
            bookingId: b.id,
            party: b.clientName,
            description: `On-Trip Add-On Collected: ${otPoolName} (${isGstCol ? 'GST' : 'Non-GST'})`,
            mode: otCollectMode,
            ref: 'ADDON-' + otPoolId,
            amount: collectedAmt,
            gstAmount: gstCol,
            billingScope: 'addon',
            taxType: otTaxType,
            addonPoolId: otPoolId,
            addonPoolName: otPoolName
          });
          recordAudit('Add-On Collected', `Collected ${formatINR(collectedAmt)} (${otTaxType}) for ${otPoolName}`, b.id);
        }
      }

      const isExtraCab = cat === 'Extra Cab / Transfer';
      const linkToCabSheet = isExtraCab && Boolean(document.getElementById('onTripLinkCabSheet')?.checked);
      if (linkToCabSheet) {
        if (!Array.isArray(state.cabSheets)) state.cabSheets = [];
        const selSheetId = document.getElementById('onTripCabSheetSelect')?.value || '__new__';
        const cabIsland = document.getElementById('onTripCabIsland')?.value || 'Port Blair';
        const catVendorVal = document.getElementById('onTripCabVendorSelect')?.value || '';
        const dirVendor = (selSheetId === '__new__' && catVendorVal && catVendorVal !== '__custom__')
          ? catVendorVal
          : (vendor || 'Local Cab Vendor');
        let sheet = selSheetId !== '__new__' ? state.cabSheets.find(s => s.id === selSheetId) : null;
        if (!sheet) {
          sheet = {
            id: generateId('CAB'),
            bookingId: b.id,
            clientName: b.clientName,
            vendorName: dirVendor,
            island: normalizeCabIslandForCatalog(cabIsland),
            driverInfo: '',
            duties: [],
            chargedAmount: 0,
            totalCost: 0,
            dueBy: dt || TODAY,
            status: 'sent_for_payment',
            updatedAt: Date.now()
          };
          state.cabSheets.unshift(sheet);
        } else if (sheet.status === 'draft') {
          sheet.status = 'sent_for_payment';
        }
        if (!Array.isArray(sheet.duties)) sheet.duties = [];
        const dutyRoute = (notes || 'Extra On-Trip Cab').trim();
        const normRoute = dutyRoute.toLowerCase();
        const dupDuty = sheet.duties.find(d =>
          d &&
          String(d.date || '') === String(dt || '') &&
          Number(d.cost || 0) === Number(cost || 0) &&
          String(d.route || '').trim().toLowerCase() === normRoute &&
          String(d.addonPoolId || '') === String(otPoolId || '')
        );
        if (dupDuty) {
          showToast(`Duplicate skipped — matching duty already exists on Cab Sheet ${sheet.id}.`);
          return;
        }
        sheet.duties.push({
          id: 'D-OT-' + Date.now(),
          date: dt,
          route: dutyRoute,
          description: `${dirVendor || sheet.vendorName} — ${notes}`,
          vehicle: 'Extra Cab',
          cost: cost,
          isAdditional: true,
          billingScope: isOtAddon ? 'addon' : (isOtIncluded ? 'included' : 'package'),
          addonPoolId: otPoolId,
          addonPoolName: otPoolName
        });
        sheet.totalCost = sheet.duties.reduce((sum, d) => sum + (Number(d.cost) || 0), 0);
        sheet.updatedAt = Date.now();
        b.updatedAt = Date.now();
        if (otScope === 'package' && charged > 0) {
          b.sellingPrice = (Number(b.sellingPrice) || 0) + charged;
        }
        if (typeof syncCabSheetsToVendors === 'function') syncCabSheetsToVendors();
        const linkedVId = isOtAddon ? `V-CAB-${sheet.id}-${otPoolId}` : `V-CAB-${sheet.id}`;
        const linkedV = (b.vendors || []).find(v => v.id === linkedVId);
        if (paidNow && !isOpsPaid && cost > 0) {
          if (linkedV) {
            linkedV.paidAmount = (Number(linkedV.paidAmount) || 0) + cost;
            linkedV.status = linkedV.paidAmount >= linkedV.totalCost ? 'settled' : 'balance_due';
          }
          if (typeof syncCabSheetsToVendors === 'function') syncCabSheetsToVendors();
          sheet.updatedAt = Date.now();
          state.ledger.unshift({
            id: generateId('TXN'),
            date: dt,
            type: 'outflow',
            vendorType: 'cab',
            bookingId: b.id,
            vendorId: linkedVId,
            party: sheet.vendorName,
            description: isOtAddon ? `Extra Cab (${otPoolName}): ${notes}` : `Extra Cab: ${notes}`,
            mode: isOtAddon ? otCollectMode : mode,
            ref,
            amount: cost,
            fundingSource: isOtAddon ? 'addon_pool' : 'package_pool',
            addonPoolId: otPoolId,
            addonPoolName: otPoolName
          });
        } else if (isOpsPaid && cost > 0) {
          if (!state.pettyExpenses) state.pettyExpenses = [];
          state.pettyExpenses.unshift({
            id: generateId('PET'),
            bookingId: b.id,
            clientName: b.clientName,
            opsName,
            category: 'Extra Cab',
            notes: `${vendor || sheet.vendorName} — ${notes}${ref ? ' (' + ref + ')' : ''}`,
            date: dt,
            submittedAt: TODAY,
            dueBy: addDays(TODAY, 2),
            chargedAmount: charged,
            amount: cost,
            status: 'claimed',
            refundRef: '',
            linkedVendorId: linkedVId
          });
        }
        recordAudit('Extra Cab Logged', `Added directly to Cab Sheet ${sheet.id} (single entry, no duplicate)`, b.id);
        saveState();
        document.getElementById('modalOnTrip').classList.add('hidden');
        renderAll();
        showToast(`Extra Cab added to Cab Sheet ${sheet.id} (single entry — no duplicate)!`);
        return;
      }

      const newV = {
        id: 'V-OT-' + Date.now(),
        type: 'extra',
        isOnTrip: true,
        billingScope: isOtAddon ? 'addon' : (isOtIncluded ? 'included' : 'package'),
        addonPoolId: otPoolId,
        addonPoolName: otPoolName,
        paidBy: paidNow ? paidBy : 'unpaid',
        name: `${vendor} (${cat.split('(')[0].trim()})`,
        email: 'ops@trytrabby.com',
        location: isOtAddon ? `Add-On Pool: ${otPoolName}` : (isOtIncluded ? 'Package Included (Cost Only)' : 'Package Upgrade (Billed)'),
        checkIn: dt,
        nightsOrRoute: notes,
        chargedAmount: charged,
        totalCost: cost,
        paidAmount: paidNow ? cost : 0,
        status: paidNow ? 'settled' : 'advance_due',
        advanceDueDate: dt,
        balanceDueDate: dt,
        confRef: paidNow ? ref : ''
      };
      b.vendors.push(newV);
      if (otScope === 'package' && charged > 0) {
        b.sellingPrice = (Number(b.sellingPrice) || 0) + charged;
      }

      if (paidNow && !isOpsPaid) {
        state.ledger.unshift({
          id: generateId('TXN'),
          date: dt,
          type: 'outflow',
          vendorType: 'extra',
          bookingId: b.id,
          vendorId: newV.id,
          party: newV.name,
          description: isOtAddon ? `On-Trip Add-On (${otPoolName}): ${notes}` : `On-Trip Add-On: ${notes}`,
          mode: isOtAddon ? otCollectMode : mode,
          ref,
          amount: cost,
          fundingSource: isOtAddon ? 'addon_pool' : 'package_pool',
          addonPoolId: otPoolId,
          addonPoolName: otPoolName
        });
      } else if (isOpsPaid && cost > 0) {
        if (!state.pettyExpenses) state.pettyExpenses = [];
        state.pettyExpenses.unshift({
          id: generateId('PET'),
          bookingId: b.id,
          clientName: b.clientName,
          opsName,
          category: cat.split('(')[0].trim(),
          notes: `${vendor} — ${notes}${ref ? ' (' + ref + ')' : ''}`,
          date: dt,
          submittedAt: TODAY,
          dueBy: addDays(TODAY, 2),
          chargedAmount: charged,
          amount: cost,
          status: 'claimed',
          refundRef: '',
          linkedVendorId: newV.id
        });
      }
      saveState();
      document.getElementById('modalOnTrip').classList.add('hidden');
      renderAll();
      showToast(isOpsPaid
        ? `On-Trip Add-On saved & added to Petty Accounting for ${opsName} (${formatINR(cost)})!`
        : `On-Trip Add-On saved! Charged ${formatINR(charged)} • Vendor Cost ${formatINR(cost)}`);
    });

    let pendingReverseTxnKey = null;

    function getVendorLedgerOutflows(booking, vendor) {
      if (!booking || !vendor) return [];
      return (state.ledger || []).filter(t =>
        t && t.type === 'outflow' && t.bookingId === booking.id &&
        (t.vendorId === vendor.id || (!t.vendorId && t.party === vendor.name))
      );
    }

    function recomputeVendorStatusAfterReversal(v) {
      const paid = Math.max(0, Number(v.paidAmount) || 0);
      const cost = Math.max(0, Number(v.totalCost) || 0);
      v.paidAmount = paid;
      if (cost > 0 && paid >= cost) {
        v.status = 'settled';
      } else if (paid > 0) {
        v.status = 'balance_due';
        if (v.type === 'hotel' && v.checkIn) v.balanceDueDate = addDays(v.checkIn, -1);
      } else {
        v.status = 'advance_due';
        if (v.type === 'hotel' && v.checkIn) v.balanceDueDate = addDays(v.checkIn, -1);
      }
    }

    let pendingReverseReceiptId = null;
    let pendingDeleteBookingId = null;

    function deleteBookingPermanent(bookingId) {
      if (currentUser?.role !== 'super_admin') {
        showToast('Only Super Admin can delete a package.');
        return;
      }
      const b = state.bookings.find(x => x.id === bookingId);
      if (!b) return;
      state.bookings = state.bookings.filter(x => x.id !== bookingId);
      state.deletedBookingIds = Array.from(new Set([...(state.deletedBookingIds || []), bookingId]));
      expandedPipelineIds.delete(bookingId);
      if (typeof recordAudit === 'function') {
        recordAudit('DELETE_BOOKING', `Deleted duplicate/mistaken package ${b.id} (${b.clientName || 'Unknown'})`, b.id);
      }
      pendingDeleteBookingId = null;
      saveState();
      renderAll();
      showToast(`Deleted ${b.id} permanently.`);
    }

    function reverseClientReceipt(txnId) {
      if (currentUser?.role !== 'super_admin') {
        showToast('Only Super Admin can reverse client receipts.');
        return;
      }
      const t = (state.ledger || []).find(x => x.id === txnId && x.type === 'inflow');
      if (!t) return;
      if (isMonthLocked && isMonthLocked(t.date)) {
        showToast(`Month ${String(t.date || '').slice(0, 7)} is locked. Unlock it in Reports before reversing receipts.`);
        return;
      }
      const b = state.bookings.find(x => x.id === t.bookingId);
      const isAddon = t.billingScope === 'addon' && Boolean(t.addonPoolId);
      if (!isAddon && b) {
        b.clientPaid = Math.max(0, (Number(b.clientPaid) || 0) - (Number(t.amount) || 0));
        // Keep installment status consistent with updated Core Package paid total
        let running = 0;
        const advPaid = Math.max(0, b.clientPaid - (b.installments || []).reduce((s, i) => s + (Number(i.amount) || 0), 0));
        let remForInst = b.clientPaid;
        (b.installments || []).forEach(inst => {
          const amt = Number(inst.amount) || 0;
          if (remForInst >= amt && amt > 0) {
            inst.status = 'paid';
            remForInst -= amt;
          } else {
            inst.status = 'pending';
          }
          running += amt;
        });
      }
      state.ledger = (state.ledger || []).filter(x => x.id !== txnId);
      state.deletedLedgerIds = Array.from(new Set([...(state.deletedLedgerIds || []), txnId]));
      if (typeof recordAudit === 'function') {
        recordAudit('REVERSE_CLIENT_RECEIPT', `Reversed ${isAddon ? 'Add-On Pool' : 'Core Package'} receipt ${formatINR(t.amount)} for ${t.bookingId} (${t.ref || t.mode})`);
      }
      pendingReverseReceiptId = null;
      saveState();
      renderAll();
      showToast(`Reversed receipt of ${formatINR(t.amount)}!`);
    }

    function reverseVendorPayment(bookingId, vendorId, txnId) {
      const b = state.bookings.find(x => x.id === bookingId);
      const v = b?.vendors.find(x => x.id === vendorId);
      if (!b || !v) return false;
      if (txnId === '__reset_zero__') {
        v.paidAmount = 0;
        recomputeVendorStatusAfterReversal(v);
      } else {
        const txn = (state.ledger || []).find(t => t.id === txnId);
        if (!txn) return false;
        if (isMonthLocked(txn.date)) {
          showToast(`Month ${(txn.date || '').slice(0, 7)} is locked. Unlock it in Reports first.`);
          return false;
        }
        const amt = Number(txn.amount) || 0;
        v.paidAmount = Math.max(0, (Number(v.paidAmount) || 0) - amt);
        recomputeVendorStatusAfterReversal(v);
        if (txn.creditNoteId && Array.isArray(state.vendorCredits)) {
          const cr = state.vendorCredits.find(c => c.id === txn.creditNoteId);
          if (cr) {
            const curRem = cr.remainingAmount !== undefined ? Number(cr.remainingAmount) : 0;
            const maxAmt = Number(cr.amount) || curRem + amt;
            cr.remainingAmount = Math.min(maxAmt, curRem + amt);
            cr.status = 'open';
            cr.updatedAt = Date.now();
            recordAudit('Credit Note Restored', `Restored ${formatINR(amt)} to ${cr.vendorName} credit (${cr.id})`, bookingId);
          }
        }
        state.deletedLedgerIds = Array.from(new Set([...(state.deletedLedgerIds || []), txn.id]));
        state.ledger = (state.ledger || []).filter(t => t.id !== txn.id);
        recordAudit('Payment Reversed', `Reversed ${formatINR(amt)} for ${v.name} (${txn.date || 'no date'})`, bookingId);
      }
      if (txnId === '__reset_zero__') {
        recordAudit('Vendor Reset', `Reset paid amount to ₹0 for ${v.name}`, bookingId);
      }
      pendingReverseTxnKey = null;
      saveState();
      renderAll();
      renderEditVendorPayments(b, v);
      showToast(`Reversed payment for ${v.name}. Status: ${v.status.replace('_', ' ')}`);
      return true;
    }

    function renderEditVendorPayments(b, v) {
      const sec = document.getElementById('editVendorPaymentsSection');
      const list = document.getElementById('editVendorPaymentsList');
      const sum = document.getElementById('editVendorPaidSummary');
      if (!sec || !list || !sum) return;
      const txns = getVendorLedgerOutflows(b, v);
      const paid = Number(v.paidAmount) || 0;
      if (paid <= 0 && !txns.length) {
        sec.classList.add('hidden');
        list.innerHTML = '';
        return;
      }
      sec.classList.remove('hidden');
      sum.textContent = `Paid: ${formatINR(paid)} / ${formatINR(Number(v.totalCost) || 0)}`;
      if (txns.length) {
        list.innerHTML = txns.map(t => {
          const armed = pendingReverseTxnKey === t.id;
          return `
            <div class="flex items-center justify-between gap-2 bg-white rounded-lg border border-rose-200/80 px-2.5 py-2 text-xs">
              <div class="min-w-0">
                <div class="font-bold text-slate-900">${formatINR(t.amount)} <span class="font-normal text-slate-500">• ${escapeAttr(formatDateShort(t.date || ''))}${t.mode ? ' • ' + escapeAttr(t.mode) : ''}</span></div>
                <div class="text-[11px] text-slate-500 truncate">${escapeAttr(t.description || 'Vendor Payment')}${t.ref ? ' • Ref: ' + escapeAttr(t.ref) : ''}</div>
              </div>
              <button type="button" data-rev-txn="${escapeAttr(t.id)}" class="shrink-0 px-2.5 py-1 rounded-md text-[11px] font-semibold border transition ${armed ? 'bg-rose-600 text-white border-rose-600' : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200'}">
                ${armed ? 'Confirm Reverse?' : 'Reverse'}
              </button>
            </div>`;
        }).join('');
      } else {
        const armed = pendingReverseTxnKey === '__reset_zero__';
        list.innerHTML = `
          <div class="flex items-center justify-between gap-2 bg-white rounded-lg border border-rose-200/80 px-2.5 py-2 text-xs">
            <div class="text-[11px] text-slate-600">No linked ledger row found for this paid amount.</div>
            <button type="button" data-rev-txn="__reset_zero__" class="shrink-0 px-2.5 py-1 rounded-md text-[11px] font-semibold border transition ${armed ? 'bg-rose-600 text-white border-rose-600' : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200'}">
              ${armed ? 'Confirm Reset?' : 'Reset Paid to ₹0'}
            </button>
          </div>`;
      }
      list.querySelectorAll('[data-rev-txn]').forEach(btn => {
        btn.addEventListener('click', () => {
          const txnId = btn.dataset.revTxn;
          if (pendingReverseTxnKey !== txnId) {
            pendingReverseTxnKey = txnId;
            renderEditVendorPayments(b, v);
            return;
          }
          reverseVendorPayment(b.id, v.id, txnId);
        });
      });
    }

    document.getElementById('formEditVendor').addEventListener('submit', e => {
      e.preventDefault();
      const b = state.bookings.find(x => x.id === modalContext.bookingId);
      const v = b?.vendors.find(x => x.id === modalContext.vendorId);
      if (!v) return;
      v.name = document.getElementById('editVendorName').value.trim();
      v.location = document.getElementById('editVendorLoc').value.trim();
      v.checkIn = document.getElementById('editVendorDate').value;
      v.nightsOrRoute = document.getElementById('editVendorSpec').value.trim();
      const newCharged = Number(document.getElementById('editVendorCharged').value) || 0;
      const chargedDelta = newCharged - (Number(v.chargedAmount) || 0);
      v.chargedAmount = newCharged;
      v.totalCost = Number(document.getElementById('editVendorCost').value) || 0;
      if ((v.isOnTrip || v.cabSheetId) && chargedDelta !== 0) {
        b.sellingPrice = Math.max(0, (Number(b.sellingPrice) || 0) + chargedDelta);
      }
      if (v.cabSheetId) {
        const sheet = (state.cabSheets || []).find(c => c.id === v.cabSheetId);
        if (sheet) {
          sheet.chargedAmount = newCharged;
          sheet.totalCost = v.totalCost;
        }
      }
      if (document.getElementById('evVessel')) v.vessel = document.getElementById('evVessel').value;
      if (document.getElementById('evPnr')) v.pnr = document.getElementById('evPnr').value.trim();
      if (document.getElementById('evSlot')) v.slot = document.getElementById('evSlot').value.trim();
      if (document.getElementById('evRoomCategory')) v.roomCategory = document.getElementById('evRoomCategory').value.trim();
      if (document.getElementById('evMealPlan')) v.mealPlan = document.getElementById('evMealPlan').value;
      if (document.getElementById('evIsDelayed')) v.isDelayed = Boolean(document.getElementById('evIsDelayed').checked);
      v.balanceDueDate = v.type === 'ferry' ? v.advanceDueDate : addDays(v.checkIn, -1);
      if (v.paidAmount >= v.totalCost && v.totalCost > 0) v.status = 'settled';
      recordAudit('Vendor Edited', `Updated ${v.name} (Cost: ${formatINR(v.totalCost)}, Charged: ${formatINR(v.chargedAmount)})`, b.id);
      saveState();
      document.getElementById('modalEditVendor').classList.add('hidden');
      renderAll();
      showToast(`Updated ${v.name}!`);
    });

    function populateCabVendors() {
      const isl = document.getElementById('cabIslandSelect').value;
      const vSel = document.getElementById('cabVendorName');
      const vCust = document.getElementById('cabVendorCustom');
      const list = CAB_VENDOR_CATALOG[isl] || ['Arasu'];
      vSel.innerHTML = list.map(v => `<option value="${v}">${v}</option>`).join('') + '<option value="__custom__">+ Other Vendor...</option>';
      vCust.classList.add('hidden');
      vCust.required = false;
    }
    document.getElementById('cabIslandSelect').addEventListener('change', populateCabVendors);
    document.getElementById('cabVendorName').addEventListener('change', e => {
      const isCust = e.target.value === '__custom__';
      const vCust = document.getElementById('cabVendorCustom');
      vCust.classList.toggle('hidden', !isCust);
      vCust.required = isCust;
    });
    document.getElementById('btnAddCabDutyRow').addEventListener('click', () => addCabDutyRow(TODAY, '', 'Cab 4 / Cab 7 Seater'));
    document.getElementById('cabStatusFilter').addEventListener('change', () => { renderCabs(); if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } }; });
    document.getElementById('cabVendorFilter')?.addEventListener('change', renderCabs);
    document.getElementById('cabSortSelect')?.addEventListener('change', renderCabs);
    document.getElementById('cabSearchInput')?.addEventListener('input', renderCabs);
    document.getElementById('btnCabClearFilters')?.addEventListener('click', () => {
      const s = document.getElementById('cabSearchInput'); if (s) s.value = '';
      const i = document.getElementById('cabIslandFilter'); if (i) i.value = 'all';
      const v = document.getElementById('cabVendorFilter'); if (v) v.value = 'all';
      const st = document.getElementById('cabStatusFilter'); if (st) st.value = 'all';
      const so = document.getElementById('cabSortSelect'); if (so) so.value = 'newest';
      renderCabs();
    });
    document.getElementById('cabIslandFilter').addEventListener('change', () => { renderCabs(); if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } }; });
    ['dailyCabDate', 'dailyCabVendorFilter', 'dailyCabIslandFilter'].forEach(id => {
      document.getElementById(id)?.addEventListener('change', () => { renderDailyCabMovement(); if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } }; });
    });
    document.getElementById('btnDailyCabToday')?.addEventListener('click', () => {
      const el = document.getElementById('dailyCabDate');
      if (el) el.value = TODAY;
      renderDailyCabMovement();
    });
    document.getElementById('btnDailyCabTomorrow')?.addEventListener('click', () => {
      const el = document.getElementById('dailyCabDate');
      if (el) el.value = addDays(TODAY, 1);
      renderDailyCabMovement();
    });
    document.getElementById('btnDailyCabCsv')?.addEventListener('click', downloadDailyCabCsv);
    document.getElementById('btnDailyCabPrint')?.addEventListener('click', printDailyCabSheet);
    document.getElementById('btnDailyCabWa')?.addEventListener('click', copyDailyCabWhatsApp);

    function syncCabLegacyUI() {
      const isLegacy = Boolean(document.getElementById('cabLegacyGuestChk')?.checked);
      const wrap = document.getElementById('cabExistingBookingWrap');
      const fields = document.getElementById('cabLegacyFields');
      const searchInp = document.getElementById('cabBookingSearch');
      const hidInp = document.getElementById('cabBookingSelect');
      const legName = document.getElementById('cabLegacyName');
      if (wrap) wrap.classList.toggle('hidden', isLegacy);
      if (fields) fields.classList.toggle('hidden', !isLegacy);
      if (searchInp) searchInp.required = !isLegacy;
      if (hidInp) hidInp.required = !isLegacy;
      if (legName) legName.required = isLegacy;
    }
    document.getElementById('cabLegacyGuestChk')?.addEventListener('change', () => { syncCabLegacyUI(); refreshCabDutyPoolDropdowns(); renderCabExistingSheetsBanner(document.getElementById('cabBookingSelect')?.value || ''); });

    let editingCabSheetId = null;

    function resetCabSheetFormMode() {
      editingCabSheetId = null;
      const titleEl = document.getElementById('cabFormTitle');
      const cancelBtn = document.getElementById('btnCabCancelEdit');
      const submitLbl = document.getElementById('btnCabSubmitLabel');
      if (titleEl) titleEl.textContent = 'New Cab Duty Sheet';
      if (cancelBtn) cancelBtn.classList.add('hidden');
      if (submitLbl) submitLbl.textContent = 'Save & Generate Vendor Billing Link';
    }

    function renderCabExistingSheetsBanner(bookingId) {
      const banner = document.getElementById('cabExistingSheetsBanner');
      if (!banner) return;
      const isLegacy = Boolean(document.getElementById('cabLegacyGuestChk')?.checked);
      if (isLegacy || !bookingId || editingCabSheetId) {
        banner.classList.add('hidden');
        banner.innerHTML = '';
        return;
      }
      const existing = (state.cabSheets || []).filter(s => s.bookingId === bookingId);
      if (!existing.length) {
        banner.classList.add('hidden');
        banner.innerHTML = '';
        return;
      }
      const statusBadge = (st) => {
        if (st === 'cleared') return 'bg-emerald-100 text-emerald-800';
        if (st === 'sent_for_payment') return 'bg-amber-100 text-amber-800';
        return 'bg-slate-200 text-slate-700';
      };
      const statusLabel = (st) => st === 'cleared' ? 'Cleared' : st === 'sent_for_payment' ? 'Sent for Pay' : 'Pending';
      banner.classList.remove('hidden');
      banner.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-1.5">
          <p class="text-[11px] font-bold text-brand-900">
            ${existing.length} existing cab ${existing.length === 1 ? 'sheet' : 'sheets'} found for this guest
          </p>
          <span class="text-[10px] text-slate-600">Edit existing or keep adding a new sheet</span>
        </div>
        <div class="space-y-1.5">
          ${existing.map(s => `
            <div class="flex items-center justify-between gap-2 bg-white border border-cyan-200 rounded-lg px-2.5 py-2 text-xs">
              <div class="min-w-0">
                <div class="font-semibold text-slate-800 truncate">${escapeAttr(s.id)} • ${escapeAttr(s.island || '')} • ${escapeAttr(s.vendorName || '')}</div>
                <div class="text-[11px] text-slate-500 flex flex-wrap items-center gap-1.5 mt-0.5">
                  <span>${(s.duties || []).length} ${(s.duties || []).length === 1 ? 'duty' : 'duties'}</span>
                  <span>•</span>
                  <span class="tabular-nums font-medium">${formatINR(Number(s.totalCost) || 0)}</span>
                  <span class="px-1.5 py-0.5 rounded text-[10px] font-semibold ${statusBadge(s.status)}">${statusLabel(s.status)}</span>
                </div>
              </div>
              <button type="button" data-edit-cab-sheet="${escapeAttr(s.id)}" class="shrink-0 px-2.5 py-1 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-[11px] font-semibold transition">Edit</button>
            </div>
          `).join('')}
        </div>
      `;
      banner.querySelectorAll('[data-edit-cab-sheet]').forEach(btn => {
        btn.addEventListener('click', () => loadCabSheetIntoForm(btn.getAttribute('data-edit-cab-sheet')));
      });
    }

    function loadCabSheetIntoForm(sheetId) {
      const sheet = (state.cabSheets || []).find(x => x.id === sheetId);
      if (!sheet) return;
      editingCabSheetId = sheet.id;
      const titleEl = document.getElementById('cabFormTitle');
      const cancelBtn = document.getElementById('btnCabCancelEdit');
      const submitLbl = document.getElementById('btnCabSubmitLabel');
      if (titleEl) titleEl.textContent = `Edit Cab Duty Sheet (${sheet.id})`;
      if (cancelBtn) cancelBtn.classList.remove('hidden');
      if (submitLbl) submitLbl.textContent = `Save Changes (${sheet.id})`;

      // Ensure legacy mode is off when loading a booking-linked sheet
      const legChk = document.getElementById('cabLegacyGuestChk');
      if (legChk) legChk.checked = false;
      syncCabLegacyUI();

      const b = (state.bookings || []).find(x => x.id === sheet.bookingId);
      const hid = document.getElementById('cabBookingSelect');
      const srch = document.getElementById('cabBookingSearch');
      if (hid) hid.value = sheet.bookingId || '';
      if (srch) srch.value = b ? `${b.id} — ${b.clientName}` : `${sheet.bookingId} — ${sheet.clientName || ''}`;

      const islSel = document.getElementById('cabIslandSelect');
      if (islSel && sheet.island) islSel.value = sheet.island;
      populateCabVendors();
      const vendSel = document.getElementById('cabVendorName');
      const vendCustom = document.getElementById('cabVendorCustom');
      if (vendSel) {
        const hasOpt = Array.from(vendSel.options).some(o => o.value === sheet.vendorName);
        if (hasOpt) {
          vendSel.value = sheet.vendorName;
          if (vendCustom) { vendCustom.classList.add('hidden'); vendCustom.value = ''; }
        } else {
          vendSel.value = '__custom__';
          if (vendCustom) { vendCustom.classList.remove('hidden'); vendCustom.value = sheet.vendorName || ''; }
        }
      }
      const chgInp = document.getElementById('cabClientCharged');
      if (chgInp) chgInp.value = Number(sheet.chargedAmount) || 0;

      const box = document.getElementById('cabDutyRows');
      if (box) box.innerHTML = '';
      (sheet.duties || []).forEach(d => {
        const poolVal = d.billingScope === 'addon' && d.addonPoolId ? `addon:${d.addonPoolId}` : (d.billingScope === 'addon' ? 'addon:__new__' : 'package');
        addCabDutyRow(d.date || TODAY, d.route || '', d.vehicle || 'Cab 4 / Cab 7 Seater', d.pickupTime || '', poolVal);
        const lastRow = box?.lastElementChild;
        if (lastRow) {
          lastRow.dataset.existingCost = String(Number(d.cost) || 0);
          lastRow.dataset.isAdditional = d.isAdditional ? '1' : '';
        }
      });
      if (!(sheet.duties || []).length) {
        addCabDutyRow(TODAY, 'Airport Pickup → Hotel', 'Cab 4 / Cab 7 Seater');
      }
      renderCabExistingSheetsBanner('');
      document.getElementById('formCabSheet')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    document.getElementById('btnCabCancelEdit')?.addEventListener('click', () => {
      resetCabSheetFormMode();
      const form = document.getElementById('formCabSheet');
      if (form) form.reset();
      syncCabLegacyUI();
      const box = document.getElementById('cabDutyRows');
      if (box) box.innerHTML = '';
      populateCabVendors();
      addCabDutyRow(TODAY, 'Airport Pickup → Hotel', 'Cab 4 / Cab 7 Seater');
      renderCabExistingSheetsBanner('');
    });

    document.getElementById('formCabSheet').addEventListener('submit', e => {
      e.preventDefault();
      const selectedBId = document.getElementById('cabLegacyGuestChk')?.checked ? '' : (document.getElementById('cabBookingSelect')?.value || '');
      const duties = Array.from(document.querySelectorAll('.cab-duty-row')).map(r => {
        const poolMeta = parsePoolSelectValue(r.querySelector('.cd-pool')?.value || 'package', selectedBId);
        const preservedCost = Number(r.dataset.existingCost) || 0;
        const dutyObj = {
          date: r.querySelector('.cd-date').value,
          pickupTime: formatTime12h(r.querySelector('.cd-time')?.value || ''),
          route: r.querySelector('.cd-route').value.trim(),
          vehicle: r.querySelector('.cd-veh').value.trim(),
          cost: preservedCost,
          billingScope: poolMeta.billingScope,
          addonPoolId: poolMeta.addonPoolId,
          addonPoolName: poolMeta.addonPoolName
        };
        if (r.dataset.isAdditional === '1') dutyObj.isAdditional = true;
        return dutyObj;
      });
      if (!duties.length) { showToast('Add at least one cab duty.'); return; }

      const cabCharged = Number(document.getElementById('cabClientCharged')?.value) || 0;
      const isLegacy = Boolean(document.getElementById('cabLegacyGuestChk')?.checked);
      let b = null;

      if (isLegacy) {
        const guestName = document.getElementById('cabLegacyName').value.trim();
        if (!guestName) { showToast('Enter the guest name for Pre-App booking.'); return; }
        const guestPhone = document.getElementById('cabLegacyPhone').value.trim();
        const rawRef = document.getElementById('cabLegacyTripId').value.trim();
        const slug = guestName.replace(/[^A-Za-z0-9]/g, '').slice(0, 8) || 'Guest';
        const legacyExec = document.getElementById('cabLegacySalesExec')?.value || 'Anish';
        const legacyId = rawRef || `TT-PRE-${TODAY.slice(8, 10)}${TODAY.slice(5, 7)}-${slug}`;
        b = state.bookings.find(x => x.id === legacyId);
        if (!b) {
          b = {
            id: legacyId,
            salesExec: legacyExec,
            clientName: guestName,
            clientPhone: guestPhone || 'N/A',
            packageTitle: 'Pre-App / Legacy Package',
            pax: 'Legacy Pkg',
            startDate: duties[0]?.date || TODAY,
            createdAt: TODAY,
            sellingPrice: cabCharged,
            clientPaid: 0,
            installments: [],
            isLegacy: true,
            vendors: []
          };
          state.bookings.unshift(b);
        } else if (cabCharged > 0) {
          b.sellingPrice = (Number(b.sellingPrice) || 0) + cabCharged;
        }
      } else {
        const bId = document.getElementById('cabBookingSelect').value;
        b = state.bookings.find(x => x.id === bId);
        if (!b) { showToast('Select a guest booking or tick Pre-App / Legacy Guest.'); return; }
        if (!editingCabSheetId && cabCharged > 0) {
          b.sellingPrice = (Number(b.sellingPrice) || 0) + cabCharged;
        }
      }

      const chosenVendor = document.getElementById('cabVendorName').value === '__custom__'
        ? (document.getElementById('cabVendorCustom').value.trim() || 'Custom Cab Vendor')
        : document.getElementById('cabVendorName').value;
      const chosenIsland = document.getElementById('cabIslandSelect').value;

      if (editingCabSheetId) {
        const existingSheet = (state.cabSheets || []).find(x => x.id === editingCabSheetId);
        if (existingSheet) {
          const oldCharged = Number(existingSheet.chargedAmount) || 0;
          if (!isLegacy && b && cabCharged !== oldCharged) {
            b.sellingPrice = Math.max(0, (Number(b.sellingPrice) || 0) + (cabCharged - oldCharged));
          }
          existingSheet.bookingId = b.id;
          existingSheet.clientName = b.clientName;
          existingSheet.island = chosenIsland;
          existingSheet.vendorName = chosenVendor;
          existingSheet.duties = duties;
          existingSheet.chargedAmount = cabCharged;
          existingSheet.sellingApplied = cabCharged > 0;
          existingSheet.totalCost = duties.reduce((s, d) => s + (Number(d.cost) || 0), 0);
          existingSheet.updatedAt = Date.now();
          if (typeof syncCabSheetsToVendors === 'function' && (existingSheet.status === 'sent_for_payment' || existingSheet.status === 'cleared')) {
            syncCabSheetsToVendors();
          }
          saveState();
          if (sbClient) {
            try {
              sbClient.from('trytrabby_cab_forms').upsert({
                id: existingSheet.id,
                booking_id: existingSheet.bookingId,
                data: existingSheet,
                expires_at: existingSheet.expiresAt || null,
                pin_code: existingSheet.pinCode || null,
                is_locked: !!existingSheet.isLocked,
                updated_at: new Date().toISOString()
              }).then(({ error }) => {
                if (error) showToast('Saved locally — cloud sync error: ' + error.message);
              }, () => {});
            } catch (err) { console.warn('SalesOps:', err?.message || err); }
          }
          const updatedId = existingSheet.id;
          resetCabSheetFormMode();
          e.target.reset();
          syncCabLegacyUI();
          document.getElementById('cabDutyRows').innerHTML = '';
          populateCabVendors();
          addCabDutyRow(TODAY, 'Airport Pickup → Hotel', 'Cab 4 / Cab 7 Seater');
          renderCabExistingSheetsBanner('');
          renderAll();
          showToast(`Updated ${updatedId} & synced to cloud!`);
          return;
        }
        resetCabSheetFormMode();
      }

      const sheet = {
        id: (() => {
          const prefix = 'CAB-' + TODAY.slice(2, 4) + TODAY.slice(5, 7) + '-';
          const used = new Set([...(state.cabSheets || []).map(c => c.id), ...(state.deletedCabIds || [])]);
          let seq = (state.cabSheets || []).length + 1;
          while (used.has(prefix + String(seq).padStart(2, '0'))) seq++;
          return prefix + String(seq).padStart(2, '0');
        })(),
        bookingId: b.id,
        clientName: b.clientName,
        island: chosenIsland,
        vendorName: chosenVendor,
        vendorPhone: '', 
        status: 'pending_vendor',
        submittedAt: '',
        dueBy: '',
        driverInfo: '',
        duties,
        chargedAmount: cabCharged,
        sellingApplied: cabCharged > 0,
        totalCost: 0
      };
      if (typeof window.ensureCabSheetSecurity === 'function') window.ensureCabSheetSecurity(sheet);
      state.cabSheets.unshift(sheet);
      saveState();
      if (sbClient) {
        try { sbClient.from('trytrabby_cab_forms').upsert({ id: sheet.id, booking_id: sheet.bookingId, data: sheet, expires_at: sheet.expiresAt || null, pin_code: sheet.pinCode || null, is_locked: !!sheet.isLocked, updated_at: new Date().toISOString() }).then(() => {}, () => {}); } catch (err) { console.warn('SalesOps:', err?.message || err); }
      }
      e.target.reset();
      syncCabLegacyUI();
      document.getElementById('cabDutyRows').innerHTML = '';
      populateCabVendors();
      addCabDutyRow(TODAY, 'Airport Pickup → Hotel', 'Cab 4 / Cab 7 Seater');
      renderCabExistingSheetsBanner('');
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
        const pickupTime = formatTime12h(rowEl.querySelector('.cp-time')?.value || '');
        const cpPoolSel = rowEl.querySelector('.cp-pool');
        const poolMeta = cpPoolSel
          ? parsePoolSelectValue(cpPoolSel.value, sheet.bookingId)
          : {
              billingScope: rowEl.dataset.billingScope === 'addon' ? 'addon' : 'package',
              addonPoolId: rowEl.dataset.addonPoolId || '',
              addonPoolName: rowEl.dataset.addonPoolName || ''
            };
        if (rowEl.classList.contains('cab-portal-extra')) {
          updatedDuties.push({
            date: rowEl.querySelector('.cp-date').value,
            pickupTime,
            vehicle: rowEl.querySelector('.cp-veh').value.trim() || 'AC Cab',
            route: rowEl.querySelector('.cp-route').value.trim() || 'Additional On-Trip Cab',
            cost,
            isAdditional: true,
            billingScope: poolMeta.billingScope,
            addonPoolId: poolMeta.addonPoolId,
            addonPoolName: poolMeta.addonPoolName
          });
        } else {
          updatedDuties.push({
            date: rowEl.querySelector('.cp-date')?.value || rowEl.dataset.date || TODAY,
            pickupTime,
            vehicle: rowEl.querySelector('.cp-veh')?.value.trim() || rowEl.dataset.vehicle || 'Cab 4 / Cab 7 Seater',
            route: rowEl.querySelector('.cp-route')?.value.trim() || rowEl.dataset.route || 'Cab Duty',
            cost,
            billingScope: poolMeta.billingScope,
            addonPoolId: poolMeta.addonPoolId,
            addonPoolName: poolMeta.addonPoolName
          });
        }
      });
      sheet.duties = updatedDuties;
      sheet.totalCost = sum;
      sheet.driverInfo = document.getElementById('cabPortalDriver').value.trim();
      sheet.updatedAt = Date.now();

      if (sendForPayment) {
        sheet.status = 'sent_for_payment';
        sheet.submittedAt = TODAY;
        sheet.dueBy = addDays(TODAY, 3);
        syncCabSheetsToVendors();
      } else if (sheet.status === 'sent_for_payment' || sheet.status === 'cleared') {
        syncCabSheetsToVendors();
      }
      saveState();
      if (sbClient) {
        try { sbClient.from('trytrabby_cab_forms').upsert({ id: sheet.id, booking_id: sheet.bookingId, data: sheet, updated_at: new Date().toISOString() }).then(() => {}, () => {}); } catch (err) { console.warn('SalesOps:', err?.message || err); }
      }
      document.getElementById('modalCabPortal').classList.add('hidden');
      renderAll();
      showToast(sendForPayment ? `Sent for Payment! Due by ${formatDateShort(sheet.dueBy)} (3-Day SLA).` : 'Vendor bill draft saved.');
    }

    document.getElementById('shareBaseUrlOverride').addEventListener('input', e => {
      const val = e.target.value.trim();
      try { localStorage.setItem('trytrabby_base_url', val); } catch (err) { console.warn('SalesOps:', err?.message || err); }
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
    document.getElementById('btnOpsAddCabDuty')?.addEventListener('click', () => appendPortalCabDutyRow());
    document.getElementById('btnVendorAddExtraCab').addEventListener('click', () => appendVendorExtraCabRow());
    document.getElementById('btnCabSendPayment').addEventListener('click', () => saveCabPortalSubmission(true));

    // Mark cabSheet cleared if paid via Pay Vendor modal
    const origPaySubmit = document.getElementById('formPayVendor');
    origPaySubmit.addEventListener('submit', () => {
      const b = state.bookings.find(x => x.id === modalContext.bookingId);
      const v = b?.vendors.find(x => x.id === modalContext.vendorId);
      if (v && v.cabSheetId && b) {
        const sheet = state.cabSheets.find(x => x.id === v.cabSheetId);
        const allLines = b.vendors.filter(x => x.cabSheetId === v.cabSheetId);
        if (sheet && allLines.length && allLines.every(x => (Number(x.paidAmount) || 0) >= (Number(x.totalCost) || 0))) {
          sheet.status = 'cleared';
          saveState();
          renderCabs();
        }
      }
    });

    populateCabVendors();
    addCabDutyRow(TODAY, 'Port Blair Airport Pickup → Hotel', 'Cab 4 / Cab 7 Seater');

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
        div.dataset.billingScope = (d.billingScope === 'addon' && d.addonPoolId) ? 'addon' : 'package';
        div.dataset.addonPoolId = d.addonPoolId || '';
        div.dataset.addonPoolName = d.addonPoolName || '';
        div.innerHTML = `
          <div class="flex items-center justify-between">
            <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-200 text-amber-900">Additional On-Trip Cab</span>
            <button type="button" class="vp-del text-slate-400 hover:text-rose-600"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
            <input type="date" value="${d.date || TODAY}" class="vp-date sm:col-span-2 w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" required />
            <input type="text" value="${escapeAttr(formatTime12h(d.pickupTime || ''))}" placeholder="09:30 AM" class="vp-time sm:col-span-2 w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" title="Pickup Time (12-hr AM/PM)" />
            <select class="vp-veh sm:col-span-2 w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white">${CAB_VEHICLES.map(v => `<option value="${v}" ${v === d.vehicle ? 'selected' : ''}>${v}</option>`).join('')}</select>
            <input type="text" value="${(d.route || '').replace(/"/g, '&quot;')}" placeholder="Extra Trip / Route" class="vp-route sm:col-span-4 w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" required />
            <input type="number" min="0" value="${d.cost || 0}" placeholder="₹" class="vp-cost sm:col-span-2 w-full px-2 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg bg-white" />
          </div>`;
        div.querySelector('.vp-cost').addEventListener('input', recalcVp);
        div.querySelector('.vp-del').addEventListener('click', () => { div.remove(); recalcVp(); });
        list.appendChild(div);
        recalcVp();
        if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } };
      }

      list.innerHTML = '';
      sheet.duties.forEach(d => {
        if (d.isAdditional) { addVpExtraRow(d); }
        else {
          const div = document.createElement('div');
          div.className = 'vp-row p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2';
          div.dataset.date = d.date; div.dataset.vehicle = d.vehicle; div.dataset.route = d.route;
          div.dataset.billingScope = (d.billingScope === 'addon' && d.addonPoolId) ? 'addon' : 'package';
          div.dataset.addonPoolId = d.addonPoolId || '';
          div.dataset.addonPoolName = d.addonPoolName || '';
          div.innerHTML = `
            <div class="flex-1 min-w-0">
              <div class="text-xs font-bold text-slate-900">${formatDateShort(d.date)} • ${d.vehicle}</div>
              <div class="text-xs text-slate-600">${d.route}</div>
            </div>
            <div class="flex items-end gap-2 w-full sm:w-auto">
              <div class="flex-1 sm:w-28">
                <label class="block text-[10px] font-semibold text-slate-500 uppercase">Pickup Time</label>
                <input type="text" value="${escapeAttr(formatTime12h(d.pickupTime || ''))}" placeholder="09:30 AM" class="vp-time w-full px-2 py-1.5 text-xs sm:text-sm border border-slate-300 rounded-lg bg-white" />
              </div>
              <div class="flex-1 sm:w-28">
                <label class="block text-[10px] font-semibold text-slate-500 uppercase">Actual Cost (₹)</label>
                <input type="number" min="0" value="${d.cost || 0}" class="vp-cost w-full px-2.5 py-1.5 text-sm font-semibold border border-slate-300 rounded-lg bg-white" />
              </div>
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
          const pickupTime = formatTime12h(r.querySelector('.vp-time')?.value || '');
          if (r.classList.contains('vp-extra')) {
            duties.push({
              date: r.querySelector('.vp-date').value, pickupTime,
              vehicle: r.querySelector('.vp-veh').value.trim() || 'AC Cab',
              route: r.querySelector('.vp-route').value.trim() || 'Additional Cab',
              cost, isAdditional: true,
              billingScope: r.dataset.billingScope === 'addon' ? 'addon' : 'package',
              addonPoolId: r.dataset.addonPoolId || '',
              addonPoolName: r.dataset.addonPoolName || ''
            });
          } else {
            duties.push({
              date: r.dataset.date, pickupTime,
              vehicle: r.dataset.vehicle,
              route: r.dataset.route,
              cost,
              billingScope: r.dataset.billingScope === 'addon' ? 'addon' : 'package',
              addonPoolId: r.dataset.addonPoolId || '',
              addonPoolName: r.dataset.addonPoolName || ''
            });
          }
        });
        sheet.duties = duties;
        sheet.totalCost = sum;
        sheet.driverInfo = document.getElementById('vpDriver').value.trim();
        sheet.updatedAt = Date.now();
        if (isSubmit) {
          sheet.status = 'sent_for_payment';
          sheet.submittedAt = TODAY;
          sheet.dueBy = addDays(TODAY, 3);
        }
        try { localStorage.setItem('trytrabby_vendor_draft_' + sheet.id, JSON.stringify(sheet)); } catch (e) { console.warn('SalesOps:', e?.message || e); }
        return sheet;
      }

      document.getElementById('btnVpAddExtra').addEventListener('click', () => addVpExtraRow());
      async function persistVpSheetToCloud(updated) {
        if (!sbClient) return { ok: true };
        try {
          const { data: rpcRes, error: rpcErr } = await sbClient.rpc('submit_cab_form_secure', {
            p_id: updated.id,
            p_pin: window.__VP_UNLOCKED_PIN__ || '',
            p_payload: updated
          });
          if (!rpcErr && (!rpcRes || rpcRes.ok !== false)) {
            return { ok: true };
          }
          const reason = rpcRes?.error || rpcErr?.message || '';
          if (reason === 'locked' || reason === 'expired' || reason === 'invalid_pin') {
            return { ok: false, message: `Cannot save (${reason}). Please ask TryTrabby Ops to reopen or verify the link.` };
          }
          // Authenticated staff fallback inside the app
          if (currentUser) {
            const { error: upErr } = await sbClient.from('trytrabby_cab_forms').upsert({
              id: updated.id,
              booking_id: updated.bookingId,
              data: updated,
              expires_at: updated.expiresAt || null,
              pin_code: updated.pinCode || null,
              is_locked: !!updated.isLocked,
              updated_at: new Date().toISOString()
            });
            if (!upErr) return { ok: true };
            return { ok: false, message: upErr.message || 'Could not save cab form to cloud.' };
          }
          return { ok: false, message: reason || 'Could not save cab form. Please check your connection and try again.' };
        } catch (err) {
          return { ok: false, message: err?.message || 'Network error while saving cab form.' };
        }
      }

      document.getElementById('btnVpSaveDraft').addEventListener('click', async () => {
        const btn = document.getElementById('btnVpSaveDraft');
        const updated = collectVpSheet(false);
        btn.disabled = true;
        const res = await persistVpSheetToCloud(updated);
        btn.disabled = false;
        if (!res.ok) {
          showToast('Save failed: ' + res.message);
          return;
        }
        if (currentUser && Array.isArray(state.cabSheets)) {
          const idx = state.cabSheets.findIndex(x => x.id === updated.id);
          if (idx >= 0) state.cabSheets[idx] = updated;
          if (typeof syncCabSheetsToVendors === 'function' && (updated.status === 'sent_for_payment' || updated.status === 'cleared')) {
            syncCabSheetsToVendors();
          }
          saveState();
          renderAll();
        }
        const resumeUrl = getCabShareUrl(updated);
        document.getElementById('vpResumeLinkInput').value = resumeUrl;
        document.getElementById('vpDraftSavedBox').classList.remove('hidden');
        showToast('Draft saved & synced to cloud!');
      });
      document.getElementById('btnCopyVpResume').addEventListener('click', () => {
        const inp = document.getElementById('vpResumeLinkInput');
        copyTextSafely(inp.value, inp);
        showToast('Resume link copied!');
      });
      document.getElementById('btnVpSubmitPay').addEventListener('click', async () => {
        const btn = document.getElementById('btnVpSubmitPay');
        const updated = collectVpSheet(true);
        btn.disabled = true;
        const res = await persistVpSheetToCloud(updated);
        btn.disabled = false;
        if (!res.ok) {
          showToast('Submit failed: ' + res.message);
          return;
        }
        if (currentUser && Array.isArray(state.cabSheets)) {
          const idx = state.cabSheets.findIndex(x => x.id === updated.id);
          if (idx >= 0) state.cabSheets[idx] = updated;
          if (typeof syncCabSheetsToVendors === 'function') syncCabSheetsToVendors();
          saveState();
          renderAll();
        }
        const base = window.location.href.split('?')[0].split('#')[0];
        const payload = btoa(unescape(encodeURIComponent(JSON.stringify(updated))));
        const syncLink = `${base}?cabSubmit=${encodeURIComponent(payload)}`;
        const waMsg = `*TryTrabby Cab Bill Submitted (${updated.id})*%0AGuest: ${updated.clientName}%0AVendor: ${updated.vendorName}%0ATotal: ${formatINR(updated.totalCost)}%0ADue By: ${formatDateShort(updated.dueBy)} (3-Day SLA)%0A%0AOps Sync Link (click to load into SalesOps):%0A${encodeURIComponent(syncLink)}`;
        document.getElementById('btnVpSendOpsWa').href = `https://wa.me/?text=${waMsg}`;
        document.getElementById('vpSubmittedMeta').textContent = `Total Bill: ${formatINR(updated.totalCost)} • Clearance Due By: ${formatDateShort(updated.dueBy)} (3-Day SLA)`;
        document.getElementById('vpFormBody').classList.add('hidden');
        document.getElementById('vpSubmittedBody').classList.remove('hidden');
        showToast('Cab bill submitted successfully.');
      });
      if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } };
    }

    async function loadVendorCabForm(cabFormId, cabDataRaw) {
      let sheet = null;
      if (cabDataRaw) {
        try { sheet = JSON.parse(decodeURIComponent(escape(atob(cabDataRaw)))); } catch (e) { console.warn('SalesOps:', e?.message || e); }
      }
      if (!sheet) {
        sheet = (state.cabSheets || []).find(x => x.id === cabFormId) || null;
      }
      if (!sheet) {
        try {
          const savedDraft = localStorage.getItem('trytrabby_vendor_draft_' + cabFormId);
          if (savedDraft) sheet = JSON.parse(savedDraft);
        } catch (e) { console.warn('SalesOps:', e?.message || e); }
      }
      if (sheet && cabDataRaw) {
        try {
          const savedDraft = localStorage.getItem('trytrabby_vendor_draft_' + cabFormId);
          if (savedDraft) {
            const draftObj = JSON.parse(savedDraft);
            if ((Number(draftObj.updatedAt) || 0) >= (Number(sheet.updatedAt) || 0)) sheet = draftObj;
          }
        } catch (e) { console.warn('SalesOps:', e?.message || e); }
        launchVendorOnlyPage(sheet);
        return;
      }

      // Hide internal app immediately while fetching from Supabase
      document.getElementById('internalAppHeader')?.classList.add('hidden');
      document.getElementById('internalAppMain')?.classList.add('hidden');
      document.getElementById('internalMobileNav')?.classList.add('hidden');
      document.getElementById('vendorStandalonePage')?.classList.remove('hidden');
      const logoEl = document.getElementById('vendorPageLogo');
      const brandLogo = document.getElementById('appBrandLogo');
      if (logoEl && brandLogo) logoEl.src = brandLogo.src;
      const metaEl = document.getElementById('vpMeta');
      if (metaEl) metaEl.textContent = `Loading cab duty sheet ${cabFormId}...`;

      if (sbClient) {
        try {
          // Use scoped server-side RPC (works even with strict RLS enabled!)
          const { data: rpcRes, error: rpcErr } = await sbClient.rpc('get_cab_form_secure', { p_id: cabFormId, p_pin: null });
          if (!rpcErr && rpcRes) {
            if (rpcRes.ok && rpcRes.data) {
              sheet = rpcRes.data;
              window.__VP_UNLOCKED_PIN__ = '';
            } else if (rpcRes.error === 'pin_required') {
              document.getElementById('internalAppHeader')?.classList.add('hidden');
              document.getElementById('internalAppMain')?.classList.add('hidden');
              document.getElementById('internalMobileNav')?.classList.add('hidden');
              document.getElementById('vendorStandalonePage')?.classList.add('hidden');
              const gate = document.createElement('div');
              gate.id = 'vpSecurityGate';
              gate.className = 'min-h-screen bg-slate-100 flex items-center justify-center p-4';
              gate.innerHTML = `
                <form id="vpPinForm" class="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-200 space-y-4">
                  <div class="text-center space-y-1">
                    <div class="text-xs font-bold uppercase tracking-wider text-brand-700">TryTrabby Cab Duty Sheet</div>
                    <h2 class="text-base font-bold text-slate-900">Enter 4-Digit PIN</h2>
                    <p class="text-[11px] text-slate-500">Sheet <b>${cabFormId}</b> • Package start date (DDMM)</p>
                  </div>
                  <input id="vpPinInput" type="password" inputmode="numeric" maxlength="6" placeholder="DDMM (e.g. 1812)" class="w-full px-3.5 py-2.5 text-center text-lg tracking-widest font-bold border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none" autofocus />
                  <div id="vpPinErr" class="hidden text-xs font-semibold text-rose-600 text-center"></div>
                  <button type="submit" class="w-full py-2.5 rounded-xl bg-brand-700 hover:bg-brand-900 text-white text-sm font-semibold">Unlock Duty Sheet</button>
                </form>`;
              document.body.appendChild(gate);
              gate.querySelector('#vpPinForm').addEventListener('submit', async (ev) => {
                ev.preventDefault();
                const pinVal = (gate.querySelector('#vpPinInput').value || '').trim();
                const { data: unlockRes, error: unlockErr } = await sbClient.rpc('get_cab_form_secure', { p_id: cabFormId, p_pin: pinVal });
                if (!unlockErr && unlockRes && unlockRes.ok && unlockRes.data) {
                  window.__VP_UNLOCKED_PIN__ = pinVal;
                  gate.remove();
                  document.getElementById('vpFormBody')?.classList.remove('hidden');
                  (window.__ORIG_LAUNCH_VP__ || launchVendorOnlyPage)(unlockRes.data, false);
                } else {
                  const errEl = gate.querySelector('#vpPinErr');
                  errEl.textContent = (unlockRes && unlockRes.message) || 'Incorrect PIN. Please check with TryTrabby Ops.';
                  errEl.classList.remove('hidden');
                }
              });
              return;
            } else if (rpcRes.error === 'locked' || rpcRes.error === 'expired') {
              if (metaEl) metaEl.textContent = rpcRes.message || `Cab duty sheet "${cabFormId}" is unavailable.`;
              document.getElementById('vpFormBody')?.classList.add('hidden');
              return;
            }
          }
        } catch (e) { console.warn('SalesOps RPC:', e?.message || e); }
        // Fallback for signed-in staff previewing directly
        if (!sheet) {
          try {
            const { data } = await sbClient.from('trytrabby_cab_forms').select('data').eq('id', cabFormId).maybeSingle();
            if (data && data.data) sheet = data.data;
          } catch (e) { console.warn('SalesOps:', e?.message || e); }
        }
        if (!sheet) {
          try {
            const { data: appRow } = await sbClient.from('trytrabby_app_state').select('data').eq('id', 'main').maybeSingle();
            if (appRow && appRow.data && Array.isArray(appRow.data.cabSheets)) sheet = appRow.data.cabSheets.find(c => c.id === cabFormId) || null;
          } catch (e) { console.warn('SalesOps:', e?.message || e); }
        }
      }

      if (sheet) {
        launchVendorOnlyPage(sheet);
      } else {
        if (metaEl) metaEl.textContent = `Cab duty sheet "${cabFormId}" not found. Please ask TryTrabby Ops to resend the link.`;
        document.getElementById('vpFormBody')?.classList.add('hidden');
      }
    }

    try {
      const params = new URLSearchParams(window.location.search);
      const cabFormId = params.get('cabForm');
      const cabDataRaw = params.get('cabData');
      const cabSubmitRaw = params.get('cabSubmit');

      if (cabFormId) {
        loadVendorCabForm(cabFormId, cabDataRaw);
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
    } catch (e) { console.warn('SalesOps:', e?.message || e); }

    document.getElementById('pettyStatusFilter').addEventListener('change', () => { renderPettyAccounting(); if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } }; });
    document.getElementById('pettyCategory').addEventListener('change', e => {
      const cust = document.getElementById('pettyCategoryCustom');
      const isCust = e.target.value === '__custom__';
      cust.classList.toggle('hidden', !isCust);
      cust.required = isCust;
    });
    function setupBookingSearchPicker(searchId, hiddenId, resultsId, onSelect) {
      const inp = document.getElementById(searchId);
      const hid = document.getElementById(hiddenId);
      const box = document.getElementById(resultsId);
      function renderMatches(q) {
        const query = (q || '').trim().toLowerCase();
        const matches = state.bookings.filter(b =>
          !query || `${b.id} ${b.clientName} ${b.clientPhone}`.toLowerCase().includes(query)
        ).slice(0, 6);
        if (!matches.length) {
          box.innerHTML = '<div class="px-3 py-2 text-xs text-slate-500">No matching bookings</div>';
        } else {
          box.innerHTML = matches.map(b => {
            const due = Math.max(0, b.sellingPrice - b.clientPaid);
            return `
              <button type="button" data-pick-booking="${b.id}" class="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center justify-between gap-2">
                <div class="min-w-0">
                  <div class="text-xs font-bold text-slate-900 truncate">${b.clientName}</div>
                  <div class="text-[11px] text-slate-500 truncate">${b.id} • ${formatDateShort(b.startDate)}</div>
                </div>
                <span class="text-[11px] font-semibold text-brand-700 shrink-0">${due > 0 ? 'Due ' + formatINR(due) : 'Paid'}</span>
              </button>`;
          }).join('');
        }
        box.classList.remove('hidden');
      }
      inp.addEventListener('focus', () => renderMatches(inp.value));
      inp.addEventListener('input', () => { hid.value = ''; renderMatches(inp.value); });
      box.addEventListener('click', e => {
        const btn = e.target.closest('[data-pick-booking]');
        if (!btn) return;
        const b = state.bookings.find(x => x.id === btn.dataset.pickBooking);
        if (!b) return;
        hid.value = b.id;
        inp.value = `${b.id} — ${b.clientName}`;
        box.classList.add('hidden');
        if (onSelect) onSelect(b);
      });
      document.addEventListener('click', e => {
        if (!inp.contains(e.target) && !box.contains(e.target)) box.classList.add('hidden');
      });
    }

    setupBookingSearchPicker('pettyBookingSearch', 'pettyBookingSelect', 'pettyBookingResults');
    setupBookingSearchPicker('cabBookingSearch', 'cabBookingSelect', 'cabBookingResults', (b) => {
      refreshCabDutyPoolDropdowns();
      renderCabExistingSheetsBanner(b ? b.id : (document.getElementById('cabBookingSelect')?.value || ''));
    });
    setupBookingSearchPicker('clientReceiptBookingSearch', 'clientReceiptBooking', 'clientReceiptBookingResults', b => {
      document.getElementById('clientReceiptAmt').value = Math.max(0, b.sellingPrice - b.clientPaid);
      updateClientReceiptGst();
    });

    document.getElementById('btnOpenPettyModal').addEventListener('click', () => {
      document.getElementById('formPettyExpense').reset();
      document.getElementById('pettyBookingSelect').value = '';
      document.getElementById('pettyBookingSearch').value = '';
      document.getElementById('pettyBookingResults').classList.add('hidden');
      document.getElementById('pettyCategoryCustom').classList.add('hidden');
      document.getElementById('pettyDate').value = TODAY;
      document.getElementById('pettySubmitNow').checked = true;
      document.getElementById('modalPettyExpense').classList.remove('hidden');
      if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } };
    });

    document.getElementById('formPettyExpense').addEventListener('submit', e => {
      e.preventDefault();
      const bId = document.getElementById('pettyBookingSelect').value;
      const b = state.bookings.find(x => x.id === bId);
      if (!b) return;
      const catSel = document.getElementById('pettyCategory').value;
      const category = catSel === '__custom__' ? (document.getElementById('pettyCategoryCustom').value.trim() || 'Other Petty Expense') : catSel;
      const dt = document.getElementById('pettyDate').value || TODAY;
      const submitNow = document.getElementById('pettySubmitNow').checked;
      const charged = Number(document.getElementById('pettyCharged')?.value) || 0;

      const entry = {
        id: generateId('PET'),
        bookingId: b.id,
        clientName: b.clientName,
        opsName: document.getElementById('pettyOpsName').value.trim(),
        category,
        notes: document.getElementById('pettyNotes').value.trim(),
        date: dt,
        submittedAt: submitNow ? TODAY : '',
        dueBy: submitNow ? addDays(TODAY, 2) : '',
        chargedAmount: charged,
        amount: Number(document.getElementById('pettyAmount').value) || 0,
        status: submitNow ? 'claimed' : 'pending_bill',
        refundRef: ''
      };
      if (charged > 0) {
        b.sellingPrice = (Number(b.sellingPrice) || 0) + charged;
      }
      if (!state.pettyExpenses) state.pettyExpenses = [];
      state.pettyExpenses.unshift(entry);
      saveState();
      document.getElementById('modalPettyExpense').classList.add('hidden');
      renderAll();
      showToast(submitNow ? `Logged ${entry.category} & queued for 2-day refund!` : `Saved ${entry.category} as draft.`);
    });


    document.getElementById('btnPipeTabActive')?.addEventListener('click', () => {
      pipelineMode = 'active';
      document.getElementById('activeFiltersWrap')?.classList.remove('hidden');
      renderPipeline();
      if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } };
    });
    document.getElementById('btnPipeTabCompleted')?.addEventListener('click', () => {
      pipelineMode = 'completed';
      renderPipeline();
      if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } };
    });
    document.getElementById('btnPipeTabCancelled')?.addEventListener('click', () => {
      pipelineMode = 'cancelled';
      renderPipeline();
      if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } };
    });

    function syncCancelClientEligibleUI() {
      const isElig = document.getElementById('cancelClientEligible').value === 'eligible';
      document.getElementById('cancelClientRefundFields').classList.toggle('hidden', !isElig);
    }
    document.getElementById('cancelClientEligible')?.addEventListener('change', () => {
      syncCancelClientEligibleUI();
      updateCancelLiveSummary();
    });

    function syncCancelVendorRowUI(rowEl) {
      if (!rowEl) return;
      const typ = rowEl.querySelector('.cv-type').value;
      const detailsWrap = rowEl.querySelector('.cv-details');
      const amtWrap = rowEl.querySelector('.cv-amt-wrap');
      const refWrap = rowEl.querySelector('.cv-ref-wrap');
      const expWrap = rowEl.querySelector('.cv-exp-wrap');
      const amtLbl = rowEl.querySelector('.cv-amt-lbl');
      const refInp = rowEl.querySelector('.cv-ref');

      const showDetails = typ === 'cash_refund' || typ === 'credit_note' || typ === 'wallet_refund';
      detailsWrap.classList.toggle('hidden', !showDetails);
      if (!showDetails) return;

      amtWrap.classList.remove('hidden');
      refWrap.classList.remove('hidden');
      expWrap.classList.toggle('hidden', typ !== 'credit_note');

      if (typ === 'wallet_refund') {
        amtLbl.textContent = 'Amount Credited to Wallet (₹)';
        refInp.placeholder = 'Wallet Ref / Txn ID (Optional)';
      } else if (typ === 'credit_note') {
        amtLbl.textContent = 'Credit Note Value (₹)';
        refInp.placeholder = 'Credit Note #';
      } else {
        amtLbl.textContent = 'Bank Refund Amount (₹)';
        refInp.placeholder = 'Bank / UTR Ref';
      }
    }

    function openCancelTripModal(bookingId) {
      const b = state.bookings.find(x => x.id === bookingId);
      if (!b) return;
      modalContext = { bookingId, vendorId: null, payStage: null };
      const c = b.cancellation || {};
      const isAlreadyCancelled = b.status === 'cancelled';
      const isElig = c.clientEligible ? c.clientEligible === 'eligible' : (Number(c.clientRefunded) || 0) > 0;

      document.getElementById('cancelModalTitle').textContent = isAlreadyCancelled ? 'Manage Cancellation, Credit Notes & Refunds' : 'Cancel Trip & Track Refunds';
      document.getElementById('cancelBookingLabel').textContent = `${b.id} • ${b.clientName} (${b.packageTitle || 'Package'})`;
      document.getElementById('cancelDate').value = c.cancelledAt || TODAY;
      document.getElementById('cancelReason').value = c.reason || '';
      document.getElementById('cancelClientPaidDisplay').textContent = formatINR(b.clientPaid || 0);
      document.getElementById('cancelClientEligible').value = isElig ? 'eligible' : 'ineligible';
      document.getElementById('cancelClientRefund').value = c.clientRefunded || 0;
      document.getElementById('cancelClientRefundMode').value = c.clientRefundMode || b.receivedIn || 'Savings Account';
      document.getElementById('cancelClientRefundRef').value = c.clientRefundRef || '';
      document.getElementById('btnRestoreCancelledTrip').classList.toggle('hidden', !isAlreadyCancelled);
      syncCancelClientEligibleUI();

      const existingRecs = Array.isArray(c.vendorRecoveries) ? c.vendorRecoveries : [];
      const rowsEl = document.getElementById('cancelVendorRows');
      const eligibleVendors = (b.vendors || []).filter(v => (v.type === 'hotel' || v.type === 'ferry') && (Number(v.paidAmount) || 0) > 0);
      if (!eligibleVendors.length) {
        rowsEl.innerHTML = '<div class="text-xs text-slate-500 p-3 rounded-xl bg-slate-50 border border-slate-200">No paid hotel or ferry advances to recover on this trip. (Cabs &amp; extra services are not paid in advance.)</div>';
      } else {
        rowsEl.innerHTML = eligibleVendors.map(v => {
          const prev = existingRecs.find(r => r.vendorId === v.id) || {};
          const paid = Number(v.paidAmount) || 0;
          const defaultType = prev.recoveryType || 'pending';
          const defaultAmt = prev.recoveredAmount !== undefined ? prev.recoveredAmount : 0;
          const opts = v.type === 'ferry'
            ? `
              <option value="pending" ${defaultType === 'pending' ? 'selected' : ''}>Pending / Mailed</option>
              <option value="wallet_refund" ${defaultType === 'wallet_refund' ? 'selected' : ''}>Credited to Wallet</option>
              <option value="cash_refund" ${defaultType === 'cash_refund' ? 'selected' : ''}>Cash / Bank Refund</option>
              <option value="forfeited" ${defaultType === 'forfeited' ? 'selected' : ''}>Non-Refundable / Forfeited</option>
            `
            : `
              <option value="pending" ${defaultType === 'pending' ? 'selected' : ''}>Pending / Mailed</option>
              <option value="credit_note" ${defaultType === 'credit_note' ? 'selected' : ''}>Hotel Credit Note</option>
              <option value="cash_refund" ${defaultType === 'cash_refund' ? 'selected' : ''}>Cash / Bank Refund</option>
              <option value="forfeited" ${defaultType === 'forfeited' ? 'selected' : ''}>Non-Refundable / Forfeited</option>
            `;
          return `
            <div class="cancel-vendor-row p-3 rounded-xl border border-slate-200 bg-white space-y-2.5" data-vendor-id="${v.id}" data-vendor-name="${v.name.replace(/"/g, '&quot;')}" data-vendor-type="${v.type}" data-paid="${paid}">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="text-xs font-bold text-slate-900"><span class="uppercase text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 mr-1">${v.type}</span>${escapeHtml(v.name)}</div>
                <div class="flex items-center gap-2">
                  <span class="text-xs text-slate-600">Paid: <b class="text-slate-900">${formatINR(paid)}</b></span>
                  <select class="cv-type px-2.5 py-1.5 text-xs font-medium border border-slate-300 rounded-lg bg-white">${opts}</select>
                </div>
              </div>
              <div class="cv-details hidden grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 border-t border-slate-100">
                <div class="cv-amt-wrap">
                  <label class="cv-amt-lbl block text-[10px] font-semibold text-slate-600 mb-1">Amount (₹)</label>
                  <input type="number" min="0" value="${defaultAmt}" class="cv-amt w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg" />
                </div>
                <div class="cv-ref-wrap">
                  <label class="block text-[10px] font-semibold text-slate-600 mb-1">Reference</label>
                  <input type="text" value="${(prev.ref || '').replace(/"/g, '&quot;')}" placeholder="Ref #" class="cv-ref w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg" />
                </div>
                <div class="cv-exp-wrap hidden">
                  <label class="block text-[10px] font-semibold text-slate-600 mb-1">Credit Expiry (Optional)</label>
                  <input type="date" value="${prev.expiryDate || ''}" class="cv-exp w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg" />
                </div>
              </div>
            </div>
          `;
        }).join('');
        rowsEl.querySelectorAll('.cancel-vendor-row').forEach(syncCancelVendorRowUI);
      }
      updateCancelLiveSummary();
      document.getElementById('modalCancelTrip').classList.remove('hidden');
      if (window.lucide && typeof window.lucide.createIcons === "function") { try { window.lucide.createIcons(); } catch (e) { console.warn('SalesOps:', e?.message || e); } };
    }

    function readCancelModalPayload(b) {
      const eligible = document.getElementById('cancelClientEligible').value;
      const isElig = eligible === 'eligible';
      const vendorRecoveries = Array.from(document.querySelectorAll('#cancelVendorRows .cancel-vendor-row')).map(r => {
        const typ = r.querySelector('.cv-type').value;
        const paid = Number(r.dataset.paid) || 0;
        const amt = (typ === 'pending') ? 0 : (typ === 'forfeited' ? paid : (Number(r.querySelector('.cv-amt').value) || 0));
        return {
          vendorId: r.dataset.vendorId,
          vendorName: r.dataset.vendorName,
          vendorType: r.dataset.vendorType,
          paidToVendor: paid,
          recoveryType: typ,
          recoveredAmount: amt,
          ref: typ === 'pending' || typ === 'forfeited' ? '' : r.querySelector('.cv-ref').value.trim(),
          expiryDate: typ === 'credit_note' ? (r.querySelector('.cv-exp').value || '') : ''
        };
      });
      return {
        cancelledAt: document.getElementById('cancelDate').value || TODAY,
        reason: document.getElementById('cancelReason').value.trim(),
        clientEligible: eligible,
        clientRefunded: isElig ? (Number(document.getElementById('cancelClientRefund').value) || 0) : 0,
        clientRefundMode: isElig ? document.getElementById('cancelClientRefundMode').value : '',
        clientRefundRef: isElig ? document.getElementById('cancelClientRefundRef').value.trim() : '',
        vendorRecoveries
      };
    }

    function updateCancelLiveSummary() {
      const b = state.bookings.find(x => x.id === modalContext.bookingId);
      if (!b) return;
      const payload = readCancelModalPayload(b);
      const t = computeCancellationTotals(b, payload);
      document.getElementById('cancelLiveSummary').innerHTML = `
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
          <div><span class="text-slate-500">Client Paid:</span> <b>${formatINR(t.clientPaid)}</b></div>
          <div><span class="text-slate-500">Client Refund:</span> <b class="${t.clientEligible ? 'text-rose-700' : 'text-slate-600'}">${t.clientEligible ? formatINR(t.clientRefunded) : 'Ineligible (₹0)'}</b></div>
          <div><span class="text-slate-500">Paid to Vendors:</span> <b>${formatINR(t.paidToVendors)}</b></div>
          <div><span class="text-slate-500">Bank Refund Rec'd:</span> <b class="text-emerald-700">${formatINR(t.bankRefunds)}</b></div>
          <div><span class="text-slate-500">Hotel Credit Notes:</span> <b class="text-indigo-700">${formatINR(t.creditNotes)}</b></div>
          <div><span class="text-slate-500">Ferry Wallet Credits:</span> <b class="text-cyan-700">${formatINR(t.walletRefunds)}</b></div>
        </div>
        <div class="pt-2 border-t border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span>Cash Left With Us: <b class="${t.cashLeftWithUs >= 0 ? 'text-emerald-800' : 'text-rose-700'}">${formatINR(t.cashLeftWithUs)}</b></span>
          <span>Total Value (Cash + Credits): <b class="text-slate-900">${formatINR(t.totalValueWithUs)}</b></span>
        </div>
      `;
    }

    document.getElementById('modalCancelTrip').addEventListener('input', e => {
      if (e.target.closest('#formCancelTrip')) updateCancelLiveSummary();
    });
    document.getElementById('modalCancelTrip').addEventListener('change', e => {
      if (e.target.classList.contains('cv-type')) {
        const row = e.target.closest('.cancel-vendor-row');
        syncCancelVendorRowUI(row);
        const amtEl = row?.querySelector('.cv-amt');
        if (amtEl && Number(amtEl.value) === 0 && ['cash_refund', 'credit_note', 'wallet_refund'].includes(e.target.value)) {
          amtEl.value = row.dataset.paid || 0;
        }
      }
      if (e.target.closest('#formCancelTrip')) updateCancelLiveSummary();
    });

    document.getElementById('btnRestoreCancelledTrip').addEventListener('click', () => {
      const b = state.bookings.find(x => x.id === modalContext.bookingId);
      if (!b) return;
      delete b.status;
      delete b.cancellation;
      const removedIds1 = (state.ledger || []).filter(t => t.ref === 'CANCEL_CLIENT_' + b.id || String(t.ref || '').startsWith('CANCEL_VND_' + b.id + '_')).map(t => t.id);
      if (removedIds1.length) state.deletedLedgerIds = Array.from(new Set([...(state.deletedLedgerIds || []), ...removedIds1]));
      state.ledger = (state.ledger || []).filter(t => t.ref !== 'CANCEL_CLIENT_' + b.id && !String(t.ref || '').startsWith('CANCEL_VND_' + b.id + '_'));
      const cancelCrIds = (state.vendorCredits || []).filter(c => String(c.sourceKey || '').startsWith('CANCEL_' + b.id + '_') && c.status !== 'used').map(c => c.id);
      if (cancelCrIds.length) {
        state.deletedCreditIds = Array.from(new Set([...(state.deletedCreditIds || []), ...cancelCrIds]));
        state.vendorCredits = (state.vendorCredits || []).filter(c => !cancelCrIds.includes(c.id));
      }
      recordAudit('Trip Restored', `Restored ${b.id} (${b.clientName}) to active pipeline`, b.id);
      saveState();
      document.getElementById('modalCancelTrip').classList.add('hidden');
      renderAll();
      showToast(`Restored ${b.id} to active trips.`);
    });

    document.getElementById('formCancelTrip').addEventListener('submit', e => {
      e.preventDefault();
      const b = state.bookings.find(x => x.id === modalContext.bookingId);
      if (!b) return;
      const payload = readCancelModalPayload(b);
      b.status = 'cancelled';
      b.cancellation = payload;
      recordAudit('Trip Cancelled', `Cancelled ${b.id} (${b.clientName}), client refund: ${formatINR(payload.clientRefunded || 0)}`, b.id);

      const clientRefKey = 'CANCEL_CLIENT_' + b.id;
      const removedIds2 = (state.ledger || []).filter(t => t.ref === clientRefKey || String(t.ref || '').startsWith('CANCEL_VND_' + b.id + '_')).map(t => t.id);
      if (removedIds2.length) state.deletedLedgerIds = Array.from(new Set([...(state.deletedLedgerIds || []), ...removedIds2]));
      state.ledger = (state.ledger || []).filter(t => t.ref !== clientRefKey && !String(t.ref || '').startsWith('CANCEL_VND_' + b.id + '_'));
      if (payload.clientRefunded > 0) {
        state.ledger.unshift({
          id: 'TXN-' + Date.now() + '-CC',
          date: payload.cancelledAt,
          type: 'outflow',
          bookingId: b.id,
          party: b.clientName,
          mode: payload.clientRefundMode,
          amount: payload.clientRefunded,
          ref: clientRefKey,
          description: `Trip Cancellation Refund to Client${payload.clientRefundRef ? ' (' + payload.clientRefundRef + ')' : ''}`
        });
      }
      if (!Array.isArray(state.vendorCredits)) state.vendorCredits = [];
      const activeCancelKeys = new Set();
      payload.vendorRecoveries.forEach((vr, idx) => {
        const srcKey = 'CANCEL_' + b.id + '_' + vr.vendorId;
        if (vr.recoveryType === 'cash_refund' && vr.recoveredAmount > 0) {
          state.ledger.unshift({
            id: generateId('TXN'),
            date: payload.cancelledAt,
            type: 'inflow',
            bookingId: b.id,
            party: vr.vendorName,
            mode: payload.clientRefundMode || 'Savings Account',
            amount: vr.recoveredAmount,
            ref: 'CANCEL_VND_' + b.id + '_' + vr.vendorId,
            description: `Vendor Cancellation Cash Refund${vr.ref ? ' (' + vr.ref + ')' : ''}`
          });
        } else if ((vr.recoveryType === 'credit_note' || vr.recoveryType === 'wallet_refund') && vr.recoveredAmount > 0) {
          activeCancelKeys.add(srcKey);
          const vObj = (b.vendors || []).find(v => v.id === vr.vendorId);
          const existingCr = state.vendorCredits.find(c => c.sourceKey === srcKey);
          if (existingCr) {
            existingCr.vendorName = vr.vendorName;
            existingCr.type = vObj?.type || (vr.recoveryType === 'wallet_refund' ? 'ferry' : 'hotel');
            existingCr.amount = vr.recoveredAmount;
            if (existingCr.status !== 'used') existingCr.remainingAmount = vr.recoveredAmount;
            existingCr.note = `Auto from cancelled trip (${b.clientName})${vr.ref ? ' • Ref: ' + vr.ref : ''}`;
            existingCr.updatedAt = Date.now();
          } else {
            state.vendorCredits.unshift({
              id: generateId('CRD'),
              sourceKey: srcKey,
              type: vObj?.type || (vr.recoveryType === 'wallet_refund' ? 'ferry' : 'hotel'),
              vendorName: vr.vendorName,
              amount: vr.recoveredAmount,
              remainingAmount: vr.recoveredAmount,
              bookingId: b.id,
              note: `Auto from cancelled trip (${b.clientName})${vr.ref ? ' • Ref: ' + vr.ref : ''}`,
              status: 'open',
              updatedAt: Date.now()
            });
          }
        }
      });
      // Remove stale auto-credits for this booking if recovery type was changed away from credit/wallet
      const staleCrIds = state.vendorCredits
        .filter(c => String(c.sourceKey || '').startsWith('CANCEL_' + b.id + '_') && !activeCancelKeys.has(c.sourceKey) && c.status !== 'used')
        .map(c => c.id);
      if (staleCrIds.length) {
        state.deletedCreditIds = Array.from(new Set([...(state.deletedCreditIds || []), ...staleCrIds]));
        state.vendorCredits = state.vendorCredits.filter(c => !staleCrIds.includes(c.id));
      }

      saveState();
      document.getElementById('modalCancelTrip').classList.add('hidden');
      renderAll();
      const t = computeCancellationTotals(b);
      showToast(`Saved cancellation for ${b.id} • Left With Us: ${formatINR(t.cashLeftWithUs)}`);
    });

    document.getElementById('formClearPetty').addEventListener('submit', e => {
      e.preventDefault();
      const p = (state.pettyExpenses || []).find(x => x.id === activePettyClearId);
      if (!p) return;
      const dt = document.getElementById('clearPettyDate').value || TODAY;
      const mode = document.getElementById('clearPettyMode').value;
      const ref = document.getElementById('clearPettyRef').value.trim();

      p.status = 'refunded';
      p.refundRef = ref;
      state.ledger.unshift({
        id: generateId('TXN'),
        date: dt,
        type: 'outflow',
        vendorType: 'petty',
        bookingId: p.bookingId,
        party: `${p.opsName} (Ops Petty Refund)`,
        description: `${p.category}: ${p.notes || p.clientName}`,
        mode,
        ref,
        amount: p.amount
      });
      saveState();
      document.getElementById('modalClearPetty').classList.add('hidden');
      renderAll();
      showToast(`Refunded ${formatINR(p.amount)} to ${p.opsName} & posted to Ledger!`);
    });

    // Sync active working date picker & default date inputs to today's date
    function syncActiveDateInputs(dt, toDt) {
      TODAY = dt || getLocalTodayStr();
      GLOBAL_RANGE.from = TODAY;
      GLOBAL_RANGE.to = GLOBAL_RANGE.isRange ? (toDt && toDt >= TODAY ? toDt : TODAY) : TODAY;

      const picker = document.getElementById('globalTodayPicker');
      if (picker) picker.value = TODAY;
      const toPicker = document.getElementById('globalRangeToPicker');
      if (toPicker) { toPicker.min = TODAY; toPicker.value = GLOBAL_RANGE.to; }
      const acctInp = document.getElementById('acctDateInput');
      if (acctInp) acctInp.value = TODAY;
      const crInp = document.getElementById('clientReceiptDate');
      if (crInp) crInp.value = TODAY;
      const otInp = document.getElementById('onTripDate');
      if (otInp) otInp.value = TODAY;
      const rFrom = document.getElementById('reportDateFrom');
      const rTo = document.getElementById('reportDateTo');
      if (GLOBAL_RANGE.isRange) {
        if (rFrom) rFrom.value = GLOBAL_RANGE.from;
        if (rTo) rTo.value = GLOBAL_RANGE.to;
      } else {
        if (rTo) rTo.value = TODAY;
      }
    }
    syncActiveDateInputs(TODAY, TODAY);
    document.getElementById('globalTodayPicker').addEventListener('change', e => {
      if (!e.target.value) return;
      syncActiveDateInputs(e.target.value, document.getElementById('globalRangeToPicker').value);
      renderAll();
      showToast(GLOBAL_RANGE.isRange ? `Range: ${formatDateShort(GLOBAL_RANGE.from)} – ${formatDateShort(GLOBAL_RANGE.to)}` : `Date set to ${formatDateShort(TODAY)}`);
    });
    document.getElementById('globalRangeToPicker').addEventListener('change', e => {
      if (!e.target.value) return;
      syncActiveDateInputs(TODAY, e.target.value);
      renderAll();
      showToast(`Range: ${formatDateShort(GLOBAL_RANGE.from)} – ${formatDateShort(GLOBAL_RANGE.to)}`);
    });
    document.getElementById('btnToggleGlobalRange').addEventListener('click', () => {
      GLOBAL_RANGE.isRange = !GLOBAL_RANGE.isRange;
      document.getElementById('globalRangeToWrap').classList.toggle('hidden', !GLOBAL_RANGE.isRange);
      const btn = document.getElementById('btnToggleGlobalRange');
      if (GLOBAL_RANGE.isRange) {
        btn.textContent = 'Single Date';
        btn.classList.add('bg-brand-700', 'text-white', 'border-brand-700');
        btn.classList.remove('bg-white', 'text-slate-700', 'border-slate-200');
      } else {
        btn.textContent = 'Range';
        btn.classList.remove('bg-brand-700', 'text-white', 'border-brand-700');
        btn.classList.add('bg-white', 'text-slate-700', 'border-slate-200');
      }
      syncActiveDateInputs(TODAY, document.getElementById('globalRangeToPicker').value);
      renderAll();
    });


    // === Time-Based Greeting & Login Portal Helpers (IST) ===
    function getTimeBasedGreeting() {
      const now = new Date();
      let hour = now.getHours();
      let dateStr = '';
      try {
        hour = parseInt(new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', hour12: false }).format(now), 10);
        dateStr = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(now);
      } catch (e) {
        dateStr = now.toDateString();
      }
      if (hour >= 5 && hour < 12) return { salutation: 'Good morning', icon: '🌅', dateStr };
      if (hour >= 12 && hour < 17) return { salutation: 'Good afternoon', icon: '☀️', dateStr };
      if (hour >= 17 && hour < 21) return { salutation: 'Good evening', icon: '🌇', dateStr };
      return { salutation: 'Good night', icon: '🌙', dateStr };
    }

    function updateDashboardGreeting() {
      const textEl = document.getElementById('welcomeGreetingText');
      const metaEl = document.getElementById('welcomeGreetingMeta');
      const iconEl = document.getElementById('welcomeGreetingIcon');
      const roleEl = document.getElementById('welcomeRolePill');
      if (!textEl || !currentUser) return;
      const g = getTimeBasedGreeting();
      textEl.textContent = `${g.salutation}, ${currentUser.name}`;
      if (metaEl) metaEl.textContent = `${g.dateStr} • Sri Vijaya Puram`;
      if (iconEl) iconEl.textContent = g.icon;
      if (roleEl) roleEl.textContent = currentUser.roleLabel || 'Staff';
    }

    function updateLoginISTClock() {
      try {
        const timeStr = new Date().toLocaleTimeString('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        });
        const dEl = document.getElementById('istClockDesktop');
        const mEl = document.getElementById('istClockMobile');
        if (dEl) dEl.textContent = `${timeStr} IST`;
        if (mEl) mEl.textContent = `${timeStr} IST`;
      } catch (e) {}
    }

    function setLoginSubmitLoading(btnId, loading) {
      const btn = document.getElementById(btnId);
      if (!btn) return;
      btn.disabled = Boolean(loading);
      const label = btn.querySelector('.tt-btn-label');
      const arrow = btn.querySelector('.tt-btn-arrow');
      const spinner = btn.querySelector('.tt-btn-spinner');
      if (label) label.textContent = loading ? 'Signing in…' : 'Sign In to SalesOps';
      if (arrow) arrow.classList.toggle('hidden', Boolean(loading));
      if (spinner) spinner.classList.toggle('hidden', !loading);
    }

    updateLoginISTClock();
    setInterval(updateLoginISTClock, 30000);
    setInterval(updateDashboardGreeting, 60000);

    // Role Login & Cloud Sync Listeners
    function openStaffLoginModal() {
      const cfg = getSbConfig();
      const useSbAuth = Boolean(sbClient && cfg && cfg.requireAuth !== false);
      document.getElementById('formSupabaseLogin').classList.toggle('hidden', !useSbAuth);
      document.getElementById('formLocalLogin').classList.toggle('hidden', useSbAuth);
      document.getElementById('loginErrMsg').classList.add('hidden');
      document.getElementById('localLoginErrMsg').classList.add('hidden');
      document.getElementById('localLoginPin').value = '';
      document.getElementById('loginPassword').value = '';
      document.getElementById('loginPassword').type = 'password';
      document.getElementById('localLoginPin').type = 'password';
      document.querySelectorAll('.login-eye-btn').forEach(btn => {
        const openIcon = btn.querySelector('[data-eye-open]');
        const closedIcon = btn.querySelector('[data-eye-closed]');
        if (openIcon) openIcon.classList.remove('hidden');
        if (closedIcon) closedIcon.classList.add('hidden');
        btn.setAttribute('aria-label', btn.dataset.target === 'localLoginPin' ? 'Show passcode' : 'Show password');
      });
      const appLogoEl = document.getElementById('appBrandLogo');
      const loginLogoEl = document.getElementById('loginBrandLogo');
      if (loginLogoEl) {
        if (appLogoEl && appLogoEl.src && appLogoEl.src.startsWith('data:image')) {
          loginLogoEl.src = appLogoEl.src;
        } else {
          loginLogoEl.src = 'logo.png';
        }
      }
      const loginModal = document.getElementById('modalStaffLogin');
      loginModal.classList.remove('hidden', 'tt-logging-in', 'tt-fade-out');
      const successOverlay = document.getElementById('loginSuccessOverlay');
      if (successOverlay) successOverlay.classList.add('hidden');
      setLoginSubmitLoading('btnSbLoginSubmit', false);
      setLoginSubmitLoading('btnLocalLoginSubmit', false);
      updateLoginISTClock();
    }


    // Show/hide password eye toggles on login portal
    document.querySelectorAll('.login-eye-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const input = document.getElementById(btn.dataset.target);
        if (!input) return;
        const showing = input.type === 'text';
        input.type = showing ? 'password' : 'text';
        const openIcon = btn.querySelector('[data-eye-open]');
        const closedIcon = btn.querySelector('[data-eye-closed]');
        if (openIcon) openIcon.classList.toggle('hidden', !showing);
        if (closedIcon) closedIcon.classList.toggle('hidden', showing);
        const noun = btn.dataset.target === 'localLoginPin' ? 'passcode' : 'password';
        btn.setAttribute('aria-label', showing ? `Show ${noun}` : `Hide ${noun}`);
      });
    });

    function completeUserLogin(name, options) {
      if (!TEAM_DIRECTORY[name]) return;
      currentUser = TEAM_DIRECTORY[name];
      try { localStorage.setItem(ACTIVE_USER_KEY, currentUser.name); } catch (e) { console.warn('SalesOps:', e?.message || e); }
      applyRolePermissions();
      updateDashboardGreeting();
      switchTab(getPreferredStartTab(currentUser));

      const modal = document.getElementById('modalStaffLogin');
      const overlay = document.getElementById('loginSuccessOverlay');
      const shouldAnimate = options && options.animate === true && modal && overlay && !modal.classList.contains('hidden');

      if (!shouldAnimate) {
        if (modal) modal.classList.add('hidden');
        showToast(`Signed in as ${currentUser.name} (${currentUser.roleLabel})`);
        return;
      }

      const g = getTimeBasedGreeting();
      const sTitle = document.getElementById('loginSuccessTitle');
      const sSub = document.getElementById('loginSuccessSub');
      if (sTitle) sTitle.textContent = `${g.salutation}, ${currentUser.name}`;
      if (sSub) sSub.textContent = 'Opening your SalesOps workspace…';

      // Re-trigger CSS bar/checkmark animations cleanly
      const bar = document.getElementById('loginSuccessBar');
      if (bar) {
        bar.style.animation = 'none';
        void bar.offsetWidth;
        bar.style.animation = '';
      }

      modal.classList.add('tt-logging-in');
      overlay.classList.remove('hidden');

      setTimeout(() => {
        modal.classList.add('tt-fade-out');
        setTimeout(() => {
          modal.classList.add('hidden');
          modal.classList.remove('tt-logging-in', 'tt-fade-out');
          overlay.classList.add('hidden');
          setLoginSubmitLoading('btnSbLoginSubmit', false);
          setLoginSubmitLoading('btnLocalLoginSubmit', false);
          showToast(`Signed in as ${currentUser.name} (${currentUser.roleLabel})`);
        }, 320);
      }, 1150);
    }

    document.getElementById('formLocalLogin').addEventListener('submit', e => {
      e.preventDefault();
      const name = document.getElementById('localLoginUser').value;
      const pin = document.getElementById('localLoginPin').value.trim();
      const errEl = document.getElementById('localLoginErrMsg');
      errEl.classList.add('hidden');
      const member = TEAM_DIRECTORY[name];
      if (!member || pin !== member.pin) {
        errEl.textContent = 'Invalid passcode';
        errEl.classList.remove('hidden');
        return;
      }
      setLoginSubmitLoading('btnLocalLoginSubmit', true);
      completeUserLogin(name, { animate: true });
    });

    function resolveStaffFromSupabaseUser(user, email) {
      const metaName = (user?.user_metadata?.full_name || '').trim().toLowerCase();
      const mail = (email || user?.email || '').trim().toLowerCase();
      // 1. Check staff_profiles first so role updates (or newly added Accounts/Ops/Sales staff) apply immediately
      const profiles = (typeof state !== 'undefined' && Array.isArray(state.staffProfiles)) ? state.staffProfiles : [];
      const profHit = profiles.find(p => String(p.email || '').trim().toLowerCase() === mail) ||
                      (metaName ? profiles.find(p => String(p.full_name || '').trim().toLowerCase() === metaName) : null);
      if (profHit) {
        if (profHit.is_active === false) return { blocked: true, name: profHit.full_name };
        buildUserFromStaffProfile(profHit);
        return profHit.full_name;
      }
      // 2. Fallback to built-in TEAM_DIRECTORY
      if (metaName) {
        const byMeta = Object.keys(TEAM_DIRECTORY).find(k => k.toLowerCase() === metaName);
        if (byMeta) return byMeta;
      }
      if (mail === 'info@trytrabby.com' || mail.includes('rishab')) return 'Rishab Kumar Nandi';
      if (mail.includes('rajiv')) return 'Rajiv';
      if (mail.includes('anish')) return 'Anish';
      if (mail.includes('pavan')) return 'Pavan';
      return null;
    }

    document.getElementById('formSupabaseLogin').addEventListener('submit', async e => {
      e.preventDefault();
      if (!sbClient) return;
      const email = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPassword').value;
      const errEl = document.getElementById('loginErrMsg');
      errEl.classList.add('hidden');
      setLoginSubmitLoading('btnSbLoginSubmit', true);
      let data, error;
      try {
        ({ data, error } = await sbClient.auth.signInWithPassword({ email, password }));
      } catch (netErr) {
        setLoginSubmitLoading('btnSbLoginSubmit', false);
        errEl.textContent = 'Connection blocked in preview. Open the live GitHub link to sign in.';
        errEl.classList.remove('hidden');
        return;
      }
      if (error || !data?.user) {
        setLoginSubmitLoading('btnSbLoginSubmit', false);
        errEl.textContent = error?.message || 'Invalid login credentials';
        errEl.classList.remove('hidden');
        return;
      }
      try {
        await syncStaffProfilesFromCloud(true);
      } catch (_) {}
      let matched = resolveStaffFromSupabaseUser(data.user, email);
      if (!matched && sbClient) {
        try {
          const { data: oneProf } = await sbClient.from('staff_profiles').select('*').ilike('email', email.trim()).maybeSingle();
          if (oneProf) {
            if (oneProf.is_active === false) matched = { blocked: true, name: oneProf.full_name };
            else {
              buildUserFromStaffProfile(oneProf);
              matched = oneProf.full_name;
            }
          }
        } catch (_) {}
      }
      if (matched && typeof matched === 'object' && matched.blocked) {
        setLoginSubmitLoading('btnSbLoginSubmit', false);
        try { await sbClient.auth.signOut(); } catch (err) { console.warn('SalesOps:', err?.message || err); }
        errEl.textContent = 'Your account has been deactivated. Contact your Super Admin.';
        errEl.classList.remove('hidden');
        return;
      }
      if (!matched) {
        setLoginSubmitLoading('btnSbLoginSubmit', false);
        try { await sbClient.auth.signOut(); } catch (err) { console.warn('SalesOps:', err?.message || err); }
        errEl.textContent = 'Account not authorized for TryTrabby SalesOps';
        errEl.classList.remove('hidden');
        return;
      }
      if (TEAM_DIRECTORY[matched]) {
        currentUser = TEAM_DIRECTORY[matched];
      }
      try {
        await pullStateFromCloud();
      } catch (pullErr) {
        console.warn('SalesOps cloud pull warning:', pullErr?.message || pullErr);
      }
      try {
        await syncStaffProfilesFromCloud(true);
      } catch (_) {}
      if (_hasUnsavedChanges) {
        try { await syncStateToCloud(); } catch (_) {}
      }
      completeUserLogin(matched, { animate: true });
    });

    ['btnLogoutUser', 'btnMobLogout'].forEach(id => {
      document.getElementById(id)?.addEventListener('click', async () => {
        if (sbClient) { try { await sbClient.auth.signOut(); } catch (e) { console.warn('SalesOps:', e?.message || e); } }
        currentUser = null;
        try { localStorage.removeItem(ACTIVE_USER_KEY); } catch (e) { console.warn('SalesOps:', e?.message || e); }
        openStaffLoginModal();
      });
    });

    // Automatic real-time + background sync across devices when connected
    if (sbClient) {
      try {
        sbClient.channel('trytrabby-live')
          .on('postgres_changes', { event: '*', schema: 'public', table: 'trytrabby_app_state' }, () => { if (currentUser) pullStateFromCloud(); })
          .on('postgres_changes', { event: '*', schema: 'public', table: 'trytrabby_cab_forms' }, () => { if (currentUser) pullStateFromCloud(); })
          .subscribe();
      } catch (e) { console.warn('SalesOps:', e?.message || e); }
      window.addEventListener('focus', () => { if (currentUser) pullStateFromCloud(); });
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && currentUser) pullStateFromCloud();
      });
      setInterval(() => {
        if (!document.hidden && currentUser) pullStateFromCloud();
      }, 10000);
    }

    (async function initAuthGate() {
      if (!document.getElementById('vendorStandalonePage').classList.contains('hidden')) return;
      const cfg = getSbConfig();
      if (sbClient && cfg && cfg.requireAuth !== false) {
        try {
          const { data } = await sbClient.auth.getSession();
          if (!data?.session?.user) {
            currentUser = null;
            try { localStorage.removeItem(ACTIVE_USER_KEY); } catch (e) { console.warn('SalesOps:', e?.message || e); }
            openStaffLoginModal();
            return;
          }
          const matched = resolveStaffFromSupabaseUser(data.session.user, data.session.user.email);
          if (!matched) {
            await sbClient.auth.signOut();
            currentUser = null;
            openStaffLoginModal();
            return;
          }
          currentUser = TEAM_DIRECTORY[matched];
          try { localStorage.setItem(ACTIVE_USER_KEY, currentUser.name); } catch (e) { console.warn('SalesOps:', e?.message || e); }
        } catch (err) {
          currentUser = null;
          openStaffLoginModal();
          return;
        }
      }
      if (!currentUser) {
        openStaffLoginModal();
      } else {
        applyRolePermissions();
        switchTab(getPreferredStartTab(currentUser));
      }
      if (sbClient && currentUser) pullStateFromCloud();
    })();


    // ==================== SMART AI SUITE (Zero DB Image Storage) ====================
    // Calls Supabase Edge Function 'salesops-ai' when deployed; falls back seamlessly to local deterministic engines.
    async function callSalesOpsAiEdge(payload, opts = {}) {
      if (!sbClient || !sbClient.functions || typeof sbClient.functions.invoke !== 'function') {
        return { _error: 'Supabase client not ready.' };
      }
      const timeoutMs = Number(opts.timeoutMs) || 15000;
      const maxRetries = typeof opts.retries === 'number' ? opts.retries : 1;
      let lastError = 'Edge Function request failed';

      for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
          const invokePromise = sbClient.functions.invoke('Salesops-ai', { body: payload });
          const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Request timed out after ' + Math.round(timeoutMs / 1000) + 's')), timeoutMs)
          );
          const { data, error } = await Promise.race([invokePromise, timeoutPromise]);
          if (error) {
            let detail = error.message || 'Edge Function request failed';
            let status = 0;
            try {
              if (error.context && typeof error.context.status === 'number') status = error.context.status;
              if (error.context && typeof error.context.json === 'function') {
                const errBody = await error.context.json();
                if (errBody && errBody.error) detail = `${status || ''} ${errBody.error}`.trim();
                else if (status) detail = `HTTP ${status}: ${detail}`;
              } else if (error.context && typeof error.context.text === 'function') {
                const txt = await error.context.text();
                if (txt) detail = txt.slice(0, 200);
              }
            } catch (e2) { console.warn('SalesOps:', e2?.message || e2); }
            lastError = detail;
            console.warn(`Salesops-ai invoke error (attempt ${attempt + 1}):`, detail, error);
            // Don't retry client/config/auth errors
            if (status >= 400 && status < 500 && status !== 429) return { _error: detail };
          } else if (data && data.error) {
            lastError = data.error;
            console.warn(`Salesops-ai response error (attempt ${attempt + 1}):`, data.error);
            if (/not set|unsupported|unauthorized/i.test(data.error)) return { _error: data.error };
          } else if (data) {
            return data;
          } else {
            lastError = 'Empty AI response.';
          }
        } catch (e) {
          lastError = e?.message || 'Network error calling AI.';
          console.warn(`Salesops-ai exception (attempt ${attempt + 1}):`, e);
        }
        if (attempt < maxRetries) {
          await new Promise(r => setTimeout(r, 450));
        }
      }
      return { _error: lastError };
    }

    function parseReceiptTextLocal(raw) {
      const text = String(raw || '');
      const amtMatch = text.match(/(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d{1,2})?)/i) || text.match(/\b(\d{3,6}(?:\.\d{1,2})?)\b/);
      const amount = amtMatch ? Math.round(Number(String(amtMatch[1]).replace(/,/g, '')) || 0) : 0;
      const utrMatch = text.match(/(?:utr|ref(?:erence)?|txn|imps|neft|rrn)[:#\s-]*([A-Za-z0-9]{6,22})/i) || text.match(/\b(\d{12})\b/);
      const ref = utrMatch ? utrMatch[1] : '';
      const lower = text.toLowerCase();
      let mode = '';
      if (lower.includes('current')) mode = 'Current Account';
      else if (lower.includes('savings')) mode = 'Savings Account';
      else if (lower.includes('cash')) mode = 'Cash';
      const dateIso = text.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
      const dateDmy = text.match(/\b(\d{1,2})[-\/](\d{1,2})[-\/](20\d{2})\b/);
      let date = '';
      if (dateIso) date = dateIso[1];
      else if (dateDmy) date = `${dateDmy[3]}-${String(dateDmy[2]).padStart(2, '0')}-${String(dateDmy[1]).padStart(2, '0')}`;
      return { amount, ref, mode, date };
    }

    function parseQuoteTextLocal(raw) {
      const text = String(raw || '');
      const lower = text.toLowerCase();
      const nameMatch = text.match(/(?:guest|client|name)\s*[:=-]\s*([^\n,|]+)/i);
      const phoneMatch = text.match(/(?:\+91[\s-]?)?([6-9]\d{4}[\s-]?\d{5})/);
      const nightsMatch = text.match(/(\d{1,2})\s*(?:n|nights?)\b/i);
      const sellingMatch = text.match(/(?:total|package|selling|quote|price)\s*(?:price|cost|amount)?\s*[:=-]?\s*(?:₹|rs\.?|inr)?\s*([\d,]+)/i);
      const advMatch = text.match(/(?:advance|paid|token|received)\s*[:=-]?\s*(?:₹|rs\.?|inr)?\s*([\d,]+)/i);
      const dateIso = text.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
      const dateDmy = text.match(/\b(\d{1,2})[-\/](\d{1,2})[-\/](20\d{2})\b/);
      let startDate = '';
      if (dateIso) startDate = dateIso[1];
      else if (dateDmy) startDate = `${dateDmy[3]}-${String(dateDmy[2]).padStart(2, '0')}-${String(dateDmy[1]).padStart(2, '0')}`;
      else {
        const monMatch = text.match(/\b(\d{1,2})\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s*(20\d{2})?\b/i);
        if (monMatch) {
          const months = { jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06', jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12' };
          const yr = monMatch[3] || TODAY.slice(0, 4);
          startDate = `${yr}-${months[monMatch[2].slice(0, 3).toLowerCase()]}-${String(monMatch[1]).padStart(2, '0')}`;
        }
      }
      const hotels = [];
      if (typeof HOTEL_CATALOG === 'object' && HOTEL_CATALOG) {
        Object.entries(HOTEL_CATALOG).forEach(([island, map]) => {
          Object.keys(map || {}).forEach(hName => {
            if (lower.includes(hName.toLowerCase())) {
              hotels.push({ island, name: hName, checkIn: startDate || TODAY });
            }
          });
        });
      }
      const ferries = [];
      ['Green Ocean', 'Makruzz', 'Nautika'].forEach(f => {
        if (lower.includes(f.toLowerCase())) {
          ferries.push({ name: f, checkIn: startDate || TODAY });
        }
      });
      return {
        clientName: nameMatch ? nameMatch[1].trim() : '',
        clientPhone: phoneMatch ? phoneMatch[0].trim() : '',
        nights: nightsMatch ? Math.min(30, Math.max(1, parseInt(nightsMatch[1], 10))) : null,
        startDate,
        sellingPrice: sellingMatch ? Number(String(sellingMatch[1]).replace(/,/g, '')) || 0 : 0,
        advancePaid: advMatch ? Number(String(advMatch[1]).replace(/,/g, '')) || 0 : 0,
        hotels,
        ferries
      };
    }

    function applyParsedQuoteToSalesForm(parsed, sourceLabel) {
      const filled = [];
      const checkNotes = [];
      if (parsed.clientName && document.getElementById('saleClientName')) {
        const _sp = splitClientSalutation(parsed.clientName);
        const _salEl = document.getElementById('saleClientSalutation');
        if (_salEl) _salEl.value = _sp.salutation;
        document.getElementById('saleClientName').value = _sp.name;
        filled.push(`Guest: ${formatClientNameWithSalutation(_sp.salutation, _sp.name)}`);
      } else checkNotes.push('Guest name');
      if (parsed.clientPhone && document.getElementById('saleClientPhone')) {
        document.getElementById('saleClientPhone').value = parsed.clientPhone;
        filled.push(`Phone: ${parsed.clientPhone}`);
      } else checkNotes.push('Phone');
      if (parsed.startDate && document.getElementById('saleStartDate')) {
        document.getElementById('saleStartDate').value = parsed.startDate;
        filled.push(`Start: ${parsed.startDate}`);
      } else checkNotes.push('Start date');
      if (parsed.nights && document.getElementById('saleDurationSelect')) {
        const durSel = document.getElementById('saleDurationSelect');
        const customInp = document.getElementById('saleCustomNights');
        const preset = ['2', '3', '4', '5', '6', '7', '8'].includes(String(parsed.nights));
        durSel.value = preset ? String(parsed.nights) : 'custom';
        if (customInp) {
          customInp.classList.toggle('hidden', preset);
          customInp.value = String(parsed.nights);
        }
        filled.push(`${parsed.nights}N`);
      }
      if (typeof updateTripDatesAndBounds === 'function') updateTripDatesAndBounds();
      if (parsed.sellingPrice > 0 && document.getElementById('saleSellingPrice')) {
        document.getElementById('saleSellingPrice').value = parsed.sellingPrice;
        filled.push(`Selling: ${formatINR(parsed.sellingPrice)}`);
      }
      if (Array.isArray(parsed.hotels) && parsed.hotels.length) {
        const hc = document.getElementById('saleHotelRows');
        if (hc) {
          hc.innerHTML = '';
          parsed.hotels.forEach(h => addSalesVendorRow('hotel', {
            island: h.island || 'Port Blair',
            name: h.name || '',
            checkIn: h.checkIn || document.getElementById('saleStartDate')?.value || TODAY,
            nights: h.nights || 1,
            cost: h.cost || '',
            charged: h.charged || ''
          }));
          filled.push(`${parsed.hotels.length} hotel${parsed.hotels.length === 1 ? '' : 's'}`);
        }
      }
      if (Array.isArray(parsed.ferries) && parsed.ferries.length) {
        const fc = document.getElementById('saleFerryRows');
        if (fc) {
          fc.innerHTML = '';
          parsed.ferries.forEach(f => addSalesVendorRow('ferry', {
            name: f.name || 'Green Ocean',
            loc: f.loc || 'Port Blair → Havelock',
            checkIn: f.checkIn || document.getElementById('saleStartDate')?.value || TODAY,
            cost: f.cost || '',
            charged: f.charged || ''
          }));
          filled.push(`${parsed.ferries.length} ferr${parsed.ferries.length === 1 ? 'y' : 'ies'}`);
        }
      }
      const note = document.getElementById('aiQuoteReviewNote');
      if (note) {
        note.classList.remove('hidden');
        note.innerHTML = `<strong>${escapeAttr(sourceLabel)}:</strong> Filled ${escapeAttr(filled.join(', ') || 'basic fields')}.` +
          (checkNotes.length ? ` Please verify: <strong>${escapeAttr(checkNotes.join(', '))}</strong>.` : ' Review all amounts before handing over.');
      }
    }

    function fileToBase64NoStore(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const res = String(reader.result || '');
          resolve(res.includes(',') ? res.split(',')[1] : res);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }

    async function compressImageToJpegBase64(file, maxWidth = 1200, quality = 0.78) {
      const objectUrl = URL.createObjectURL(file);
      try {
        const img = await new Promise((resolve, reject) => {
          const el = new Image();
          el.onload = () => resolve(el);
          el.onerror = () => reject(new Error('Image decode failed'));
          el.src = objectUrl;
        });
        const srcW = img.naturalWidth || img.width || 1;
        const srcH = img.naturalHeight || img.height || 1;
        const maxH = 1600;
        const scale = Math.min(1, maxWidth / srcW, maxH / srcH);
        const dstW = Math.max(1, Math.round(srcW * scale));
        const dstH = Math.max(1, Math.round(srcH * scale));
        const canvas = document.createElement('canvas');
        canvas.width = dstW;
        canvas.height = dstH;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas unavailable');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, dstW, dstH);
        ctx.drawImage(img, 0, 0, dstW, dstH);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
        const sizeKB = Math.max(1, Math.round((base64.length * 0.75) / 1024));
        return { base64, mimeType: 'image/jpeg', sizeKB };
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    }

    function checkPayVendorDuplicateWarning() {
      const banner = document.getElementById('payAnomalyBanner');
      if (!banner) return;
      const b = state.bookings.find(x => x.id === modalContext.bookingId);
      const v = b?.vendors?.find(x => x.id === modalContext.vendorId);
      if (!b || !v) { banner.classList.add('hidden'); return; }
      const amt = Number(document.getElementById('payAmountInput')?.value) || 0;
      const dt = document.getElementById('payDateInput')?.value || '';
      const due = Math.max(0, (Number(v.totalCost) || 0) - (Number(v.paidAmount) || 0));
      const dup = amt > 0 && (state.ledger || []).find(t =>
        t.type === 'outflow' && t.bookingId === b.id &&
        (t.vendorId === v.id || t.party === v.name) &&
        Number(t.amount) === amt && (!dt || t.date === dt)
      );
      const warnings = [];
      if (dup) warnings.push(`Possible duplicate payout: ${formatINR(amt)} to ${v.name} is already logged on ${formatDateShort(dup.date)}.`);
      if (amt > due && due > 0) warnings.push(`Amount (${formatINR(amt)}) exceeds remaining vendor balance (${formatINR(due)}).`);
      if (warnings.length) {
        banner.textContent = warnings.join(' ');
        banner.classList.remove('hidden');
      } else {
        banner.classList.add('hidden');
      }
    }

    function runSalesOpsAnomalies() {
      const issues = [];
      const seenOutflows = new Map();
      (state.ledger || []).filter(t => t && t.type === 'outflow').forEach(t => {
        const key = `${t.bookingId}|${t.party}|${t.amount}|${t.date}`;
        if (seenOutflows.has(key)) issues.push(`Duplicate payout: ${formatINR(t.amount)} to ${t.party} (${t.bookingId}, ${formatDateShort(t.date)})`);
        seenOutflows.set(key, true);
      });
      (state.bookings || []).filter(b => b.status !== 'cancelled').forEach(b => {
        (b.vendors || []).forEach(v => {
          const ch = Number(v.chargedAmount) || 0;
          const vc = Number(v.totalCost) || 0;
          if (vc > 0 && ch > 0 && ch < vc) {
            issues.push(`Negative margin (${formatINR(ch - vc)}): ${v.name} on ${b.id}`);
          }
        });
      });
      const tomorrow = addDays(TODAY, 1);
      const missingTime = [];
      (state.cabSheets || []).forEach(s => {
        (s.duties || []).forEach(d => {
          if ((d.date === TODAY || d.date === tomorrow) && !d.pickupTime) {
            missingTime.push(`${s.clientName} (${formatDateShort(d.date)})`);
          }
        });
      });
      if (missingTime.length) issues.push(`Missing pickup time on ${missingTime.length} upcoming cab dut${missingTime.length === 1 ? 'y' : 'ies'}: ${missingTime.slice(0, 3).join(', ')}`);
      const pendingCancels = (state.bookings || []).filter(b => b.status === 'cancelled' && computeCancellationTotals(b).pendingCount > 0);
      if (pendingCancels.length) issues.push(`${pendingCancels.length} cancelled trip${pendingCancels.length === 1 ? '' : 's'} still have Pending / Mailed vendor recoveries.`);
      return issues;
    }

    function answerSalesOpsQueryLocal(query) {
      const q = String(query || '').trim().toLowerCase();
      if (q.includes('anomal') || q.includes('mistake') || q.includes('check') || q.includes('duplicate')) {
        const issues = runSalesOpsAnomalies();
        return issues.length
          ? `Found ${issues.length} item${issues.length === 1 ? '' : 's'} to review:\n• ` + issues.join('\n• ')
          : 'No anomalies found — no duplicate payouts, negative margins, or missing upcoming cab pickup times.';
      }
      if (q.includes('t-1') || q.includes('tomorrow') || q.includes('due')) {
        const tomorrow = addDays(TODAY, 1);
        const dueItems = [];
        (state.bookings || []).filter(b => b.status !== 'cancelled').forEach(b => {
          (b.vendors || []).forEach(v => {
            if (v.type === 'hotel' && v.status === 'balance_due' && effectiveBalanceDueDate(v) <= tomorrow) {
              const bal = Math.max(0, (Number(v.totalCost) || 0) - (Number(v.paidAmount) || 0));
              if (bal > 0) dueItems.push({ bId: b.id, name: v.name, bal, due: effectiveBalanceDueDate(v) });
            }
          });
        });
        if (!dueItems.length) return `No hotel T-1 balances are due on or before ${formatDateShort(tomorrow)}.`;
        const total = dueItems.reduce((s, x) => s + x.bal, 0);
        return `T-1 hotel balances due by ${formatDateShort(tomorrow)}: ${formatINR(total)} total\n• ` +
          dueItems.map(x => `${x.name} (${x.bId}): ${formatINR(x.bal)} — due ${formatDateShort(x.due)}`).join('\n• ');
      }
      if (q.includes('cancel') || q.includes('refund')) {
        const canc = (state.bookings || []).filter(b => b.status === 'cancelled');
        if (!canc.length) return 'No cancelled bookings found.';
        let pending = 0, cashLeft = 0;
        const lines = canc.map(b => {
          const t = computeCancellationTotals(b);
          pending += t.pendingCount;
          cashLeft += t.cashLeftWithUs;
          return `${b.id} (${b.clientName}): Cash left ${formatINR(t.cashLeftWithUs)}, Credits ${formatINR(t.creditNotes + t.walletRefunds)}, Pending recoveries: ${t.pendingCount}`;
        });
        if (q.includes('draft') || q.includes('whatsapp')) {
          const first = canc[0];
          return `Hi Team,\n\nGentle follow-up on the cancellation refund / credit note for *${first.clientName}* (${first.id}). Please share the credit note or refund confirmation at the earliest.\n\nThanks,\nTryTrabby Ops`;
        }
        return `${canc.length} cancelled trip(s) • Cash left: ${formatINR(cashLeft)} • Pending recoveries: ${pending}\n• ` + lines.join('\n• ');
      }
      for (const vName of ['green ocean', 'makruzz', 'nautika']) {
        if (q.includes(vName)) {
          const txns = (state.ledger || []).filter(t => t.type === 'outflow' && String(t.party || '').toLowerCase().includes(vName));
          const sum = txns.reduce((s, t) => s + (Number(t.amount) || 0), 0);
          return `Total paid to ${vName.replace(/\b\w/g, c => c.toUpperCase())}: ${formatINR(sum)} across ${txns.length} payout${txns.length === 1 ? '' : 's'}.`;
        }
      }
      const activeCnt = (state.bookings || []).filter(b => b.status !== 'cancelled').length;
      const totalPaid = (state.ledger || []).filter(t => t.type === 'outflow').reduce((s, t) => s + (Number(t.amount) || 0), 0);
      const totalCollected = (state.ledger || []).filter(t => t.type === 'inflow').reduce((s, t) => s + (Number(t.amount) || 0), 0);
      return `Live snapshot: ${activeCnt} active bookings • Collected: ${formatINR(totalCollected)} • Vendor payouts: ${formatINR(totalPaid)}. Try asking about "T-1 due tomorrow", "Green Ocean spend", "pending refunds", or "anomaly check".`;
    }

    let aiCopilotHistory = [];

    function renderCopilotMarkdownSafe(raw) {
      const escaped = String(raw || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      return escaped
        .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
        .replace(/(^|\n)[-*]\s+/g, '$1• ');
    }

    function appendCopilotMsg(text, isUser = false, meta = '') {
      const box = document.getElementById('aiCopilotMessages');
      if (!box) return null;
      const div = document.createElement('div');
      if (isUser) {
        div.className = 'ml-8 rounded-xl bg-indigo-600 text-white px-3 py-2 whitespace-pre-line leading-relaxed';
        div.textContent = text;
      } else {
        div.className = 'mr-3 rounded-xl bg-slate-100 text-slate-800 px-3 py-2.5 space-y-1.5';
        const body = document.createElement('div');
        body.className = 'whitespace-pre-line leading-relaxed';
        body.innerHTML = renderCopilotMarkdownSafe(text);
        div.appendChild(body);
        if (meta !== 'loading') {
          const foot = document.createElement('div');
          foot.className = 'flex items-center justify-between gap-2 pt-1 border-t border-slate-200/80 text-[10px] text-slate-500';
          const tag = document.createElement('span');
          tag.textContent = meta || '';
          const copyBtn = document.createElement('button');
          copyBtn.type = 'button';
          copyBtn.className = 'font-semibold text-indigo-700 hover:underline';
          copyBtn.textContent = 'Copy';
          copyBtn.addEventListener('click', () => {
            copyTextSafely(text);
            copyBtn.textContent = 'Copied!';
            setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1500);
          });
          foot.appendChild(tag);
          foot.appendChild(copyBtn);
          div.appendChild(foot);
        }
      }
      box.appendChild(div);
      box.scrollTop = box.scrollHeight;
      return div;
    }

    function buildSalesOpsAiContext() {
      const tomorrow = addDays(TODAY, 1);
      const bookings = state.bookings || [];
      const active = bookings.filter(b => b.status !== 'cancelled');
      const cancelled = bookings.filter(b => b.status === 'cancelled');
      const ledger = state.ledger || [];
      const cabSheets = state.cabSheets || [];

      const totalSelling = active.reduce((s, b) => s + (Number(b.sellingPrice) || 0), 0);
      const totalCollected = active.reduce((s, b) => s + (Number(b.clientPaid) || 0), 0);
      let totalVendorCost = 0, totalVendorPaid = 0;
      const vendorDues = [];
      const vendorSpendMap = {};
      const execMap = {};

      active.forEach(b => {
        const exec = b.salesExec || 'Unassigned';
        if (!execMap[exec]) execMap[exec] = { bookings: 0, selling: 0, collected: 0, vendorCost: 0 };
        execMap[exec].bookings += 1;
        execMap[exec].selling += Number(b.sellingPrice) || 0;
        execMap[exec].collected += Number(b.clientPaid) || 0;
        (b.vendors || []).forEach(v => {
          const cost = Number(v.totalCost) || 0;
          const paid = Number(v.paidAmount) || 0;
          totalVendorCost += cost;
          totalVendorPaid += paid;
          execMap[exec].vendorCost += cost;
          const rem = Math.max(0, cost - paid);
          if (rem > 0) {
            const due = (typeof effectiveBalanceDueDate === 'function' ? effectiveBalanceDueDate(v) : (v.balanceDueDate || v.checkIn || b.startDate)) || b.startDate || '';
            vendorDues.push({ bId: b.id, guest: b.clientName, vendor: v.name, type: v.type, due, balance: rem });
          }
        });
      });
      vendorDues.sort((a, b) => String(a.due || '9999').localeCompare(String(b.due || '9999')));

      ledger.filter(t => t.type === 'outflow').forEach(t => {
        const p = String(t.party || 'Unknown').trim();
        if (!vendorSpendMap[p]) vendorSpendMap[p] = { paid: 0, count: 0 };
        vendorSpendMap[p].paid += Number(t.amount) || 0;
        vendorSpendMap[p].count += 1;
      });
      const topVendorsPaid = Object.entries(vendorSpendMap)
        .map(([vendor, s]) => ({ vendor, paid: s.paid, payouts: s.count }))
        .sort((a, b) => b.paid - a.paid)
        .slice(0, 20);

      const guestBalancesDue = active
        .map(b => ({ id: b.id, guest: b.clientName, startDate: b.startDate, selling: Number(b.sellingPrice) || 0, paid: Number(b.clientPaid) || 0, due: Math.max(0, (Number(b.sellingPrice) || 0) - (Number(b.clientPaid) || 0)) }))
        .filter(x => x.due > 0)
        .sort((a, b) => b.due - a.due)
        .slice(0, 20);

      const openCredits = (state.vendorCredits || [])
        .filter(c => c && c.status !== 'used')
        .map(c => {
          const rem = c.remainingAmount !== undefined ? Number(c.remainingAmount) : (Number(c.amount) || 0);
          return { id: c.id, type: c.type || '', vendor: c.vendorName || '', sourceBooking: c.bookingId || '', remaining: Math.max(0, rem), total: Number(c.amount) || 0 };
        })
        .filter(c => c.remaining > 0)
        .slice(0, 25);

      const cabMovements = [];
      cabSheets.forEach(s => {
        (s.duties || []).forEach(d => {
          if (d.date === TODAY || d.date === tomorrow) {
            cabMovements.push({ sheetId: s.id, bookingId: s.bookingId, guest: s.clientName, island: s.island, vendor: s.vendorName, date: d.date, time: d.pickupTime || '', vehicle: d.vehicle || '', route: d.route || '' });
          }
        });
      });

      const pendingRefunds = cancelled.map(b => {
        const t = typeof computeCancellationTotals === 'function' ? computeCancellationTotals(b) : { cashLeftWithUs: 0, creditNotes: 0, walletRefunds: 0, pendingCount: 0 };
        return { id: b.id, guest: b.clientName, cashLeft: t.cashLeftWithUs, credits: t.creditNotes + t.walletRefunds, pendingRecoveries: t.pendingCount };
      });

      const recentBookings = active.slice(0, 35).map(b => ({
        id: b.id, guest: b.clientName, phone: b.clientPhone || '', exec: b.salesExec || '',
        start: b.startDate, end: b.endDate, selling: Number(b.sellingPrice) || 0,
        paid: Number(b.clientPaid) || 0, isLegacy: Boolean(b.isLegacy)
      }));

      const pendingCabSheets = cabSheets
        .filter(s => s.status !== 'cleared')
        .slice(0, 25)
        .map(s => ({ id: s.id, bookingId: s.bookingId, guest: s.clientName, vendor: s.vendorName, island: s.island, status: s.status, duties: (s.duties || []).length, totalCost: Number(s.totalCost) || 0, locked: Boolean(s.isLocked) }));

      return {
        today: TODAY,
        tomorrow,
        kpis: {
          activeBookings: active.length,
          cancelledBookings: cancelled.length,
          totalSelling,
          totalCollected,
          guestReceivable: Math.max(0, totalSelling - totalCollected),
          totalVendorCost,
          totalVendorPaid,
          vendorPayablesDue: Math.max(0, totalVendorCost - totalVendorPaid),
          estimatedMargin: totalSelling - totalVendorCost,
          ledgerInflows: ledger.filter(t => t.type === 'inflow').reduce((s, t) => s + (Number(t.amount) || 0), 0),
          ledgerOutflows: ledger.filter(t => t.type === 'outflow').reduce((s, t) => s + (Number(t.amount) || 0), 0),
        },
        salesExecSummary: execMap,
        overdueAndUpcomingVendorDues: vendorDues.slice(0, 25),
        guestBalancesDue,
        openCredits,
        topVendorsPaid,
        cabMovementsTodayAndTomorrow: cabMovements.slice(0, 25),
        pendingCabSheets,
        pendingRefunds,
        recentBookings,
      };
    }

    async function askSalesOpsAssistant(question) {
      const q = String(question || '').trim();
      if (!q) return;
      const sendBtn = document.getElementById('btnSendAiCopilot');
      appendCopilotMsg(q, true);
      const loadingEl = appendCopilotMsg('Milo is checking live data…', false, 'loading');
      if (sendBtn) sendBtn.disabled = true;

      try {
        const contextSummary = buildSalesOpsAiContext();
        const edgeRes = await callSalesOpsAiEdge(
          { action: 'assistant_chat', question: q, history: aiCopilotHistory.slice(-6), contextSummary },
          { timeoutMs: 18000, retries: 1 }
        );
        if (loadingEl) loadingEl.remove();
        if (edgeRes && edgeRes.reply) {
          aiCopilotHistory.push({ role: 'user', text: q });
          aiCopilotHistory.push({ role: 'model', text: edgeRes.reply });
          if (aiCopilotHistory.length > 12) aiCopilotHistory = aiCopilotHistory.slice(-12);
          appendCopilotMsg(edgeRes.reply, false, edgeRes.modelUsed ? `Milo • ${edgeRes.modelUsed}` : 'Gemini • Live Data');
        } else {
          const fallback = answerSalesOpsQueryLocal(q);
          appendCopilotMsg(fallback, false, 'Local snapshot (deploy Salesops-ai to enable full AI chat)');
        }
      } catch (err) {
        if (loadingEl) loadingEl.remove();
        appendCopilotMsg(answerSalesOpsQueryLocal(q), false, 'Local snapshot fallback');
      } finally {
        if (sendBtn) sendBtn.disabled = false;
      }
    }

    // Wire Paste-to-Handover
    document.getElementById('btnToggleAiQuote')?.addEventListener('click', () => {
      document.getElementById('aiQuotePanel')?.classList.toggle('hidden');
    });
    document.getElementById('btnAiParseQuote')?.addEventListener('click', async () => {
      const raw = document.getElementById('aiQuoteInput')?.value.trim() || '';
      if (!raw) { showToast('Paste a quote or WhatsApp message first.'); return; }
      const note = document.getElementById('aiQuoteReviewNote');
      if (note) { note.classList.remove('hidden'); note.textContent = 'Parsing quote...'; }
      const edgeRes = await callSalesOpsAiEdge({ action: 'parse_quote', text: raw, catalog: HOTEL_CATALOG });
      if (edgeRes && edgeRes.parsed) {
        applyParsedQuoteToSalesForm(edgeRes.parsed, 'Gemini AI Extracted');
        showToast('AI pre-filled the handover form — please review.');
      } else {
        applyParsedQuoteToSalesForm(parseQuoteTextLocal(raw), 'Smart Local Parser');
        showToast('Form pre-filled — please review highlighted fields.');
      }
    });

    // Wire Pay Vendor & Client Receipt scanners + duplicate guard
    async function handleReceiptScan(fileInput, statusEl, target) {
      const file = fileInput?.files?.[0];
      if (!file) return;
      const startedAt = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
      if (statusEl) { statusEl.classList.remove('hidden'); statusEl.textContent = 'Compressing image…'; }
      try {
        let imgPayload;
        try {
          imgPayload = await compressImageToJpegBase64(file, 1200, 0.78);
        } catch (compErr) {
          console.warn('Receipt compression fallback:', compErr?.message || compErr);
          const rawB64 = await fileToBase64NoStore(file);
          imgPayload = {
            base64: rawB64,
            mimeType: file.type || 'image/jpeg',
            sizeKB: Math.max(1, Math.round((rawB64.length * 0.75) / 1024)),
          };
        }
        if (statusEl) statusEl.textContent = `Reading receipt (${imgPayload.sizeKB} KB)…`;
        const edgeRes = await callSalesOpsAiEdge(
          { action: 'scan_receipt', imageBase64: imgPayload.base64, mimeType: imgPayload.mimeType },
          { timeoutMs: 15000, retries: 1 }
        );
        if (edgeRes && edgeRes.receipt) {
          const r = edgeRes.receipt;
          if (target === 'pay') {
            if (r.amount > 0) document.getElementById('payAmountInput').value = r.amount;
            if (r.date) document.getElementById('payDateInput').value = r.date;
            if (r.ref) document.getElementById('payUtrInput').value = r.ref;
            if (r.mode) document.getElementById('payModeSelect').value = r.mode;
            checkPayVendorDuplicateWarning();
          } else {
            if (r.amount > 0) { document.getElementById('clientReceiptAmt').value = r.amount; if (typeof updateClientReceiptGst === 'function') updateClientReceiptGst(); }
            if (r.date) document.getElementById('clientReceiptDate').value = r.date;
            if (r.ref) document.getElementById('clientReceiptRef').value = r.ref;
            if (r.mode) { document.getElementById('clientReceiptMode').value = r.mode; if (typeof updateClientReceiptGst === 'function') updateClientReceiptGst(); }
          }
          const elapsedMs = ((typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now()) - startedAt;
          const secs = Math.max(0.1, elapsedMs / 1000).toFixed(1);
          if (statusEl) statusEl.textContent = `Extracted in ${secs}s (${imgPayload.sizeKB} KB) — please verify before saving.`;
        } else {
          const reason = edgeRes?._error ? ` (${edgeRes._error})` : '';
          if (statusEl) statusEl.textContent = `Could not scan image${reason} — check Salesops-ai logs/settings or paste SMS text below.`;
        }
      } catch (err) {
        if (statusEl) statusEl.textContent = 'Could not read image. Try pasting SMS text below.';
      } finally {
        fileInput.value = '';
      }
    }
    document.getElementById('payReceiptFile')?.addEventListener('change', (e) => handleReceiptScan(e.target, document.getElementById('payScanStatus'), 'pay'));
    document.getElementById('payReceiptCamera')?.addEventListener('change', (e) => handleReceiptScan(e.target, document.getElementById('payScanStatus'), 'pay'));
    document.getElementById('crReceiptFile')?.addEventListener('change', (e) => handleReceiptScan(e.target, document.getElementById('crScanStatus'), 'cr'));
    document.getElementById('crReceiptCamera')?.addEventListener('change', (e) => handleReceiptScan(e.target, document.getElementById('crScanStatus'), 'cr'));

    document.getElementById('btnPayParseText')?.addEventListener('click', () => {
      const r = parseReceiptTextLocal(document.getElementById('payReceiptText')?.value || '');
      if (r.amount > 0) document.getElementById('payAmountInput').value = r.amount;
      if (r.date) document.getElementById('payDateInput').value = r.date;
      if (r.ref) document.getElementById('payUtrInput').value = r.ref;
      if (r.mode) document.getElementById('payModeSelect').value = r.mode;
      checkPayVendorDuplicateWarning();
      const s = document.getElementById('payScanStatus');
      if (s) { s.classList.remove('hidden'); s.textContent = r.amount || r.ref ? `Extracted ${r.amount ? formatINR(r.amount) : ''}${r.ref ? ' • Ref ' + r.ref : ''}. Please verify.` : 'No amount/UTR found in text.'; }
    });
    document.getElementById('btnCrParseText')?.addEventListener('click', () => {
      const r = parseReceiptTextLocal(document.getElementById('crReceiptText')?.value || '');
      if (r.amount > 0) { document.getElementById('clientReceiptAmt').value = r.amount; if (typeof updateClientReceiptGst === 'function') updateClientReceiptGst(); }
      if (r.date) document.getElementById('clientReceiptDate').value = r.date;
      if (r.ref) document.getElementById('clientReceiptRef').value = r.ref;
      if (r.mode) { document.getElementById('clientReceiptMode').value = r.mode; if (typeof updateClientReceiptGst === 'function') updateClientReceiptGst(); }
      const s = document.getElementById('crScanStatus');
      if (s) { s.classList.remove('hidden'); s.textContent = r.amount || r.ref ? `Extracted ${r.amount ? formatINR(r.amount) : ''}${r.ref ? ' • Ref ' + r.ref : ''}. Please verify.` : 'No amount/UTR found in text.'; }
    });
    document.getElementById('payAmountInput')?.addEventListener('input', checkPayVendorDuplicateWarning);
    document.getElementById('payDateInput')?.addEventListener('change', checkPayVendorDuplicateWarning);

    // Wire Ask SalesOps AI Copilot
    document.getElementById('btnOpenAiCopilot')?.addEventListener('click', () => {
      document.getElementById('aiCopilotPanel')?.classList.toggle('hidden');
    });
    document.getElementById('btnCloseAiCopilot')?.addEventListener('click', () => {
      document.getElementById('aiCopilotPanel')?.classList.add('hidden');
    });
    document.getElementById('btnClearAiCopilot')?.addEventListener('click', () => {
      aiCopilotHistory = [];
      const box = document.getElementById('aiCopilotMessages');
      if (box) box.innerHTML = '<div class="bg-slate-100 rounded-xl px-3 py-2.5 text-slate-700 leading-relaxed">Meow! Chat cleared. Ask Milo about bookings, payouts, credits, cabs, margins, or draft a WhatsApp message.</div>';
    });
    document.querySelectorAll('[data-ai-prompt]').forEach(btn => {
      btn.addEventListener('click', () => {
        askSalesOpsAssistant(btn.dataset.aiPrompt);
      });
    });
    document.getElementById('formAiCopilot')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const inp = document.getElementById('aiCopilotInput');
      const q = inp?.value.trim() || '';
      if (!q) return;
      inp.value = '';
      await askSalesOpsAssistant(q);
    });


    // === PRODUCTION HARDENING: SYNC STATUS, AUDIT LOG, MONTH LOCKS, BACKUP, CREDITS & BANK RECON ===
    function setSyncStatus(mode, text) {
      const pill = document.getElementById('syncStatusPill');
      const dot = document.getElementById('syncStatusDot');
      const lbl = document.getElementById('syncStatusText');
      if (!pill || !dot || !lbl) return;
      lbl.textContent = text || mode;
      if (mode === 'syncing') {
        pill.className = 'hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-full bg-amber-50 border border-amber-200 text-[10px] font-bold text-amber-700';
        dot.className = 'w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse';
      } else if (mode === 'offline' || mode === 'error') {
        pill.className = 'hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-full bg-rose-50 border border-rose-200 text-[10px] font-bold text-rose-700';
        dot.className = 'w-1.5 h-1.5 rounded-full bg-rose-500';
      } else {
        pill.className = 'hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700';
        dot.className = 'w-1.5 h-1.5 rounded-full bg-emerald-500';
      }
    }

    window.addEventListener('online', () => {
      setSyncStatus('syncing', 'Reconnecting...');
      if (typeof pullStateFromCloud === 'function') pullStateFromCloud();
    });
    window.addEventListener('offline', () => {
      setSyncStatus('offline', 'Offline');
    });
    window.addEventListener('unhandledrejection', (ev) => {
      console.error('Unhandled async error:', ev?.reason);
      setSyncStatus(navigator.onLine ? 'error' : 'offline', navigator.onLine ? 'Sync Error' : 'Offline');
    });

    function mergeAuditLogs(a, b) {
      const map = new Map();
      [...(a || []), ...(b || [])].forEach(entry => {
        if (entry && entry.id) map.set(entry.id, entry);
      });
      return Array.from(map.values())
        .sort((x, y) => (y.ts || 0) - (x.ts || 0))
        .slice(0, 500);
    }

    function recordAudit(action, detail, bookingId) {
      try {
        if (!Array.isArray(state.auditLog)) state.auditLog = [];
        const userObj = (typeof currentUser !== 'undefined' && currentUser) ? currentUser : { name: 'System', role: 'App' };
        state.auditLog.unshift({
          id: generateId('AUD'),
          ts: Date.now(),
          when: new Date().toISOString(),
          who: userObj.name || 'Staff',
          role: userObj.role || '',
          action: String(action || ''),
          detail: String(detail || ''),
          bookingId: String(bookingId || '')
        });
        if (state.auditLog.length > 500) state.auditLog = state.auditLog.slice(0, 500);
      } catch (e) { console.warn('SalesOps:', e?.message || e); }
    }

    function mergeLockedMonthsMeta(localObj, cloudObj) {
      const meta = {};
      const applyObj = (obj) => {
        if (!obj) return;
        const m = obj.lockedMonthsMeta && typeof obj.lockedMonthsMeta === 'object' ? obj.lockedMonthsMeta : {};
        Object.keys(m).forEach(ym => {
          const entry = m[ym];
          if (!entry) return;
          const ts = Number(entry.updatedAt) || 0;
          if (!meta[ym] || ts > (Number(meta[ym].updatedAt) || 0)) {
            meta[ym] = { locked: Boolean(entry.locked), updatedAt: ts };
          }
        });
        // Backward compatibility with legacy lockedMonths array entries that lack meta
        (Array.isArray(obj.lockedMonths) ? obj.lockedMonths : []).forEach(ym => {
          if (!meta[ym]) meta[ym] = { locked: true, updatedAt: 1 };
        });
      };
      applyObj(cloudObj);
      applyObj(localObj);
      const lockedMonths = Object.keys(meta).filter(ym => meta[ym].locked).sort();
      return { lockedMonths, lockedMonthsMeta: meta };
    }

    function isMonthLocked(dateStr) {
      if (!dateStr || typeof dateStr !== 'string') return false;
      const ym = dateStr.slice(0, 7);
      if (state.lockedMonthsMeta && state.lockedMonthsMeta[ym] !== undefined) {
        return Boolean(state.lockedMonthsMeta[ym].locked);
      }
      return Array.isArray(state.lockedMonths) && state.lockedMonths.includes(ym);
    }

    function exportFullBackupJson() {
      const d = new Date().toISOString().slice(0, 10);
      const payload = JSON.stringify({
        exportedAt: new Date().toISOString(),
        app: 'TryTrabby SalesOps',
        version: '2.0',
        data: state
      }, null, 2);
      const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `trytrabby_backup_${d}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      recordAudit('Backup Exported', `Exported full JSON backup (${(state.bookings || []).length} bookings, ${(state.ledger || []).length} txns)`, '');
      saveState();
      renderDataSafetyAndControls();
      showToast('Full JSON backup downloaded');
    }

    function importBackupJsonFile(file) {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || '{}'));
          const incoming = parsed.data && Array.isArray(parsed.data.bookings) ? parsed.data : (Array.isArray(parsed.bookings) ? parsed : null);
          if (!incoming) {
            showToast('Invalid backup JSON file.');
            return;
          }
          const delCabs = Array.from(new Set([...(state.deletedCabIds || []), ...(incoming.deletedCabIds || [])]));
          const delLedger = Array.from(new Set([...(state.deletedLedgerIds || []), ...(incoming.deletedLedgerIds || [])]));
          const delBookings = Array.from(new Set([...(state.deletedBookingIds || []), ...(incoming.deletedBookingIds || [])]));
          const delPetty = Array.from(new Set([...(state.deletedPettyIds || []), ...(incoming.deletedPettyIds || [])]));
          state = {
            bookings: mergeById(state.bookings || [], incoming.bookings || [], false).filter(b => !delBookings.includes(b.id)),
            cabSheets: mergeById(state.cabSheets || [], incoming.cabSheets || [], false).filter(c => !delCabs.includes(c.id)),
            pettyExpenses: mergeById(state.pettyExpenses || [], incoming.pettyExpenses || [], false).filter(p => !delPetty.includes(p.id)),
            ledger: mergeById(state.ledger || [], incoming.ledger || [], false).filter(t => !delLedger.includes(t.id)),
            deletedCabIds: delCabs,
            deletedLedgerIds: delLedger,
            deletedBookingIds: delBookings,
            deletedPettyIds: delPetty,
            deletedCreditIds: Array.from(new Set([...(state.deletedCreditIds || []), ...(incoming.deletedCreditIds || [])])),
            auditLog: mergeAuditLogs(state.auditLog || [], incoming.auditLog || []),
            ...mergeLockedMonthsMeta(state, incoming),
            vendorCredits: mergeById(state.vendorCredits || [], incoming.vendorCredits || [], false)
          };
          recordAudit('Backup Merged', `Merged backup from ${file.name} (total ${state.bookings.length} bookings)`, '');
          saveState();
          renderAll();
          showToast(`Backup merged safely (${state.bookings.length} bookings).`);
        } catch (err) {
          showToast('Could not read JSON backup: ' + (err.message || err));
        }
      };
      reader.readAsText(file);
    }

    function parseSimpleCsv(text) {
      const rows = [];
      let cur = [], field = '', inQ = false;
      for (let i = 0; i < text.length; i++) {
        const ch = text[i], next = text[i + 1];
        if (inQ) {
          if (ch === '"' && next === '"') { field += '"'; i++; }
          else if (ch === '"') inQ = false;
          else field += ch;
        } else {
          if (ch === '"') inQ = true;
          else if (ch === ',') { cur.push(field.trim()); field = ''; }
          else if (ch === '\n' || ch === '\r') {
            if (ch === '\r' && next === '\n') i++;
            cur.push(field.trim()); field = '';
            if (cur.some(x => x !== '')) rows.push(cur);
            cur = [];
          } else field += ch;
        }
      }
      if (field !== '' || cur.length) { cur.push(field.trim()); rows.push(cur); }
      return rows;
    }

    function runBankCsvReconciliation(text) {
      const box = document.getElementById('bankReconResult');
      if (!box) return;
      const rows = parseSimpleCsv(String(text || '').replace(/^\uFEFF/, ''));
      if (rows.length < 2) {
        box.innerHTML = '<div class="text-rose-600 font-semibold">CSV looks empty or has no data rows.</div>';
        return;
      }
      // Detect column indices for direction (Debit/Credit) & Date filtering
      const hdr = rows[0].map(h => String(h || '').toLowerCase());
      const debitIdx = hdr.findIndex(h => /debit|withdrawal|dr|paid out/.test(h));
      const creditIdx = hdr.findIndex(h => /credit|deposit|cr|paid in/.test(h));
      const dateIdx = hdr.findIndex(h => /date|txn dt/.test(h));
      const parseIsoDate = (raw) => {
        const s = String(raw || '').trim();
        let m = s.match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/);
        if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
        m = s.match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/);
        if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
        return '';
      };
      const cleanAmt = (raw) => {
        const n = parseFloat(String(raw || '').replace(/[₹,\s]/g, ''));
        return Number.isFinite(n) && n > 0 && n < 10000000 ? Math.round(n) : 0;
      };
      let minDate = '', maxDate = '';
      if (dateIdx >= 0) {
        for (let i = 1; i < rows.length; i++) {
          const d = parseIsoDate(rows[i][dateIdx]);
          if (d) {
            if (!minDate || d < minDate) minDate = d;
            if (!maxDate || d > maxDate) maxDate = d;
          }
        }
      }
      const padMin = minDate ? addDays(minDate, -2) : '';
      const padMax = maxDate ? addDays(maxDate, 2) : '';
      const ledgerList = (state.ledger || [])
        .filter(t => t.mode !== 'Credit Note / Wallet')
        .filter(t => (!padMin || !t.date || t.date >= padMin) && (!padMax || !t.date || t.date <= padMax))
        .map(t => ({
          id: t.id,
          date: t.date || '',
          party: t.party || '',
          type: t.type || '',
          amount: Math.round(Number(t.amount) || 0),
          ref: String(t.ref || '').toLowerCase().replace(/[^a-z0-9]/g, ''),
          matched: false
        }));
      let matched = 0;
      const unmatchedBank = [];
      for (let i = 1; i < rows.length; i++) {
        const line = rows[i].join(' ');
        const normLine = line.toLowerCase().replace(/[^a-z0-9]/g, '');
        const drAmt = debitIdx >= 0 ? cleanAmt(rows[i][debitIdx]) : 0;
        const crAmt = creditIdx >= 0 ? cleanAmt(rows[i][creditIdx]) : 0;
        const hasDirection = debitIdx >= 0 || creditIdx >= 0;
        const rowType = hasDirection ? (drAmt > 0 && crAmt === 0 ? 'outflow' : (crAmt > 0 && drAmt === 0 ? 'inflow' : '')) : '';
        const targetAmt = drAmt > 0 ? drAmt : (crAmt > 0 ? crAmt : 0);
        const nums = targetAmt > 0 ? [targetAmt] : rows[i].map(cleanAmt).filter(n => n > 0);
        const found = ledgerList.find(l => {
          if (l.matched) return false;
          if (rowType && l.type && l.type !== rowType) return false;
          return (l.ref.length >= 6 && normLine.includes(l.ref)) ||
            (l.amount > 0 && nums.some(n => n === l.amount));
        });
        if (found) { found.matched = true; matched++; }
        else if (nums.length) {
          unmatchedBank.push({ line: line.slice(0, 90), amt: nums[0] });
        }
      }
      const unmatchedLedger = ledgerList.filter(l => !l.matched);
      box.innerHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-3">
          <div class="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200"><div class="text-[10px] font-semibold text-emerald-700 uppercase">Matched</div><div class="text-lg font-bold text-emerald-900">${matched}</div></div>
          <div class="p-2.5 rounded-xl bg-amber-50 border border-amber-200"><div class="text-[10px] font-semibold text-amber-700 uppercase">In Bank, Not in App</div><div class="text-lg font-bold text-amber-900">${unmatchedBank.length}</div></div>
          <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200"><div class="text-[10px] font-semibold text-slate-600 uppercase">In App, Not in Bank</div><div class="text-lg font-bold text-slate-900">${unmatchedLedger.length}</div></div>
        </div>
        ${unmatchedBank.length ? `<div class="text-[11px] font-bold text-amber-800 mb-1">Top unmatched bank rows:</div><ul class="space-y-1 text-[11px] text-slate-700 list-disc pl-4">${unmatchedBank.slice(0, 8).map(u => `<li>${escapeHtml(u.line)}</li>`).join('')}</ul>` : '<div class="text-emerald-700 font-semibold">All bank statement rows matched!</div>'}
      `;
    }

    function getCreditRemaining(c) {
      if (!c || c.status === 'used') return 0;
      return c.remainingAmount !== undefined ? Math.max(0, Number(c.remainingAmount) || 0) : Math.max(0, Number(c.amount) || 0);
    }

    function getMatchingOpenCredits(vendorName) {
      const target = String(vendorName || '').trim().toLowerCase();
      if (!target) return [];
      return (Array.isArray(state.vendorCredits) ? state.vendorCredits : []).filter(c => {
        if (c.status === 'used' || getCreditRemaining(c) <= 0) return false;
        const vn = String(c.vendorName || '').trim().toLowerCase();
        return vn === target || vn.includes(target) || target.includes(vn);
      });
    }

    function renderPayVendorCreditBanner(v) {
      const box = document.getElementById('payVendorCreditBanner');
      if (!box) return;
      const target = String(v?.name || '').trim().toLowerCase();
      const allOpen = (Array.isArray(state.vendorCredits) ? state.vendorCredits : [])
        .filter(c => c.status !== 'used' && getCreditRemaining(c) > 0)
        .map(c => {
          const vn = String(c.vendorName || '').trim().toLowerCase();
          const isMatch = Boolean(target && vn && (vn === target || vn.includes(target) || target.includes(vn)));
          return { credit: c, isMatch, rem: getCreditRemaining(c) };
        })
        .sort((a, b) => (b.isMatch - a.isMatch) || (b.rem - a.rem));

      const matched = allOpen.filter(x => x.isMatch);
      const others = allOpen.filter(x => !x.isMatch);

      if (!allOpen.length) {
        box.classList.add('hidden');
        box.innerHTML = '';
        return;
      }

      const owed = Math.max(0, (Number(v.totalCost) || 0) - (Number(v.paidAmount) || 0));

      function mountPicker(list, showOtherToggle, isExpandedOther) {
        if (!list.length) {
          box.classList.remove('hidden');
          box.className = 'text-xs';
          box.innerHTML = `
            <div class="flex justify-end">
              <button id="btnToggleOtherVendorCredits" type="button" class="text-[11px] font-semibold text-slate-500 hover:text-emerald-700 underline underline-offset-2 cursor-pointer">
                Use credit from another vendor? (${others.length} open)
              </button>
            </div>
          `;
          document.getElementById('btnToggleOtherVendorCredits')?.addEventListener('click', () => {
            mountPicker(allOpen, false, true);
          });
          return;
        }

        const first = list[0];
        const defaultUse = owed > 0 ? Math.min(first.rem, owed) : first.rem;
        box.classList.remove('hidden');
        box.className = 'rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs';
        box.innerHTML = `
          <div class="w-full space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-1">
              <span class="font-bold text-emerald-900">${isExpandedOther ? 'All Open Credits' : `Credit Available (${list.length} matching)`}</span>
              <span id="payCreditRemHint" class="text-[10px] font-semibold text-emerald-700">Available: ${formatINR(first.rem)}</span>
            </div>
            <select id="payCreditSelect" class="w-full px-2.5 py-1.5 text-xs border border-emerald-300 rounded-lg bg-white text-slate-900 font-semibold">
              ${list.map(x => `<option value="${escapeAttr(x.credit.id)}">${x.isMatch ? '★ ' : ''}${escapeHtml(x.credit.vendorName)}${x.credit.bookingId ? ' • ' + escapeHtml(x.credit.bookingId) : ''} — ${formatINR(x.rem)} left</option>`).join('')}
            </select>
            <div class="flex items-center gap-2">
              <input id="payCreditAmtInput" type="number" min="1" step="any" max="${first.rem}" value="${defaultUse}" placeholder="Amount to use" class="flex-1 px-2.5 py-1.5 text-xs border border-emerald-300 rounded-lg bg-white text-slate-900 font-semibold" />
              <button id="btnApplyVendorCredit" type="button" class="shrink-0 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition cursor-pointer">
                Apply Credit
              </button>
            </div>
            ${showOtherToggle && others.length ? `
              <div class="flex justify-end pt-0.5">
                <button id="btnToggleOtherVendorCredits" type="button" class="text-[10px] font-semibold text-emerald-800/80 hover:text-emerald-950 underline underline-offset-2 cursor-pointer">
                  + Use credit from another vendor (${others.length} more)
                </button>
              </div>
            ` : (isExpandedOther && matched.length ? `
              <div class="flex justify-end pt-0.5">
                <button id="btnCollapseOtherVendorCredits" type="button" class="text-[10px] font-semibold text-slate-600 hover:text-slate-900 underline underline-offset-2 cursor-pointer">
                  Show matching vendor only
                </button>
              </div>
            ` : '')}
          </div>
        `;

        const sel = document.getElementById('payCreditSelect');
        const amtUseInp = document.getElementById('payCreditAmtInput');
        const remHint = document.getElementById('payCreditRemHint');

        sel?.addEventListener('change', () => {
          const picked = list.find(x => x.credit.id === sel.value);
          if (!picked) return;
          const suggested = owed > 0 ? Math.min(picked.rem, owed) : picked.rem;
          if (remHint) remHint.textContent = `Available: ${formatINR(picked.rem)}`;
          if (amtUseInp) {
            amtUseInp.max = String(picked.rem);
            amtUseInp.value = String(suggested);
          }
        });

        document.getElementById('btnToggleOtherVendorCredits')?.addEventListener('click', () => {
          mountPicker(allOpen, false, true);
        });

        document.getElementById('btnCollapseOtherVendorCredits')?.addEventListener('click', () => {
          mountPicker(matched, true, false);
        });

        document.getElementById('btnApplyVendorCredit')?.addEventListener('click', () => {
          const picked = list.find(x => x.credit.id === (sel?.value || first.credit.id));
          if (!picked) return;
          const chosenAmt = Math.round((Number(amtUseInp?.value) || 0) * 100) / 100;
          if (chosenAmt <= 0) {
            showToast('Enter a valid credit amount greater than ₹0.');
            return;
          }
          if (chosenAmt > picked.rem) {
            showToast(`Only ${formatINR(picked.rem)} is available in this credit note.`);
            return;
          }
          const modeSel = document.getElementById('payModeSelect');
          if (modeSel && !Array.from(modeSel.options).some(o => o.value === 'Credit Note / Wallet')) {
            const opt = document.createElement('option');
            opt.value = 'Credit Note / Wallet';
            opt.textContent = 'Credit Note / Wallet';
            modeSel.appendChild(opt);
          }
          if (modeSel) modeSel.value = 'Credit Note / Wallet';
          const amtInp = document.getElementById('payAmountInput');
          if (amtInp) amtInp.value = String(chosenAmt);
          const utrInp = document.getElementById('payUtrInput');
          if (utrInp) utrInp.value = 'CREDIT-' + picked.credit.id;
          modalContext.appliedCreditId = picked.credit.id;
          showToast(`Applied ${formatINR(chosenAmt)} from ${picked.credit.vendorName} credit — click Save Payment to post.`);
        });
      }

      if (matched.length > 0) {
        mountPicker(matched, others.length > 0, false);
      } else {
        mountPicker([], true, false);
      }
    }

    function renderDataSafetyAndControls() {
      // Populate live vendor & booking datalists filtered strictly by Type & Island
      if (typeof populateVendorCreditDatalist === 'function') populateVendorCreditDatalist();
      const bDl = document.getElementById('vcBookingDatalist');
      if (bDl) {
        bDl.innerHTML = (state.bookings || []).map(b => `<option value="${escapeAttr(b.id)}">${escapeHtml(b.clientName || '')}</option>`).join('');
      }

      const list = document.getElementById('vendorCreditsList');
      const badge = document.getElementById('vendorCreditsTotalBadge');
      const credits = Array.isArray(state.vendorCredits) ? state.vendorCredits : [];
      const avail = credits.reduce((s, c) => s + getCreditRemaining(c), 0);
      if (badge) badge.textContent = `Available: ${formatINR(avail)}`;
      if (list) {
        if (!credits.length) {
          list.innerHTML = '<div class="px-4 py-3 text-xs text-slate-500">No hotel credit notes or ferry wallets recorded yet. Cancelled trip credit notes and wallet refunds also appear here automatically.</div>';
        } else {
          list.innerHTML = credits.map(c => {
            const rem = getCreditRemaining(c);
            const orig = Number(c.amount) || 0;
            const amtLabel = (c.status !== 'used' && rem < orig) ? `${formatINR(rem)} left / ${formatINR(orig)}` : formatINR(orig);
            return `
            <div class="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs ${c.status === 'used' ? 'bg-slate-50 text-slate-400 line-through' : 'bg-white'}">
              <div>
                <span class="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${c.type === 'ferry' ? 'bg-cyan-50 text-cyan-700' : c.type === 'cab' ? 'bg-indigo-50 text-indigo-700' : 'bg-purple-50 text-purple-700'}">${escapeHtml(c.type || 'hotel')}</span>
                <span class="font-bold text-slate-800 ml-1">${escapeHtml(c.vendorName || '')}</span>
                ${c.bookingId ? `<span class="text-slate-500 ml-1">(${escapeHtml(c.bookingId)})</span>` : ''}
                ${c.sourceKey ? `<span class="ml-1 px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 text-[9px] font-semibold">Auto</span>` : ''}
                ${c.usedOnBookingId ? `<span class="ml-1 text-[10px] text-emerald-700 font-semibold">• Used on ${escapeHtml(c.usedOnBookingId)}</span>` : ''}
                ${c.note ? `<span class="text-slate-500 ml-1">— ${escapeHtml(c.note)}</span>` : ''}
              </div>
              <div class="flex items-center gap-2">
                <span class="font-bold text-slate-900 tabular-nums">${amtLabel}</span>
                <button type="button" data-vc-toggle="${escapeAttr(c.id)}" class="px-2 py-1 rounded border text-[10px] font-semibold ${c.status === 'used' ? 'border-slate-300 text-slate-600' : 'border-emerald-300 bg-emerald-50 text-emerald-700'}">${c.status === 'used' ? 'Reopen' : 'Mark Used'}</button>
                <button type="button" data-vc-delete="${escapeAttr(c.id)}" class="px-2 py-1 rounded border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-semibold">Delete</button>
              </div>
            </div>
          `; }).join('');
          list.querySelectorAll('[data-vc-toggle]').forEach(btn => {
            btn.addEventListener('click', () => {
              const it = (state.vendorCredits || []).find(x => x.id === btn.dataset.vcToggle);
              if (!it) return;
              if (it.status === 'used') {
                it.status = 'open';
                if (!it.remainingAmount || Number(it.remainingAmount) <= 0) it.remainingAmount = Number(it.amount) || 0;
              } else {
                it.status = 'used';
                it.remainingAmount = 0;
              }
              it.updatedAt = Date.now();
              recordAudit('Credit Note Updated', `${it.vendorName} (${formatINR(it.amount)}) marked ${it.status}`, it.bookingId || '');
              saveState();
              renderDataSafetyAndControls();
            });
          });
          let _vcPendingDel = null;
          list.querySelectorAll('[data-vc-delete]').forEach(btn => {
            btn.addEventListener('click', () => {
              const id = btn.dataset.vcDelete;
              if (_vcPendingDel !== id) {
                _vcPendingDel = id;
                btn.textContent = 'Confirm?';
                btn.className = 'px-2 py-1 rounded border border-rose-600 bg-rose-600 text-white text-[10px] font-bold';
                setTimeout(() => { if (_vcPendingDel === id) { _vcPendingDel = null; renderDataSafetyAndControls(); } }, 3500);
                return;
              }
              const target = (state.vendorCredits || []).find(x => x.id === id);
              state.vendorCredits = (state.vendorCredits || []).filter(x => x.id !== id);
              state.deletedCreditIds = Array.from(new Set([...(state.deletedCreditIds || []), id]));
              recordAudit('Credit Note Deleted', `${target?.vendorName || id} (${formatINR(target?.amount || 0)})`, target?.bookingId || '');
              _vcPendingDel = null;
              saveState();
              renderDataSafetyAndControls();
              showToast('Credit note deleted.');
            });
          });
        }
      }

      const chips = document.getElementById('lockedMonthsChips');
      const locked = Array.isArray(state.lockedMonths) ? state.lockedMonths : [];
      if (chips) {
        chips.innerHTML = locked.map(m => `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-[10px] font-bold text-amber-800">${escapeHtml(m)} 🔒</span>`).join('');
      }

      const aBody = document.getElementById('auditLogBody');
      const aCnt = document.getElementById('auditLogCount');
      const logs = Array.isArray(state.auditLog) ? state.auditLog : [];
      if (aCnt) aCnt.textContent = `${logs.length} entr${logs.length === 1 ? 'y' : 'ies'}`;
      if (aBody) {
        if (!logs.length) {
          aBody.innerHTML = '<tr><td colspan="4" class="px-3 py-3 text-slate-500">No audit entries recorded yet. Actions like payments, reversals, cancellations, and backups will appear here automatically.</td></tr>';
        } else {
          aBody.innerHTML = logs.slice(0, 60).map(l => `
            <tr>
              <td class="px-3 py-2 whitespace-nowrap text-slate-500">${escapeHtml((l.when || '').slice(0, 16).replace('T', ' '))}</td>
              <td class="px-3 py-2 font-semibold text-slate-800 whitespace-nowrap">${escapeHtml(l.who || '')}</td>
              <td class="px-3 py-2 whitespace-nowrap"><span class="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold text-[10px]">${escapeHtml(l.action || '')}</span></td>
              <td class="px-3 py-2 text-slate-700">${escapeHtml(l.detail || '')}</td>
            </tr>
          `).join('');
        }
      }
    }

    document.getElementById('btnExportBackupJson')?.addEventListener('click', exportFullBackupJson);
    document.getElementById('importBackupJsonInput')?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (f) importBackupJsonFile(f);
      e.target.value = '';
    });
    document.getElementById('bankReconCsvInput')?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => runBankCsvReconciliation(String(r.result || ''));
      r.readAsText(f);
      e.target.value = '';
    });
    document.getElementById('btnToggleLockMonth')?.addEventListener('click', () => {
      const inp = document.getElementById('lockMonthInput');
      const ym = inp?.value || '';
      if (!ym) { showToast('Pick a month first (YYYY-MM).'); return; }
      if (!state.lockedMonthsMeta || typeof state.lockedMonthsMeta !== 'object') state.lockedMonthsMeta = {};
      const currentlyLocked = isMonthLocked(ym + '-01');
      state.lockedMonthsMeta[ym] = { locked: !currentlyLocked, updatedAt: Date.now() };
      state.lockedMonths = Object.keys(state.lockedMonthsMeta).filter(k => state.lockedMonthsMeta[k].locked).sort();
      if (currentlyLocked) {
        recordAudit('Month Unlocked', `Unlocked accounting month ${ym}`, '');
        showToast(`Unlocked ${ym}`);
      } else {
        recordAudit('Month Locked', `Locked accounting month ${ym}`, '');
        showToast(`Locked ${ym} — entries & reversals in this month are now protected.`);
      }
      saveState();
      renderDataSafetyAndControls();
    });
    function normalizeCreditIsland(raw) {
      const s = String(raw || '').trim().toLowerCase();
      if (!s || s === 'all' || s === 'all islands') return 'all';
      if (s.includes('havelock') || s === 'hl' || s.includes('swaraj')) return 'Havelock';
      if (s.includes('neil') || s === 'nl' || s.includes('shaheed')) return 'Neil';
      if (s.includes('port blair') || s === 'pb' || s.includes('sri vijaya')) return 'Port Blair';
      return String(raw || '').trim();
    }

    function populateVendorCreditDatalist() {
      const typeSel = document.getElementById('vcType');
      const islWrap = document.getElementById('vcIslandWrap');
      const islSel = document.getElementById('vcIsland');
      const vDl = document.getElementById('vcVendorDatalist');
      const vInput = document.getElementById('vcVendorName');
      const vcType = typeSel?.value || 'hotel';
      const showIsland = vcType === 'hotel' || vcType === 'cab';
      if (islWrap) islWrap.classList.toggle('hidden', !showIsland);
      const selectedIsl = showIsland ? normalizeCreditIsland(islSel?.value || 'all') : 'all';

      if (vInput) {
        vInput.placeholder = vcType === 'hotel'
          ? (selectedIsl !== 'all' ? `Search ${selectedIsl} hotel...` : 'Select or type hotel...')
          : vcType === 'cab'
            ? (selectedIsl !== 'all' ? `Search ${selectedIsl} cab vendor...` : 'Select or type cab vendor...')
            : 'Select or type ferry...';
      }

      if (!vDl) return;
      const vSet = new Set();

      if (vcType === 'hotel') {
        if (typeof HOTEL_CATALOG === 'object' && HOTEL_CATALOG) {
          Object.entries(HOTEL_CATALOG).forEach(([catIsl, hObj]) => {
            const normCat = normalizeCreditIsland(catIsl);
            if (selectedIsl === 'all' || normCat === selectedIsl) {
              Object.keys(hObj || {}).forEach(h => { if (h) vSet.add(h); });
            }
          });
        }
        (state.bookings || []).forEach(b => (b.vendors || []).forEach(v => {
          if (!v || !v.name || v.type !== 'hotel') return;
          const vIsl = normalizeCreditIsland(v.location || '');
          if (selectedIsl === 'all' || vIsl === selectedIsl) vSet.add(v.name);
        }));
      } else if (vcType === 'cab') {
        if (typeof CAB_VENDOR_CATALOG === 'object' && CAB_VENDOR_CATALOG) {
          if (selectedIsl === 'all') {
            Object.values(CAB_VENDOR_CATALOG).forEach(arr => (arr || []).forEach(n => { if (n) vSet.add(n); }));
          } else {
            (CAB_VENDOR_CATALOG[selectedIsl] || []).forEach(n => { if (n) vSet.add(n); });
          }
        }
        (state.cabSheets || []).forEach(c => {
          if (!c || !c.vendorName) return;
          const cIsl = normalizeCreditIsland(c.island || '');
          if (selectedIsl === 'all' || cIsl === selectedIsl) vSet.add(c.vendorName);
        });
        (state.bookings || []).forEach(b => (b.vendors || []).forEach(v => {
          if (!v || !v.name || v.type !== 'cab') return;
          const vIsl = normalizeCreditIsland(v.location || '');
          if (selectedIsl === 'all' || vIsl === selectedIsl) {
            const cleanName = String(v.name).replace(/\s*\(Cab.*$/i, '').trim();
            if (cleanName) vSet.add(cleanName);
          }
        }));
      } else if (vcType === 'ferry') {
        const defaultFerries = (typeof FERRY_CATALOG === 'object' && FERRY_CATALOG)
          ? Object.keys(FERRY_CATALOG)
          : ['Green Ocean', 'Makruzz', 'Nautika'];
        defaultFerries.forEach(n => { if (n) vSet.add(n); });
        (state.bookings || []).forEach(b => (b.vendors || []).forEach(v => {
          if (v && v.name && v.type === 'ferry') vSet.add(v.name);
        }));
      }

      vDl.innerHTML = Array.from(vSet).sort().map(n => `<option value="${escapeAttr(n)}"></option>`).join('');
    }

    document.getElementById('vcType')?.addEventListener('change', () => {
      const vInput = document.getElementById('vcVendorName');
      if (vInput) vInput.value = '';
      populateVendorCreditDatalist();
    });
    document.getElementById('vcIsland')?.addEventListener('change', () => {
      populateVendorCreditDatalist();
    });

    document.getElementById('formAddVendorCredit')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const vendorName = document.getElementById('vcVendorName').value.trim();
      const amount = Number(document.getElementById('vcAmount').value) || 0;
      if (!vendorName || amount <= 0) return;
      if (!Array.isArray(state.vendorCredits)) state.vendorCredits = [];
      const item = {
        id: generateId('CRD'),
        type: document.getElementById('vcType').value,
        vendorName,
        amount,
        remainingAmount: amount,
        island: (document.getElementById('vcType').value === 'ferry') ? '' : (document.getElementById('vcIsland')?.value || 'all'),
        bookingId: document.getElementById('vcBookingId').value.trim(),
        note: document.getElementById('vcNote').value.trim(),
        status: 'open',
        updatedAt: Date.now()
      };
      state.vendorCredits.unshift(item);
      recordAudit('Credit Note Added', `${vendorName}: ${formatINR(amount)}`, item.bookingId);
      e.target.reset();
      saveState();
      renderDataSafetyAndControls();
      showToast(`Saved ${formatINR(amount)} credit for ${vendorName}`);
    });


    // === UNIFORM PACKAGE vs ADD-ON POOL UI WIRING ===
    function populatePoolDropdown(selectEl, booking) {
      if (!selectEl) return;
      const pools = booking ? computeBookingFinancials(booking).addonPools : [];
      selectEl.innerHTML = '<option value="__new__">+ Create New Add-On Pool</option>' +
        pools.map(p => `<option value="${escapeAttr(p.id)}">${escapeHtml(p.name)} (Left: ${formatINR(p.balance)}, ${p.taxType === 'gst' ? 'GST' : 'Non-GST'})</option>`).join('');
    }
    document.getElementById('btnPipeExpandAll')?.addEventListener('click', () => {
      (state.bookings || []).forEach(b => expandedPipelineIds.add(b.id));
      renderPipeline();
    });
    document.getElementById('btnPipeCollapseAll')?.addEventListener('click', () => {
      expandedPipelineIds.clear();
      renderPipeline();
    });
    document.getElementById('onTripBillingScope')?.addEventListener('change', (e) => {
      const val = e.target.value;
      const wrap = document.getElementById('onTripAddonPoolWrap');
      if (wrap) wrap.classList.toggle('hidden', val !== 'addon');
      const chargedInput = document.getElementById('onTripCharged');
      if (chargedInput) {
        if (val === 'included') {
          chargedInput.value = '0';
          chargedInput.readOnly = true;
          chargedInput.classList.add('bg-slate-100', 'text-slate-500');
        } else {
          chargedInput.readOnly = false;
          chargedInput.classList.remove('bg-slate-100', 'text-slate-500');
        }
      }
    });
    document.getElementById('onTripPoolSelect')?.addEventListener('change', (e) => {
      const inp = document.getElementById('onTripNewPoolName');
      if (inp) inp.classList.toggle('hidden', e.target.value !== '__new__');
    });
    document.getElementById('onTripCollectedNow')?.addEventListener('change', (e) => {
      const fields = document.getElementById('onTripCollectFields');
      if (fields) fields.classList.toggle('hidden', !e.target.checked);
    });
    document.getElementById('clientReceiptScope')?.addEventListener('change', (e) => {
      const isAddon = e.target.value === 'addon';
      const wrap = document.getElementById('clientReceiptAddonPoolWrap');
      if (wrap) wrap.classList.toggle('hidden', !isAddon);
      const bId = document.getElementById('clientReceiptBooking')?.value;
      const b = (state.bookings || []).find(x => x.id === bId);
      populatePoolDropdown(document.getElementById('clientReceiptPoolSelect'), b);
    });
    document.getElementById('clientReceiptPoolSelect')?.addEventListener('change', (e) => {
      const inp = document.getElementById('clientReceiptNewPoolName');
      if (inp) inp.classList.toggle('hidden', e.target.value !== '__new__');
    });
    document.getElementById('clientReceiptTaxType')?.addEventListener('change', () => {
      const tc = document.getElementById('clientReceiptTaxType').value;
      const mode = document.getElementById('clientReceiptMode').value;
      const net = Number(document.getElementById('clientReceiptAmt').value) || 0;
      const isGst = tc === 'gst' ? true : (tc === 'non_gst' ? false : mode === 'Current Account');
      const gst = isGst ? (net - Math.round(net / 1.05)) : 0;
      const el = document.getElementById('clientReceiptGst');
      if (el) el.value = formatINR(gst);
    });

    // Init
    if (!navigator.onLine) setSyncStatus('offline', 'Offline');
    updateTripDatesAndBounds();
    updateSaleGstDisplay();
    addSalesVendorRow('hotel');
    addSalesVendorRow('ferry');
    renderAll();

/* ============================================================================
   TRYTRABBY SALESOPS V2 UPGRADE MODULE
   Covers: 20-day cab expiry + default DDMM PIN, On-Island Today Live Ops Board,
   Flight/Ferry/Hotel structured fields + Delay flags, Ops Imprest Ledger,
   Completed/Archived Pipeline + Review/NPS, Dynamic Staff, Unlimited Audit Log,
   Normalized Table Migration, and Daily Off-Site Backup Controls.
   ============================================================================ */
(function initSalesOpsV2() {
  if (window.__SALESOPS_V2_LOADED__) return;
  window.__SALESOPS_V2_LOADED__ = true;

  // --- Helper: Ensure v2 state containers exist (100% backward-compatible) ---
  function ensureV2State() {
    if (!state) return;
    if (!Array.isArray(state.imprestEntries)) state.imprestEntries = [];
    if (!Array.isArray(state.staffProfiles) || state.staffProfiles.length === 0) {
      state.staffProfiles = [
        { id: 'staff-rishab', full_name: 'Rishab Kumar Nandi', email: 'info@trytrabby.com', role: 'super_admin', is_active: true },
        { id: 'staff-rajiv',  full_name: 'Rajiv',              email: 'rajiv053611@gmail.com',  role: 'ops',         is_active: true },
        { id: 'staff-anish',  full_name: 'Anish',              email: 'dharmaanish79@gmail.com',  role: 'sales',       is_active: true },
        { id: 'staff-pavan',  full_name: 'Pavan',              email: 'phanipavan7245@gmail.com',  role: 'sales',       is_active: true },
      ];
    }
    if (!state.v2Meta) state.v2Meta = { normalizedMigratedAt: null, lastCloudBackupAt: null };
  }

  // --- 1. Cab Link Security: Default PIN = Package Start Date (DDMM), Expiry = +20 days after last duty ---
  function computeDefaultCabPin(bookingOrStartDate) {
    let raw = '';
    if (typeof bookingOrStartDate === 'string') {
      raw = bookingOrStartDate;
    } else if (bookingOrStartDate && bookingOrStartDate.startDate) {
      raw = String(bookingOrStartDate.startDate);
    }
    const m = String(raw || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return `${m[3]}${m[2]}`; // DDMM
    const m2 = String(raw || '').match(/^(\d{2})[-\/](\d{2})[-\/](\d{4})/);
    if (m2) return `${m2[1]}${m2[2]}`;
    return '0000';
  }

  function computeCabExpiryIso(sheet) {
    const dates = ((sheet && sheet.duties) || [])
      .map(d => String(d && d.date || '').slice(0, 10))
      .filter(s => /^\d{4}-\d{2}-\d{2}$/.test(s))
      .sort();
    const baseStr = dates.length > 0 ? dates[dates.length - 1] : (sheet?.bookingStartDate || (typeof TODAY === 'string' ? TODAY : new Date().toISOString().slice(0, 10)));
    const dt = new Date(baseStr + 'T23:59:59+05:30');
    if (isNaN(dt.getTime())) return new Date(Date.now() + 20 * 86400 * 1000).toISOString();
    dt.setDate(dt.getDate() + 20);
    return dt.toISOString();
  }

  function ensureCabSheetSecurity(sheet) {
    if (!sheet) return sheet;
    const booking = (state?.bookings || []).find(b => b.id === sheet.bookingId);
    if (!sheet.pinCode && sheet.pinEnabled !== false) {
      sheet.pinCode = computeDefaultCabPin(booking || sheet.bookingStartDate || '');
      sheet.pinEnabled = true;
    }
    if (!sheet.expiresAt) {
      sheet.expiresAt = computeCabExpiryIso(sheet);
    }
    if (typeof sheet.isLocked !== 'boolean') {
      sheet.isLocked = false;
    }
    return sheet;
  }

  function isCabSheetExpired(sheet) {
    if (!sheet || !sheet.expiresAt) return false;
    return Date.now() > new Date(sheet.expiresAt).getTime();
  }

  function formatExpiryShort(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  // Expose helpers for testing & inline handlers
  window.computeDefaultCabPin = computeDefaultCabPin;
  window.computeCabExpiryIso = computeCabExpiryIso;
  window.ensureCabSheetSecurity = ensureCabSheetSecurity;
  window.isCabSheetExpired = isCabSheetExpired;

  // Wrap launchVendorOnlyPage to enforce Lock, 20-day Expiry, and 4-digit DDMM PIN on external vendor links
  if (typeof window.launchVendorOnlyPage === 'function' && !window.__ORIG_LAUNCH_VP__) {
    window.__ORIG_LAUNCH_VP__ = window.launchVendorOnlyPage;
    window.launchVendorOnlyPage = function (sheet, isPreview = false) {
      ensureV2State();
      ensureCabSheetSecurity(sheet);
      if (isPreview) {
        return window.__ORIG_LAUNCH_VP__(sheet, true);
      }
      // Remove any stale gate
      const oldGate = document.getElementById('vpSecurityGate');
      if (oldGate) oldGate.remove();

      const blockedMsg = sheet.isLocked
        ? 'This cab billing link has been locked by TryTrabby Ops. Please contact Ops to reopen it.'
        : isCabSheetExpired(sheet)
          ? `This cab billing link expired on ${formatExpiryShort(sheet.expiresAt)} (20 days after the last duty). Contact TryTrabby Ops to reopen it.`
          : '';

      if (blockedMsg) {
        document.getElementById('internalAppHeader')?.classList.add('hidden');
        document.getElementById('internalAppMain')?.classList.add('hidden');
        document.getElementById('internalMobileNav')?.classList.add('hidden');
        document.getElementById('vendorStandalonePage')?.classList.add('hidden');
        const gate = document.createElement('div');
        gate.id = 'vpSecurityGate';
        gate.className = 'min-h-screen bg-slate-100 flex items-center justify-center p-4';
        gate.innerHTML = `
          <div class="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 text-center space-y-3">
            <div class="w-12 h-12 mx-auto rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center text-xl font-bold">!</div>
            <h2 class="text-base font-bold text-slate-900">Link Unavailable</h2>
            <p class="text-xs text-slate-600">${blockedMsg}</p>
            <p class="text-[11px] font-mono text-slate-400">${sheet.id || ''}</p>
          </div>`;
        document.body.appendChild(gate);
        return;
      }

      if (sheet.pinEnabled !== false && sheet.pinCode) {
        const expected = String(sheet.pinCode).trim();
        document.getElementById('internalAppHeader')?.classList.add('hidden');
        document.getElementById('internalAppMain')?.classList.add('hidden');
        document.getElementById('internalMobileNav')?.classList.add('hidden');
        document.getElementById('vendorStandalonePage')?.classList.add('hidden');
        const gate = document.createElement('div');
        gate.id = 'vpSecurityGate';
        gate.className = 'min-h-screen bg-slate-100 flex items-center justify-center p-4';
        gate.innerHTML = `
          <form id="vpPinForm" class="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div class="text-center space-y-1">
              <div class="text-xs font-bold uppercase tracking-wider text-brand-700">TryTrabby Cab Duty Sheet</div>
              <h2 class="text-base font-bold text-slate-900">Enter 4-Digit PIN</h2>
              <p class="text-[11px] text-slate-500">Sheet <b>${sheet.id || ''}</b> • Valid until ${formatExpiryShort(sheet.expiresAt)}</p>
            </div>
            <input id="vpPinInput" type="password" inputmode="numeric" maxlength="6" placeholder="DDMM (e.g. 1812)" class="w-full px-3.5 py-2.5 text-center text-lg tracking-widest font-bold border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none" autofocus />
            <div id="vpPinErr" class="hidden text-xs font-semibold text-rose-600 text-center">Incorrect PIN. Please check with TryTrabby Ops.</div>
            <button type="submit" class="w-full py-2.5 rounded-xl bg-brand-700 hover:bg-brand-900 text-white text-sm font-semibold">Unlock Duty Sheet</button>
          </form>`;
        document.body.appendChild(gate);
        gate.querySelector('#vpPinForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          const val = (gate.querySelector('#vpPinInput').value || '').trim();
          let ok = val === expected;
          if (!ok && typeof sbClient !== 'undefined' && sbClient && sheet.id) {
            try {
              const { data: rpcRes } = await sbClient.rpc('get_cab_form_secure', { p_id: sheet.id, p_pin: val });
              if (rpcRes && rpcRes.ok) ok = true;
            } catch (_) {}
          }
          if (!ok) {
            gate.querySelector('#vpPinErr').classList.remove('hidden');
            return;
          }
          gate.remove();
          window.__ORIG_LAUNCH_VP__(sheet, false);
        });
        return;
      }

      return window.__ORIG_LAUNCH_VP__(sheet, false);
    };
  }

  // Augment Cab Tracker cards with PIN / Expiry / Lock / Reopen+20d controls
  function enhanceCabCards() {
    ensureV2State();
    (state.cabSheets || []).forEach(c => ensureCabSheetSecurity(c));
    document.querySelectorAll('#cabSheetsList > div').forEach((card, idx) => {
      if (card.querySelector('.v2-cab-sec-bar')) return;
      const text = card.textContent || '';
      const sheet = (state.cabSheets || []).find(s => s.id && text.includes(s.id));
      if (!sheet) return;
      const expired = isCabSheetExpired(sheet);
      const bar = document.createElement('div');
      bar.className = 'v2-cab-sec-bar mt-2 pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px]';
      bar.innerHTML = `
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="px-2 py-0.5 rounded-full font-semibold ${sheet.pinEnabled !== false ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' : 'bg-slate-100 text-slate-600'}">
            PIN: ${sheet.pinEnabled !== false ? sheet.pinCode : 'Off'}
          </span>
          <span class="px-2 py-0.5 rounded-full font-semibold ${expired ? 'bg-rose-100 text-rose-700' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}">
            ${expired ? 'Expired' : 'Expires'}: ${formatExpiryShort(sheet.expiresAt)}
          </span>
          ${sheet.isLocked ? '<span class="px-2 py-0.5 rounded-full font-bold bg-rose-600 text-white">Locked</span>' : ''}
        </div>
        <div class="flex items-center gap-1.5">
          <button type="button" data-v2-cab-toggle-lock="${sheet.id}" class="px-2 py-0.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 font-semibold text-slate-700">${sheet.isLocked ? 'Unlock Link' : 'Lock Link'}</button>
          <button type="button" data-v2-cab-extend="${sheet.id}" class="px-2 py-0.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 font-semibold text-emerald-800">+20d Expiry</button>
          <button type="button" data-v2-cab-pin="${sheet.id}" class="px-2 py-0.5 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 font-semibold text-indigo-700">Reset PIN (DDMM)</button>
        </div>`;
      card.appendChild(bar);
    });
  }

  document.addEventListener('click', (e) => {
    const lockBtn = e.target.closest('[data-v2-cab-toggle-lock]');
    if (lockBtn) {
      const sheet = (state.cabSheets || []).find(s => s.id === lockBtn.dataset.v2CabToggleLock);
      if (!sheet) return;
      sheet.isLocked = !sheet.isLocked;
      sheet.updatedAt = Date.now();
      if (sbClient && currentUser) {
        sbClient.from('trytrabby_cab_forms').upsert({ id: sheet.id, booking_id: sheet.bookingId, data: sheet, expires_at: sheet.expiresAt || null, pin_code: sheet.pinCode || null, is_locked: !!sheet.isLocked, updated_at: new Date().toISOString() }).then(({ error }) => {
          if (error) showToast('Failed to sync lock state: ' + error.message);
          else showToast(sheet.isLocked ? 'Cab link locked' : 'Cab link unlocked');
        });
      }
      if (typeof recordAudit === 'function') recordAudit(sheet.isLocked ? 'Cab Link Locked' : 'Cab Link Unlocked', `${sheet.id}`, sheet.bookingId);
      if (typeof saveState === 'function') saveState();
      if (typeof renderCabs === 'function') renderCabs();
      return;
    }
    const extBtn = e.target.closest('[data-v2-cab-extend]');
    if (extBtn) {
      const sheet = (state.cabSheets || []).find(s => s.id === extBtn.dataset.v2CabExtend);
      if (!sheet) return;
      const dt = new Date();
      dt.setDate(dt.getDate() + 20);
      sheet.expiresAt = dt.toISOString();
      sheet.isLocked = false;
      sheet.updatedAt = Date.now();
      if (sbClient && currentUser) {
        sbClient.from('trytrabby_cab_forms').upsert({ id: sheet.id, booking_id: sheet.bookingId, data: sheet, expires_at: sheet.expiresAt || null, pin_code: sheet.pinCode || null, is_locked: false, updated_at: new Date().toISOString() }).then(({ error }) => {
          if (error) showToast('Failed to extend link: ' + error.message);
          else showToast(`Link reopened until ${formatExpiryShort(sheet.expiresAt)}`);
        });
      }
      if (typeof recordAudit === 'function') recordAudit('Cab Link Extended', `${sheet.id} valid until ${formatExpiryShort(sheet.expiresAt)}`, sheet.bookingId);
      if (typeof saveState === 'function') saveState();
      if (typeof renderCabs === 'function') renderCabs();
      return;
    }
    const pinBtn = e.target.closest('[data-v2-cab-pin]');
    if (pinBtn) {
      const sheet = (state.cabSheets || []).find(s => s.id === pinBtn.dataset.v2CabPin);
      if (!sheet) return;
      const b = (state.bookings || []).find(x => x.id === sheet.bookingId);
      sheet.pinCode = computeDefaultCabPin(b || sheet.bookingStartDate || '');
      sheet.pinEnabled = true;
      if (typeof showToast === 'function') showToast(`PIN reset to ${sheet.pinCode} (package start DDMM)`);
      if (typeof saveState === 'function') saveState();
      if (typeof renderCabs === 'function') renderCabs();
    }
  });

  // --- 2. On-Island Today Live Ops Board ---
  function renderOnIslandBoard() {
    ensureV2State();
    const body = document.getElementById('onIslandBoardBody');
    const dateInp = document.getElementById('onIslandDate');
    if (!body || !dateInp) return;
    if (!dateInp.value) dateInp.value = (typeof TODAY === 'string' && TODAY) ? TODAY : new Date().toISOString().slice(0, 10);
    const d = dateInp.value;

    const active = (state.bookings || []).filter(b => b.status !== 'cancelled' && b.status !== 'completed');
    const arrivals = active.filter(b => String(b.startDate || '').slice(0, 10) === d);
    const departures = active.filter(b => String(b.endDate || '').slice(0, 10) === d);
    const ferries = [];
    const hotels = [];
    const extras = [];

    active.forEach(b => {
      (b.vendors || []).forEach(v => {
        if (!v || String(v.status || '').toLowerCase() === 'cancelled') return;
        const vt = String(v.type || '').toLowerCase();
        const vd = String(v.checkIn || v.checkInDate || v.serviceDate || v.date || '').slice(0, 10);
        const vOut = String(v.checkOut || v.checkOutDate || '').slice(0, 10);
        if (vt === 'ferry' && vd === d) ferries.push({ b, v });
        if (vt === 'hotel' && (vd === d || vOut === d)) hotels.push({ b, v, isOut: vOut === d && vd !== d });
        if (vt === 'extra' && vd === d) extras.push({ b, v });
      });
    });

    function col(title, badgeCls, itemsHtml, emptyMsg) {
      return `
        <div class="rounded-xl border border-slate-200 bg-slate-50/60 p-2.5 space-y-2">
          <div class="flex items-center justify-between gap-1">
            <span class="font-bold text-slate-800 text-[11px] uppercase tracking-wider">${title}</span>
            <span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold ${badgeCls}">${itemsHtml.length}</span>
          </div>
          ${itemsHtml.length ? `<div class="on-island-scroll space-y-1.5 max-h-56 overflow-y-auto pr-1">${itemsHtml.join('')}</div>` : `<p class="text-[11px] text-slate-400 italic">${emptyMsg}</p>`}
        </div>`;
    }

    body.innerHTML = [
      col('Arrivals', 'bg-sky-100 text-sky-800', arrivals.map(b => `
        <div class="p-2 rounded-lg bg-white border border-slate-200">
          <div class="font-bold text-slate-900 truncate">${b.clientName}</div>
          <div class="text-[10px] text-slate-500">${b.id} • ${b.flightInNo ? `✈ ${b.flightInNo} ${b.flightInTime || ''}` : 'Flight not set'}</div>
        </div>`), 'No arrivals today'),
      col('Departures', 'bg-amber-100 text-amber-800', departures.map(b => `
        <div class="p-2 rounded-lg bg-white border border-slate-200">
          <div class="font-bold text-slate-900 truncate">${b.clientName}</div>
          <div class="text-[10px] text-slate-500">${b.id} • ${b.flightOutNo ? `✈ ${b.flightOutNo} ${b.flightOutTime || ''}` : 'Flight not set'}</div>
        </div>`), 'No departures today'),
      col('Ferries', 'bg-cyan-100 text-cyan-800', ferries.map(({ b, v }) => `
        <div class="p-2 rounded-lg bg-white border ${v.isDelayed ? 'border-rose-400 ring-1 ring-rose-300' : 'border-slate-200'}">
          <div class="flex items-center justify-between gap-1">
            <span class="font-bold text-slate-900 truncate">${b.clientName}</span>
            ${v.isDelayed ? '<span class="px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-600 text-white animate-pulse">DELAYED</span>' : ''}
          </div>
          <div class="text-[10px] text-slate-600">${v.vessel || v.name}${v.slot ? ' • ' + v.slot : ''}${v.pnr ? ' • PNR ' + v.pnr : ''}</div>
        </div>`), 'No ferries today'),
      col('Hotels', 'bg-indigo-100 text-indigo-800', hotels.map(({ b, v, isOut }) => `
        <div class="p-2 rounded-lg bg-white border border-slate-200">
          <div class="font-bold text-slate-900 truncate">${b.clientName}</div>
          <div class="text-[10px] text-slate-600">${isOut ? 'Check-out' : 'Check-in'}: ${v.name}${v.mealPlan ? ' • ' + v.mealPlan : ''}${v.roomCategory ? ' • ' + v.roomCategory : ''}</div>
        </div>`), 'No hotel check-ins/outs'),
      col('Tours / Extras', 'bg-emerald-100 text-emerald-800', extras.map(({ b, v }) => `
        <div class="p-2 rounded-lg bg-white border border-slate-200">
          <div class="font-bold text-slate-900 truncate">${b.clientName}</div>
          <div class="text-[10px] text-slate-600">${v.name}</div>
        </div>`), 'No tours scheduled'),
    ].join('');
  }
  window.renderOnIslandBoard = renderOnIslandBoard;

  document.getElementById('onIslandDate')?.addEventListener('change', renderOnIslandBoard);
  document.getElementById('btnToggleOnIsland')?.addEventListener('click', (e) => {
    const body = document.getElementById('onIslandBoardBody');
    if (!body) return;
    const hidden = body.classList.toggle('hidden');
    e.currentTarget.textContent = hidden ? 'Show' : 'Hide';
  });

  // --- 3. Structured Ferry / Hotel Fields inside #modalEditVendor ---
  function injectEditVendorStructuredFields() {
    window.injectEditVendorStructuredFields = injectEditVendorStructuredFields;
    const form = document.querySelector('#modalEditVendor form') || document.getElementById('modalEditVendor');
    if (!form || document.getElementById('v2VendorStructuredWrap')) return;
    const wrap = document.createElement('div');
    wrap.id = 'v2VendorStructuredWrap';
    wrap.className = 'mt-3 pt-3 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs';
    wrap.innerHTML = `
      <div>
        <label class="block text-[10px] font-semibold text-slate-500 uppercase mb-0.5">Ferry Vessel</label>
        <select id="evVessel" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white">
          <option value="">—</option><option>Makruzz</option><option>Nautika</option><option>Green Ocean</option><option>ITT Majestic</option><option>Govt Ferry</option>
        </select>
      </div>
      <div>
        <label class="block text-[10px] font-semibold text-slate-500 uppercase mb-0.5">PNR / Ticket Ref</label>
        <input id="evPnr" type="text" placeholder="PNR" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg" />
      </div>
      <div>
        <label class="block text-[10px] font-semibold text-slate-500 uppercase mb-0.5">Slot (AM/PM)</label>
        <input id="evSlot" type="text" placeholder="e.g., 08:15 AM" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg" />
      </div>
      <div>
        <label class="block text-[10px] font-semibold text-slate-500 uppercase mb-0.5">Room Category</label>
        <input id="evRoomCategory" type="text" placeholder="e.g., Deluxe" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg" />
      </div>
      <div>
        <label class="block text-[10px] font-semibold text-slate-500 uppercase mb-0.5">Meal Plan</label>
        <select id="evMealPlan" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white">
          <option value="">—</option><option value="EP">EP (Room Only)</option><option value="CP">CP (Breakfast)</option><option value="MAP">MAP (Brkfst + Dinner)</option><option value="AP">AP (All Meals)</option>
        </select>
      </div>
      <div class="flex items-end pb-1">
        <label class="inline-flex items-center gap-1.5 text-[11px] font-bold text-rose-700 cursor-pointer">
          <input id="evIsDelayed" type="checkbox" class="rounded border-rose-400 text-rose-600" />
          <span>Delayed / Alert</span>
        </label>
      </div>`;
    const btnRow = form.querySelector('.flex.justify-end') || form.lastElementChild;
    if (btnRow && btnRow.parentNode) btnRow.parentNode.insertBefore(wrap, btnRow);
    else form.appendChild(wrap);
  }

  // --- 4. Ops Petty Cash / Imprest Ledger ---
  function computeImprestSummary(entries) {
    const map = {};
    (entries || []).forEach(en => {
      if (en.approvalStatus === 'rejected') return;
      const key = en.coordinator || 'Unassigned';
      if (!map[key]) map[key] = { coordinator: key, issued: 0, spent: 0, returned: 0, balance: 0 };
      const amt = Number(en.amount) || 0;
      if (en.entryType === 'issued') map[key].issued += amt;
      else if (en.entryType === 'spent') map[key].spent += amt;
      else if (en.entryType === 'returned') map[key].returned += amt;
      map[key].balance = map[key].issued - map[key].spent - map[key].returned;
    });
    return Object.values(map);
  }
  window.computeImprestSummary = computeImprestSummary;

  function renderImprestLedger() {
    ensureV2State();
    const cardsEl = document.getElementById('imprestSummaryCards');
    const bodyEl = document.getElementById('imprestLedgerBody');
    if (!cardsEl || !bodyEl) return;
    const summary = computeImprestSummary(state.imprestEntries);
    cardsEl.innerHTML = summary.length ? summary.map(s => `
      <div class="p-3 rounded-xl border border-slate-200 bg-slate-50">
        <div class="text-xs font-bold text-slate-900">${s.coordinator}</div>
        <div class="mt-1 flex justify-between text-[11px] text-slate-600"><span>Issued</span><b>₹${s.issued.toLocaleString('en-IN')}</b></div>
        <div class="flex justify-between text-[11px] text-slate-600"><span>Spent</span><b>₹${s.spent.toLocaleString('en-IN')}</b></div>
        <div class="flex justify-between text-[11px] text-slate-600"><span>Returned</span><b>₹${s.returned.toLocaleString('en-IN')}</b></div>
        <div class="mt-1 pt-1 border-t border-slate-200 flex justify-between text-xs font-bold ${s.balance >= 0 ? 'text-emerald-700' : 'text-rose-700'}"><span>Cash in Hand</span><span>₹${s.balance.toLocaleString('en-IN')}</span></div>
      </div>`).join('') : '<div class="col-span-full text-xs text-slate-400">No imprest entries recorded yet. Click <b>+ Record Imprest Entry</b> to track cash issued to Rajiv or drivers.</div>';

    const rows = [...(state.imprestEntries || [])].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    const canApprove = currentUser && (currentUser.role === 'super_admin' || currentUser.role === 'ops');
    bodyEl.innerHTML = rows.length ? rows.map(en => {
      const badge = en.approvalStatus === 'approved' ? 'bg-emerald-100 text-emerald-700' : en.approvalStatus === 'rejected' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800';
      return `<tr>
        <td class="px-3 py-2 whitespace-nowrap text-slate-600">${en.date || ''}</td>
        <td class="px-3 py-2 font-semibold text-slate-900">${en.coordinator || ''}</td>
        <td class="px-3 py-2 capitalize">${en.entryType || ''}</td>
        <td class="px-3 py-2 font-bold tabular-nums">₹${(Number(en.amount) || 0).toLocaleString('en-IN')}</td>
        <td class="px-3 py-2 text-slate-600">${en.notes || ''}</td>
        <td class="px-3 py-2"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${badge}">${en.approvalStatus || 'pending'}</span></td>
        <td class="px-3 py-2 text-right whitespace-nowrap">
          ${canApprove && en.approvalStatus === 'pending' ? `
            <button type="button" data-imprest-approve="${en.id}" class="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-semibold">Approve</button>
            <button type="button" data-imprest-reject="${en.id}" class="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-semibold ml-1">Reject</button>
          ` : '—'}
        </td>
      </tr>`;
    }).join('') : '<tr><td colspan="7" class="px-3 py-5 text-center text-slate-400">No petty cash / imprest entries yet.</td></tr>';
  }
  window.renderImprestLedger = renderImprestLedger;

  document.getElementById('btnAddImprestEntry')?.addEventListener('click', () => {
    ensureV2State();
    let modal = document.getElementById('modalImprestEntry');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'modalImprestEntry';
      modal.className = 'fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4';
      modal.innerHTML = `
        <form id="formImprestEntry" class="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-3 text-xs">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-slate-900">Record Imprest / Petty Cash Entry</h3>
            <button type="button" id="closeImprestModal" class="text-slate-400 hover:text-slate-700 font-bold text-lg leading-none">×</button>
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            <div><label class="block font-semibold text-slate-600 mb-0.5">Coordinator *</label><input id="impCoord" type="text" required value="Rajiv" class="w-full px-3 py-2 border border-slate-300 rounded-xl" /></div>
            <div><label class="block font-semibold text-slate-600 mb-0.5">Date *</label><input id="impDate" type="date" required class="w-full px-3 py-2 border border-slate-300 rounded-xl" /></div>
            <div><label class="block font-semibold text-slate-600 mb-0.5">Type *</label><select id="impType" class="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white"><option value="issued">Issued (Cash Given)</option><option value="spent">Spent (Expense)</option><option value="returned">Returned (Handed Back)</option></select></div>
            <div><label class="block font-semibold text-slate-600 mb-0.5">Amount (₹) *</label><input id="impAmt" type="number" min="1" step="any" required class="w-full px-3 py-2 border border-slate-300 rounded-xl" /></div>
          </div>
          <div><label class="block font-semibold text-slate-600 mb-0.5">Notes / Trip Ref</label><input id="impNotes" type="text" placeholder="e.g., Baratang cash float for TT-PRE-1712" class="w-full px-3 py-2 border border-slate-300 rounded-xl" /></div>
          <button type="submit" class="w-full py-2.5 rounded-xl bg-brand-700 hover:bg-brand-900 text-white font-semibold">Save Entry</button>
        </form>`;
      document.body.appendChild(modal);
      modal.querySelector('#closeImprestModal').addEventListener('click', () => modal.classList.add('hidden'));
      modal.querySelector('#formImprestEntry').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const entry = {
          id: 'IMP-' + Date.now(),
          coordinator: modal.querySelector('#impCoord').value.trim(),
          date: modal.querySelector('#impDate').value,
          entryType: modal.querySelector('#impType').value,
          amount: Number(modal.querySelector('#impAmt').value) || 0,
          notes: modal.querySelector('#impNotes').value.trim(),
          approvalStatus: (currentUser?.role === 'super_admin') ? 'approved' : 'pending',
          createdAt: new Date().toISOString(),
        };
        state.imprestEntries.unshift(entry);
        if (typeof sbClient !== 'undefined' && sbClient) {
          try { if (currentUser) sbClient.from('imprest_entries').upsert({ id: entry.id, coordinator: entry.coordinator, entry_type: entry.entryType, amount: entry.amount, entry_date: entry.date, approval_status: entry.approvalStatus, notes: entry.notes, data: entry }).then(() => {}, () => {}); } catch (_) {}
        }
        if (typeof recordAudit === 'function') recordAudit('Imprest Entry Added', `${entry.coordinator} ${entry.entryType} ₹${entry.amount} (${entry.notes})`, '');
        if (typeof saveState === 'function') saveState();
        renderImprestLedger();
        modal.classList.add('hidden');
      });
    }
    modal.querySelector('#impDate').value = (typeof TODAY === 'string' && TODAY) ? TODAY : new Date().toISOString().slice(0, 10);
    modal.classList.remove('hidden');
  });

  document.addEventListener('click', (e) => {
    const appBtn = e.target.closest('[data-imprest-approve]');
    const rejBtn = e.target.closest('[data-imprest-reject]');
    if (!appBtn && !rejBtn) return;
    const id = appBtn ? appBtn.dataset.imprestApprove : rejBtn.dataset.imprestReject;
    const en = (state.imprestEntries || []).find(x => x.id === id);
    if (!en) return;
    en.approvalStatus = appBtn ? 'approved' : 'rejected';
    en.approvedBy = currentUser?.name || 'Admin';
    if (typeof sbClient !== 'undefined' && sbClient) {
      try { if (currentUser) sbClient.from('imprest_entries').update({ approval_status: en.approvalStatus, approved_by: en.approvedBy, data: en }).eq('id', en.id).then(() => {}, () => {}); } catch (_) {}
    }
    if (typeof recordAudit === 'function') recordAudit(`Imprest ${en.approvalStatus}`, `${en.coordinator} ₹${en.amount}`, '');
    if (typeof saveState === 'function') saveState();
    renderImprestLedger();
  });

  // --- 5. Completed / Archived Pipeline + Guest Feedback / NPS ---
  function updatePipelineCountsV2() {
    const cEl = document.getElementById('pipeCompletedCount');
    if (cEl) cEl.textContent = String((state?.bookings || []).filter(b => b.status === 'completed').length);
  }

  function setPipeTabStyles(activeId) {
    ['btnPipeTabActive', 'btnPipeTabCompleted', 'btnPipeTabCancelled'].forEach(id => {
      const btn = document.getElementById(id);
      if (!btn) return;
      if (id === activeId) {
        btn.className = 'px-3.5 py-1.5 rounded-lg text-xs font-bold bg-white text-slate-900 shadow-xs transition';
      } else {
        btn.className = 'px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition';
      }
    });
  }

  function renderCompletedTab() {
    const list = document.getElementById('pipelineContainer');
    if (!list) return;
    setPipeTabStyles('btnPipeTabCompleted');
    document.getElementById('activeFiltersWrap')?.classList.add('hidden');
    document.getElementById('cancelledFiltersWrap')?.classList.add('hidden');
    document.getElementById('pipelineCancelSummaryBar')?.classList.add('hidden');

    const completed = (state?.bookings || []).filter(b => b.status === 'completed');
    list.innerHTML = completed.length ? completed.map(b => {
      const phone = String(b.clientPhone || '').replace(/\D/g, '');
      const reviewMsg = encodeURIComponent(`Hi ${b.clientName}! Thank you for travelling to the Andaman Islands with TryTrabby (${b.id}). We hope you had an unforgettable trip! Could you take 30 seconds to share a quick Google review for our team?`);
      return `
        <div class="bg-white rounded-2xl border border-emerald-200 shadow-sm p-4 space-y-2.5 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">Completed</span>
              <span class="ml-1.5 font-bold text-slate-900">${b.id} — ${b.clientName}</span>
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              ${phone ? `<a href="https://wa.me/${phone.length === 10 ? '91' + phone : phone}?text=${reviewMsg}" target="_blank" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold">WhatsApp Review</a>` : ''}
              <button type="button" data-v2-reopen-trip="${b.id}" class="px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 font-semibold text-slate-700">Reopen Trip</button>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
            <label class="font-semibold text-slate-600">NPS (1–5):</label>
            <select data-v2-nps="${b.id}" class="px-2 py-1 border border-slate-300 rounded-lg bg-white">
              <option value="">—</option>${[5,4,3,2,1].map(n => `<option value="${n}" ${String(b.feedbackNps||'')===String(n)?'selected':''}>${n} ★</option>`).join('')}
            </select>
            <label class="font-semibold text-slate-600 ml-2">Vendor Issue:</label>
            <select data-v2-issue="${b.id}" class="px-2 py-1 border border-slate-300 rounded-lg bg-white">
              ${['None','Hotel','Ferry','Cab','Activity','Other'].map(tag => `<option value="${tag}" ${(b.feedbackIssue||'None')===tag?'selected':''}>${tag}</option>`).join('')}
            </select>
          </div>
        </div>`;
    }).join('') : '<div class="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">No completed trips archived yet. Expand any active booking and click <b>Mark Completed</b>.</div>';
  }
  window.renderCompletedTab = renderCompletedTab;

  // handled natively in renderPipeline
  document.getElementById('btnPipeTabActive')?.addEventListener('click', () => {
    // handled natively in renderPipeline
    document.getElementById('activeFiltersWrap')?.classList.remove('hidden');
  });
  document.getElementById('btnPipeTabCancelled')?.addEventListener('click', () => {
    // handled natively in renderPipeline
  });

  // Inject "Mark Completed" button into every expanded Active Pipeline booking card
  function injectMarkCompleteButtons() {
    document.querySelectorAll('#pipelineContainer button[data-action="cancel-trip"], #pipelineContainer button[onclick*="cancelTrip"]').forEach(btn => {
      const bar = btn.parentElement;
      if (!bar || bar.querySelector('[data-v2-mark-complete]')) return;
      const bId = btn.dataset.id || btn.dataset.bookingId || (btn.getAttribute('onclick') || '').match(/'([^']+)'/)?.[1];
      if (!bId) return;
      const b = (state?.bookings || []).find(x => x.id === bId);
      if (!b || b.status === 'cancelled' || b.status === 'completed') return;
      const mk = document.createElement('button');
      mk.type = 'button';
      mk.dataset.v2MarkComplete = bId;
      mk.className = 'inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-[11px] font-semibold text-emerald-800 transition';
      mk.textContent = 'Mark Completed';
      bar.insertBefore(mk, btn);
    });
  }
  document.addEventListener('click', (e) => {
    const mk = e.target.closest('[data-v2-mark-complete]');
    if (!mk) return;
    const b = (state?.bookings || []).find(x => x.id === mk.dataset.v2MarkComplete);
    if (!b) return;
    b.status = 'completed';
    b.completedAt = new Date().toISOString();
    if (typeof recordAudit === 'function') recordAudit('Trip Completed', `${b.id} moved to Completed Pipeline`, b.id);
    if (typeof saveState === 'function') saveState();
    if (typeof renderPipeline === 'function') renderPipeline();
    updatePipelineCountsV2();
    if (typeof showToast === 'function') showToast(`${b.id} marked Completed!`);
  });
  // Re-check for Mark Completed button whenever user expands a card
  document.addEventListener('click', (e) => {
    if (e.target.closest('#pipelineContainer')) {
      // button rendered natively in renderPipeline
    }
  });

  document.addEventListener('change', (e) => {
    const nps = e.target.closest('[data-v2-nps]');
    if (nps) {
      const b = (state.bookings || []).find(x => x.id === nps.dataset.v2Nps);
      if (b) { b.feedbackNps = nps.value ? Number(nps.value) : null; if (typeof saveState === 'function') saveState(); }
    }
    const iss = e.target.closest('[data-v2-issue]');
    if (iss) {
      const b = (state.bookings || []).find(x => x.id === iss.dataset.v2Issue);
      if (b) { b.feedbackIssue = iss.value; if (typeof saveState === 'function') saveState(); }
    }
  });

  document.addEventListener('click', (e) => {
    const rep = e.target.closest('[data-v2-reopen-trip]');
    if (rep) {
      const b = (state.bookings || []).find(x => x.id === rep.dataset.v2ReopenTrip);
      if (!b) return;
      b.status = 'active';
      if (typeof recordAudit === 'function') recordAudit('Trip Reopened', `${b.id} moved back to Active Pipeline`, b.id);
      if (typeof saveState === 'function') saveState();
      if (typeof renderPipeline === 'function') renderPipeline();
      updatePipelineCountsV2();
    }
  });

  // --- 6. Dynamic Staff Management, Normalized Migration, Unlimited Audit Log & Daily Backups ---
  let _v2StaffSyncedOnce = false;
  async function syncStaffProfilesFromCloud(force = false) {
    if (_v2StaffSyncedOnce && !force) return;
    if (typeof sbClient === 'undefined' || !sbClient) return;
    if (!(await hasValidCloudSession())) return;
    try {
      const { data, error } = await sbClient.from('staff_profiles').select('*').order('full_name');
      if (error) {
        if (error.code === '42501' || /permission denied|row-level security/i.test(error.message || '')) {
          _v2StaffSyncedOnce = true;
          console.warn('SalesOps staff_profiles access denied (run GRANT SQL once):', error.message);
        }
        return;
      }
      if (Array.isArray(data) && data.length > 0) {
        state.staffProfiles = data;
        _v2StaffSyncedOnce = true;
        renderStaffProfiles();
      }
    } catch (_) {}
  }

  function genTempPassword() {
    const digits = String(Math.floor(1000 + Math.random() * 9000));
    const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz';
    let tail = '';
    for (let i = 0; i < 3; i++) tail += letters[Math.floor(Math.random() * letters.length)];
    return `Tt@${digits}${tail}`;
  }

  function getAppRedirectUrl() {
    try { return `${window.location.origin}${window.location.pathname}`; } catch (_) { return undefined; }
  }

  async function callStaffAdminEdge(payload) {
    if (typeof sbClient === 'undefined' || !sbClient || !sbClient.functions || typeof sbClient.functions.invoke !== 'function') {
      return { ok: false, notDeployed: true, error: 'Supabase cloud client is not active.' };
    }
    try {
      const { data, error } = await sbClient.functions.invoke('staff-admin', {
        method: 'POST',
        body: payload
      });
      if (error) {
        let msg = error.message || String(error);
        let status = 0;
        try {
          if (error.context) {
            status = error.context.status || 0;
            if (typeof error.context.json === 'function') {
              const ctxBody = await error.context.json();
              if (ctxBody && (ctxBody.error || ctxBody.message)) msg = ctxBody.error || ctxBody.message;
            }
          }
        } catch (_) {}
        const notDeployed = status === 404 || /function not found|failed to send a request|ERR_NAME_NOT_RESOLVED/i.test(msg);
        return { ok: false, notDeployed, error: msg };
      }
      if (data && data.ok) return data;
      return { ok: false, error: (data && data.error) || 'Unexpected response from staff-admin.' };
    } catch (err) {
      const msg = err?.message || String(err);
      const notDeployed = /not found|failed to fetch|network/i.test(msg);
      return { ok: false, notDeployed, error: msg };
    }
  }

  function openCredentialsReadyModal(title, email, password, fullName) {
    let m = document.getElementById('modalStaffCreds');
    if (!m) {
      m = document.createElement('div');
      m.id = 'modalStaffCreds';
      m.className = 'fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4';
      m.innerHTML = `
        <div class="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-3 text-xs">
          <div class="flex items-center justify-between">
            <h3 id="scTitle" class="text-sm font-bold text-slate-900">Login Ready</h3>
            <button type="button" id="scClose" class="text-slate-400 hover:text-slate-700 font-bold text-lg leading-none">×</button>
          </div>
          <p class="text-[11px] text-slate-600">Share these login details with the staff member. They can change the password anytime using <b>Forgot password?</b> on the sign-in screen.</p>
          <div class="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1.5 font-mono text-[12px]">
            <div><span class="text-slate-500 font-sans">Email:</span> <strong id="scEmail" class="text-slate-900"></strong></div>
            <div><span class="text-slate-500 font-sans">Temp Password:</span> <strong id="scPass" class="text-brand-800 select-all"></strong></div>
          </div>
          <div class="grid grid-cols-2 gap-2 pt-1">
            <button type="button" id="scCopy" class="py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 font-semibold text-slate-800">Copy Details</button>
            <a id="scWa" target="_blank" rel="noopener" class="py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-center">Send on WhatsApp</a>
          </div>
          <button type="button" id="scDone" class="w-full py-2 rounded-xl bg-brand-700 hover:bg-brand-900 text-white font-semibold">Done</button>
        </div>`;
      document.body.appendChild(m);
      m.querySelector('#scClose').addEventListener('click', () => m.classList.add('hidden'));
      m.querySelector('#scDone').addEventListener('click', () => m.classList.add('hidden'));
      m.querySelector('#scCopy').addEventListener('click', async () => {
        const txt = m.dataset.shareText || '';
        try {
          if (typeof copyTextSafely === 'function') copyTextSafely(txt);
          else if (navigator.clipboard) await navigator.clipboard.writeText(txt);
          if (typeof showToast === 'function') showToast('Login details copied!');
        } catch (_) {}
      });
    }
    const appUrl = getAppRedirectUrl() || '';
    const shareText = `TryTrabby SalesOps Login\nName: ${fullName || email}\nEmail: ${email}\nTemporary Password: ${password}${appUrl ? `\nLink: ${appUrl}` : ''}`;
    m.dataset.shareText = shareText;
    m.querySelector('#scTitle').textContent = title || 'Login Ready';
    m.querySelector('#scEmail').textContent = email;
    m.querySelector('#scPass').textContent = password;
    m.querySelector('#scWa').href = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    m.classList.remove('hidden');
  }

  function openResetPasswordModal(sp) {
    let m = document.getElementById('modalResetStaffPwd');
    if (!m) {
      m = document.createElement('div');
      m.id = 'modalResetStaffPwd';
      m.className = 'fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4';
      m.innerHTML = `
        <div class="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-3.5 text-xs">
          <div class="flex items-center justify-between">
            <h3 id="rpTitle" class="text-sm font-bold text-slate-900">Reset Password</h3>
            <button type="button" id="rpClose" class="text-slate-400 hover:text-slate-700 font-bold text-lg leading-none">×</button>
          </div>
          <div class="text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            Staff: <strong id="rpStaffName" class="text-slate-900"></strong> (<span id="rpStaffEmail" class="font-mono"></span>)
          </div>

          <div class="border border-purple-200 bg-purple-50/40 rounded-xl p-3 space-y-2">
            <div class="font-bold text-purple-950">Option 1: Set Temporary Password (WhatsApp-friendly)</div>
            <div class="flex items-center gap-2">
              <input id="rpTempPwd" type="text" placeholder="Min 6 characters" class="flex-1 px-2.5 py-2 border border-purple-300 rounded-lg bg-white font-mono text-xs" />
              <button type="button" id="rpGenBtn" class="px-2.5 py-2 rounded-lg border border-purple-300 bg-white hover:bg-purple-100 text-purple-900 font-semibold whitespace-nowrap">Generate</button>
            </div>
            <button type="button" id="rpApplyTempBtn" class="w-full py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-semibold">Set Temp Password &amp; Share</button>
          </div>

          <div class="border border-teal-200 bg-teal-50/40 rounded-xl p-3 space-y-2">
            <div class="font-bold text-teal-950">Option 2: Send Password Reset Email Link</div>
            <p class="text-[11px] text-slate-600">Sends a secure reset link straight to their inbox so they can pick their own password.</p>
            <button type="button" id="rpSendEmailBtn" class="w-full py-2 rounded-xl bg-brand-700 hover:bg-brand-900 text-white font-semibold">Send Reset Email Link</button>
          </div>

          <div id="rpStatus" class="hidden text-[11px] font-semibold rounded-xl px-3 py-2 border"></div>
        </div>`;
      document.body.appendChild(m);
      m.querySelector('#rpClose').addEventListener('click', () => m.classList.add('hidden'));
      m.querySelector('#rpGenBtn').addEventListener('click', () => {
        m.querySelector('#rpTempPwd').value = genTempPassword();
      });

      m.querySelector('#rpApplyTempBtn').addEventListener('click', async () => {
        const email = m.dataset.staffEmail || '';
        const name = m.dataset.staffName || '';
        const pwd = (m.querySelector('#rpTempPwd').value || '').trim();
        const st = m.querySelector('#rpStatus');
        const btn = m.querySelector('#rpApplyTempBtn');
        if (pwd.length < 6) {
          st.className = 'text-[11px] font-semibold rounded-xl px-3 py-2 border border-rose-200 bg-rose-50 text-rose-700';
          st.textContent = 'Temporary password must be at least 6 characters.';
          return;
        }
        btn.disabled = true;
        btn.textContent = 'Updating password...';
        const res = await callStaffAdminEdge({ action: 'reset_password', mode: 'temp', email, password: pwd });
        btn.disabled = false;
        btn.textContent = 'Set Temp Password & Share';
        if (res && res.ok) {
          if (typeof recordAudit === 'function') recordAudit('Staff Password Reset (Temp)', `${name} (${email})`, '');
          m.classList.add('hidden');
          openCredentialsReadyModal(`New Password Set — ${name}`, email, res.tempPassword || pwd, name);
        } else {
          st.className = 'text-[11px] font-semibold rounded-xl px-3 py-2 border border-rose-200 bg-rose-50 text-rose-700';
          st.textContent = res.notDeployed
            ? 'Temp password reset needs the "staff-admin" Edge Function deployed once in Supabase. You can still use Option 2 (Email Link) right now.'
            : (res.error || 'Could not reset password.');
        }
      });

      m.querySelector('#rpSendEmailBtn').addEventListener('click', async () => {
        const email = m.dataset.staffEmail || '';
        const name = m.dataset.staffName || '';
        const st = m.querySelector('#rpStatus');
        const btn = m.querySelector('#rpSendEmailBtn');
        btn.disabled = true;
        btn.textContent = 'Sending link...';
        const redirectTo = getAppRedirectUrl();
        let ok = false;
        let errMsg = '';
        const edgeRes = await callStaffAdminEdge({ action: 'reset_password', mode: 'email', email, redirectTo });
        if (edgeRes && edgeRes.ok) {
          ok = true;
        } else if (typeof sbClient !== 'undefined' && sbClient && sbClient.auth && typeof sbClient.auth.resetPasswordForEmail === 'function') {
          const { error } = await sbClient.auth.resetPasswordForEmail(email, redirectTo ? { redirectTo } : undefined);
          if (!error) ok = true;
          else errMsg = error.message;
        } else {
          errMsg = edgeRes.error || 'Could not send reset email.';
        }
        btn.disabled = false;
        btn.textContent = 'Send Reset Email Link';
        if (ok) {
          if (typeof recordAudit === 'function') recordAudit('Staff Password Reset (Email)', `${name} (${email})`, '');
          st.className = 'text-[11px] font-semibold rounded-xl px-3 py-2 border border-emerald-200 bg-emerald-50 text-emerald-800';
          st.textContent = `Reset link sent to ${email}. Ask them to check inbox/spam.`;
          if (typeof showToast === 'function') showToast(`Reset email sent to ${email}`);
        } else {
          st.className = 'text-[11px] font-semibold rounded-xl px-3 py-2 border border-rose-200 bg-rose-50 text-rose-700';
          st.textContent = errMsg || 'Could not send reset email.';
        }
      });
    }
    m.dataset.staffEmail = sp.email;
    m.dataset.staffName = sp.full_name;
    m.querySelector('#rpTitle').textContent = `Reset Password — ${sp.full_name}`;
    m.querySelector('#rpStaffName').textContent = sp.full_name;
    m.querySelector('#rpStaffEmail').textContent = sp.email;
    m.querySelector('#rpTempPwd').value = genTempPassword();
    const st = m.querySelector('#rpStatus');
    st.className = 'hidden';
    st.textContent = '';
    m.classList.remove('hidden');
  }

  function openSetNewPasswordModal() {
    let m = document.getElementById('modalSetNewPassword');
    if (!m) {
      m = document.createElement('div');
      m.id = 'modalSetNewPassword';
      m.className = 'fixed inset-0 z-[70] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4';
      m.innerHTML = `
        <form id="formSetNewPassword" class="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 space-y-3 text-xs">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-slate-900">Set Your New Password</h3>
            <button type="button" id="snpClose" class="text-slate-400 hover:text-slate-700 font-bold text-lg leading-none">×</button>
          </div>
          <p class="text-[11px] text-slate-600">Choose a new password (at least 6 characters) for your TryTrabby SalesOps account.</p>
          <div>
            <label class="block font-semibold text-slate-600 mb-0.5">New Password *</label>
            <input id="snpPwd1" type="password" minlength="6" required placeholder="Min 6 characters" class="w-full px-3 py-2 border border-slate-300 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-0.5">Confirm New Password *</label>
            <input id="snpPwd2" type="password" minlength="6" required placeholder="Re-enter new password" class="w-full px-3 py-2 border border-slate-300 rounded-xl" />
          </div>
          <div id="snpErr" class="hidden text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2"></div>
          <button id="snpSubmit" type="submit" class="w-full py-2.5 rounded-xl bg-brand-700 hover:bg-brand-900 text-white font-semibold">Save New Password</button>
        </form>`;
      document.body.appendChild(m);
      m.querySelector('#snpClose').addEventListener('click', () => m.classList.add('hidden'));
      m.querySelector('#formSetNewPassword').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const p1 = m.querySelector('#snpPwd1').value;
        const p2 = m.querySelector('#snpPwd2').value;
        const err = m.querySelector('#snpErr');
        const btn = m.querySelector('#snpSubmit');
        err.classList.add('hidden');
        if (p1.length < 6) {
          err.textContent = 'Password must be at least 6 characters.';
          err.classList.remove('hidden');
          return;
        }
        if (p1 !== p2) {
          err.textContent = 'Passwords do not match.';
          err.classList.remove('hidden');
          return;
        }
        btn.disabled = true;
        btn.textContent = 'Saving...';
        try {
          const { error } = await sbClient.auth.updateUser({ password: p1 });
          if (error) {
            err.textContent = error.message;
            err.classList.remove('hidden');
          } else {
            if (typeof showToast === 'function') showToast('Password updated! You can now sign in with your new password.');
            m.classList.add('hidden');
            try { history.replaceState(null, '', window.location.pathname); } catch (_) {}
          }
        } catch (e) {
          err.textContent = e?.message || 'Could not update password.';
          err.classList.remove('hidden');
        }
        btn.disabled = false;
        btn.textContent = 'Save New Password';
      });
    }
    m.querySelector('#snpPwd1').value = '';
    m.querySelector('#snpPwd2').value = '';
    m.querySelector('#snpErr').classList.add('hidden');
    m.classList.remove('hidden');
  }
  window.openSetNewPasswordModal = openSetNewPasswordModal;

  // Bind Forgot Password on Login Screen + PASSWORD_RECOVERY listener (safe once)
  (function initPasswordResetHooks() {
    const forgotBtn = document.getElementById('btnForgotPassword');
    if (forgotBtn && !forgotBtn.dataset.bound) {
      forgotBtn.dataset.bound = '1';
      forgotBtn.addEventListener('click', async () => {
        const emailEl = document.getElementById('loginEmail');
        const errEl = document.getElementById('loginErrMsg');
        const infoEl = document.getElementById('loginInfoMsg');
        if (errEl) errEl.classList.add('hidden');
        if (infoEl) infoEl.classList.add('hidden');
        const email = (emailEl?.value || '').trim().toLowerCase();
        if (!email) {
          if (errEl) {
            errEl.textContent = 'Enter your Staff Email above first, then click Forgot password?';
            errEl.classList.remove('hidden');
          }
          emailEl?.focus();
          return;
        }
        if (typeof sbClient === 'undefined' || !sbClient || !sbClient.auth) {
          if (errEl) {
            errEl.textContent = 'Cloud sign-in is not configured on this device.';
            errEl.classList.remove('hidden');
          }
          return;
        }
        forgotBtn.disabled = true;
        const origTxt = forgotBtn.textContent;
        forgotBtn.textContent = 'Sending reset link...';
        try {
          const redirectTo = getAppRedirectUrl();
          const { error } = await sbClient.auth.resetPasswordForEmail(email, redirectTo ? { redirectTo } : undefined);
          if (error) {
            if (errEl) { errEl.textContent = error.message; errEl.classList.remove('hidden'); }
          } else if (infoEl) {
            infoEl.textContent = `Password reset link sent to ${email}. Check your inbox or spam folder.`;
            infoEl.classList.remove('hidden');
          }
        } catch (e) {
          if (errEl) { errEl.textContent = e?.message || 'Could not send reset email.'; errEl.classList.remove('hidden'); }
        }
        forgotBtn.disabled = false;
        forgotBtn.textContent = origTxt;
      });
    }

    // Listen for Supabase PASSWORD_RECOVERY event when user clicks email reset link
    if (!window.__ttPwdRecoveryBound) {
      window.__ttPwdRecoveryBound = true;
      const tryBind = () => {
        if (typeof sbClient !== 'undefined' && sbClient && sbClient.auth && typeof sbClient.auth.onAuthStateChange === 'function') {
          sbClient.auth.onAuthStateChange((event) => {
            if (event === 'PASSWORD_RECOVERY') openSetNewPasswordModal();
          });
          return true;
        }
        return false;
      };
      if (!tryBind()) {
        setTimeout(tryBind, 800);
        setTimeout(tryBind, 2500);
      }
      if (/type=recovery/i.test(window.location.hash || '')) {
        setTimeout(openSetNewPasswordModal, 600);
      }
    }
  })();

  function openStaffModal(existing = null) {
    ensureV2State();
    let modal = document.getElementById('modalStaffMember');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'modalStaffMember';
      modal.className = 'fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4';
      modal.innerHTML = `
        <form id="formStaffMember" class="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-3 text-xs">
          <div class="flex items-center justify-between">
            <h3 id="staffModalTitle" class="text-sm font-bold text-slate-900">Add Staff Member</h3>
            <button type="button" id="closeStaffModal" class="text-slate-400 hover:text-slate-700 font-bold text-lg leading-none">×</button>
          </div>
          <input id="staffEditId" type="hidden" />
          <div>
            <label class="block font-semibold text-slate-600 mb-0.5">Full Name *</label>
            <input id="staffFullName" type="text" required placeholder="e.g., Arjun Nair" class="w-full px-3 py-2 border border-slate-300 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-0.5">Login Email *</label>
            <input id="staffEmail" type="email" required placeholder="name@gmail.com" class="w-full px-3 py-2 border border-slate-300 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-0.5">Role *</label>
            <select id="staffRole" class="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white">
              <option value="sales">Sales</option>
              <option value="ops">Operations (Ops)</option>
              <option value="accounts">Accounts</option>
              <option value="super_admin">Super Admin</option>
            </select>
          </div>
          <div id="staffLoginSetupWrap" class="border border-purple-200 bg-purple-50/40 rounded-xl p-3 space-y-2">
            <label class="block font-bold text-purple-950">Login Creation Method</label>
            <select id="staffAuthMode" class="w-full px-2.5 py-1.5 border border-purple-300 rounded-lg bg-white text-xs font-medium">
              <option value="password">Set Temporary Password (share on WhatsApp)</option>
              <option value="invite">Send Email Invite Link</option>
            </select>
            <div id="staffInitPwdWrap" class="flex items-center gap-2">
              <input id="staffInitPwd" type="text" placeholder="Min 6 characters" class="flex-1 px-2.5 py-1.5 border border-purple-300 rounded-lg bg-white font-mono text-xs" />
              <button type="button" id="staffGenPwdBtn" class="px-2.5 py-1.5 rounded-lg border border-purple-300 bg-white hover:bg-purple-100 text-purple-900 font-semibold whitespace-nowrap">Generate</button>
            </div>
            <p class="text-[11px] text-slate-600">Creates the login account automatically via <b>staff-admin</b>—no need to open Supabase Dashboard.</p>
          </div>
          <button id="staffSaveBtn" type="submit" class="w-full py-2.5 rounded-xl bg-brand-700 hover:bg-brand-900 text-white font-semibold">Save Staff Member</button>
        </form>`;
      document.body.appendChild(modal);
      modal.querySelector('#closeStaffModal').addEventListener('click', () => modal.classList.add('hidden'));
      modal.querySelector('#staffGenPwdBtn').addEventListener('click', () => {
        modal.querySelector('#staffInitPwd').value = genTempPassword();
      });
      modal.querySelector('#staffAuthMode').addEventListener('change', (ev) => {
        modal.querySelector('#staffInitPwdWrap').classList.toggle('hidden', ev.target.value !== 'password');
      });
      modal.querySelector('#formStaffMember').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        if (currentUser?.role !== 'super_admin') {
          if (typeof showToast === 'function') showToast('Only Super Admin can manage staff.');
          return;
        }
        const idVal = modal.querySelector('#staffEditId').value.trim();
        const full_name = modal.querySelector('#staffFullName').value.trim();
        const email = modal.querySelector('#staffEmail').value.trim().toLowerCase();
        const role = modal.querySelector('#staffRole').value;
        const authMode = modal.querySelector('#staffAuthMode').value;
        const initPwd = (modal.querySelector('#staffInitPwd').value || '').trim();
        const saveBtn = modal.querySelector('#staffSaveBtn');
        if (!full_name || !email) return;

        if (!idVal && (state.staffProfiles || []).some(x => String(x.email || '').trim().toLowerCase() === email)) {
          if (typeof showToast === 'function') showToast('A staff member with this email already exists. Use Edit Role or Reset Password instead.');
          return;
        }

        if (!idVal && authMode === 'password' && initPwd.length < 6) {
          if (typeof showToast === 'function') showToast('Temporary password must be at least 6 characters.');
          return;
        }

        let rec;
        if (idVal) {
          rec = (state.staffProfiles || []).find(x => x.id === idVal);
          if (rec) { rec.full_name = full_name; rec.email = email; rec.role = role; }
        } else {
          const slug = full_name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 16) || Date.now();
          rec = { id: `staff-${slug}-${String(Date.now()).slice(-4)}`, full_name, email, role, is_active: true };
        }

        saveBtn.disabled = true;
        saveBtn.textContent = idVal ? 'Saving...' : 'Creating account...';

        // New staff: create Auth login + profile in one shot via Edge Function
        if (!idVal) {
          const edgeRes = await callStaffAdminEdge({
            action: 'create_staff',
            id: rec.id,
            full_name: rec.full_name,
            email: rec.email,
            role: rec.role,
            mode: authMode,
            password: authMode === 'password' ? initPwd : '',
            redirectTo: getAppRedirectUrl()
          });

          if (edgeRes && edgeRes.ok) {
            state.staffProfiles.push(edgeRes.staff || rec);
            if (typeof recordAudit === 'function') recordAudit('Staff Added', `${rec.full_name} (${rec.role}) • ${rec.email} [${authMode}]`, '');
            if (typeof saveState === 'function') saveState();
            modal.classList.add('hidden');
            renderStaffProfiles();
            saveBtn.disabled = false;
            saveBtn.textContent = 'Save Staff Member';
            if (authMode === 'password' && edgeRes.tempPassword) {
              openCredentialsReadyModal(`Staff Added — ${rec.full_name}`, rec.email, edgeRes.tempPassword, rec.full_name);
            } else if (typeof showToast === 'function') {
              showToast(`${rec.full_name} added & invite email sent to ${rec.email}!`);
            }
            return;
          }

          if (!edgeRes.notDeployed) {
            if (typeof showToast === 'function') showToast('Could not create login: ' + (edgeRes.error || 'Unknown error'));
            saveBtn.disabled = false;
            saveBtn.textContent = 'Save Staff Member';
            return;
          }
          // Edge Function not deployed yet: gracefully save profile and notify admin
          state.staffProfiles.push(rec);
          if (typeof showToast === 'function') showToast('Profile saved. Deploy "staff-admin" Edge Function once in Supabase for 1-click login creation.');
        }

        if (typeof sbClient !== 'undefined' && sbClient) {
          try {
            const { error } = await sbClient.from('staff_profiles').upsert({
              id: rec.id, full_name: rec.full_name, email: rec.email, role: rec.role, is_active: !!rec.is_active
            });
            if (error && typeof showToast === 'function') showToast('Cloud sync note: ' + error.message);
          } catch (_) {}
        }
        if (typeof recordAudit === 'function') recordAudit(idVal ? 'Staff Updated' : 'Staff Added', `${rec.full_name} (${rec.role}) • ${rec.email}`, '');
        if (typeof saveState === 'function') saveState();
        if (idVal && typeof showToast === 'function') showToast(`${rec.full_name} saved (${rec.role}).`);
        saveBtn.disabled = false;
        saveBtn.textContent = 'Save Staff Member';
        modal.classList.add('hidden');
        renderStaffProfiles();
      });
    }
    const isEdit = Boolean(existing);
    modal.querySelector('#staffModalTitle').textContent = isEdit ? `Edit Staff — ${existing.full_name}` : 'Add Staff Member';
    modal.querySelector('#staffEditId').value = isEdit ? existing.id : '';
    modal.querySelector('#staffFullName').value = isEdit ? existing.full_name : '';
    modal.querySelector('#staffEmail').value = isEdit ? existing.email : '';
    modal.querySelector('#staffRole').value = isEdit ? existing.role : 'sales';
    modal.querySelector('#staffLoginSetupWrap').classList.toggle('hidden', isEdit);
    if (!isEdit) {
      modal.querySelector('#staffAuthMode').value = 'password';
      modal.querySelector('#staffInitPwdWrap').classList.remove('hidden');
      modal.querySelector('#staffInitPwd').value = genTempPassword();
    }
    modal.classList.remove('hidden');
  }

  function renderStaffProfiles() {
    ensureV2State();
    syncStaffProfilesFromCloud(false);
    const list = document.getElementById('staffProfilesList');
    if (!list) return;
    const isAdmin = currentUser?.role === 'super_admin';
    const esc = (s) => (typeof escapeHtml === 'function' ? escapeHtml(s) : String(s ?? ''));
    const escA = (s) => (typeof escapeAttr === 'function' ? escapeAttr(s) : String(s ?? ''));
    list.innerHTML = (state.staffProfiles || []).map(sp => `
      <div class="py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="font-bold text-slate-900">${esc(sp.full_name)}</span>
            <span class="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-semibold text-slate-600 uppercase">${esc(sp.role)}</span>
            <span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold ${sp.is_active ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}">${sp.is_active ? 'Active' : 'Disabled'}</span>
          </div>
          <div class="text-[11px] text-slate-500 truncate">${esc(sp.email)}</div>
        </div>
        ${isAdmin ? `
          <div class="flex flex-wrap items-center gap-1.5 shrink-0">
            <button type="button" data-v2-staff-reset="${escA(sp.id)}" class="px-2.5 py-1 rounded-lg border border-purple-300 bg-purple-50 hover:bg-purple-100 text-[11px] font-semibold text-purple-800">Reset Password</button>
            <button type="button" data-v2-staff-edit="${escA(sp.id)}" class="px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700">Edit Role</button>
            ${sp.role !== 'super_admin' ? `<button type="button" data-v2-staff-toggle="${escA(sp.id)}" class="px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${sp.is_active ? 'border-rose-300 text-rose-700 bg-rose-50 hover:bg-rose-100' : 'border-emerald-300 text-emerald-700 bg-emerald-50 hover:bg-emerald-100'}">${sp.is_active ? 'Deactivate' : 'Activate'}</button>` : ''}
          </div>` : ''}
      </div>`).join('');

    // Keep local login dropdown synced with active staff profiles
    const sel = document.getElementById('localLoginUser');
    if (sel) {
      const currentVal = sel.value;
      sel.innerHTML = (state.staffProfiles || []).filter(s => s.is_active).map(s => `<option value="${escA(s.full_name)}">${esc(s.full_name)} (${esc(s.role)})</option>`).join('');
      if (currentVal) sel.value = currentVal;
    }
  }
  window.renderStaffProfiles = renderStaffProfiles;

  document.addEventListener('click', async (e) => {
    const addBtn = e.target.closest('#btnAddStaffMember');
    if (addBtn) {
      if (currentUser?.role !== 'super_admin') {
        if (typeof showToast === 'function') showToast('Only Super Admin can add staff.');
        return;
      }
      openStaffModal(null);
      return;
    }
    const resetBtn = e.target.closest('[data-v2-staff-reset]');
    if (resetBtn) {
      if (currentUser?.role !== 'super_admin') return;
      const sp = (state.staffProfiles || []).find(x => x.id === resetBtn.dataset.v2StaffReset);
      if (sp) openResetPasswordModal(sp);
      return;
    }
    const editBtn = e.target.closest('[data-v2-staff-edit]');
    if (editBtn) {
      if (currentUser?.role !== 'super_admin') return;
      const sp = (state.staffProfiles || []).find(x => x.id === editBtn.dataset.v2StaffEdit);
      if (sp) openStaffModal(sp);
      return;
    }
    const t = e.target.closest('[data-v2-staff-toggle]');
    if (!t || currentUser?.role !== 'super_admin') return;
    const sp = (state.staffProfiles || []).find(x => x.id === t.dataset.v2StaffToggle);
    if (!sp) return;
    const nextActive = !sp.is_active;
    sp.is_active = nextActive;

    const edgeRes = await callStaffAdminEdge({
      action: 'toggle_active',
      id: sp.id,
      email: sp.email,
      is_active: nextActive
    });
    if ((!edgeRes || !edgeRes.ok) && typeof sbClient !== 'undefined' && sbClient) {
      try { await sbClient.from('staff_profiles').update({ is_active: sp.is_active }).eq('id', sp.id); } catch (_) {}
    }
    if (typeof recordAudit === 'function') recordAudit('Staff Access Toggled', `${sp.full_name} -> ${sp.is_active ? 'Active' : 'Disabled'}`, '');
    if (typeof saveState === 'function') saveState();
    renderStaffProfiles();
    if (typeof showToast === 'function') {
      showToast(`${sp.full_name} ${nextActive ? 'activated' : 'deactivated'}${edgeRes?.authSynced ? ' (login synced)' : ''}.`);
    }
  });

  document.getElementById('btnRunCloudBackup')?.addEventListener('click', async () => {
    const st = document.getElementById('v2BackupStatus');
    if (st) st.classList.remove('hidden');
    if (st) st.textContent = 'Running off-site snapshot via salesops-backup...';
    try {
      let data = null;
      let errMsg = '';
      if (typeof sbClient !== 'undefined' && sbClient && sbClient.functions && typeof sbClient.functions.invoke === 'function') {
        const { data: fnData, error: fnErr } = await sbClient.functions.invoke('salesops-backup', { method: 'POST' });
        if (fnErr) {
          errMsg = fnErr.message || String(fnErr);
          try {
            if (fnErr.context && typeof fnErr.context.json === 'function') {
              const ctxBody = await fnErr.context.json();
              if (ctxBody && (ctxBody.error || ctxBody.message)) {
                errMsg = `${ctxBody.stage ? '[' + ctxBody.stage + '] ' : ''}${ctxBody.error || ctxBody.message}`;
              }
            }
          } catch (_) {}
        }
        else data = fnData;
      } else {
        const baseUrl = (typeof SUPABASE_URL !== 'undefined' && SUPABASE_URL) ? SUPABASE_URL : (localStorage.getItem('trytrabby_sb_url') || 'https://dfnjqifpvendfcwwtynz.supabase.co');
        const anonKey = (typeof SUPABASE_ANON_KEY !== 'undefined' && SUPABASE_ANON_KEY) ? SUPABASE_ANON_KEY : (localStorage.getItem('trytrabby_sb_key') || '');
        const headers = { 'Content-Type': 'application/json' };
        if (anonKey) {
          headers['apikey'] = anonKey;
          headers['Authorization'] = `Bearer ${anonKey}`;
        }
        const resp = await fetch(`${baseUrl}/functions/v1/salesops-backup`, { method: 'POST', headers });
        const rawText = await resp.text();
        try { data = JSON.parse(rawText); } catch (_) { data = { raw: rawText }; }
        if (!resp.ok && !errMsg) {
          errMsg = data?.error || data?.message || data?.msg || `HTTP ${resp.status}: ${resp.statusText}`;
        }
      }
      if (data && data.ok) {
        state.v2Meta.lastCloudBackupAt = new Date().toISOString();
        if (typeof saveState === 'function') saveState();
        if (st) st.innerHTML = `Backup saved: <b>${data.filename}</b> (pruned ${data.pruned || 0} old snapshots).`;
      } else {
        const detail = errMsg || data?.error || data?.message || data?.msg || 'Unknown response from salesops-backup';
        if (st) st.textContent = `Backup error: ${detail} (Tip: In Supabase → Edge Functions → salesops-backup → Settings, turn OFF "Verify JWT with legacy secret" if using anon key.)`;
      }
    } catch (err) {
      if (st) st.textContent = 'Backup call failed: ' + (err?.message || err);
    }
  });

  document.getElementById('btnExportAuditCsv')?.addEventListener('click', async () => {
    let logs = [];
    if (typeof sbClient !== 'undefined' && sbClient) {
      try {
        const { data, error } = await sbClient.from('audit_logs').select('created_at, actor_name, actor_role, action, booking_id, detail').order('created_at', { ascending: false }).limit(5000);
        if (!error && Array.isArray(data) && data.length > 0) {
          logs = data.map(r => ({ when: r.created_at, by: `${r.actor_name}${r.actor_role ? ' (' + r.actor_role + ')' : ''}`, action: r.action, bookingId: r.booking_id || '', detail: r.detail || '' }));
        }
      } catch (_) {}
    }
    if (!logs.length) logs = state?.auditLog || [];
    const header = ['Timestamp', 'Actor', 'Action', 'Booking ID', 'Detail'];
    const csv = [header.join(',')].concat(logs.map(l => [
      JSON.stringify(l.when || ''), JSON.stringify(l.by || l.actor || ''),
      JSON.stringify(l.action || ''), JSON.stringify(l.bookingId || ''), JSON.stringify(l.detail || '')
    ].join(','))).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `trytrabby-audit-log-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    if (typeof showToast === 'function') showToast(`Exported ${logs.length} audit log rows!`);
  });

  // Mirror every recordAudit() into unlimited append-only Supabase audit_logs table
  if (typeof window.recordAudit === 'function' && !window.__ORIG_RECORD_AUDIT__) {
    window.__ORIG_RECORD_AUDIT__ = window.recordAudit;
    window.recordAudit = function (action, detail, bookingId) {
      const res = window.__ORIG_RECORD_AUDIT__(action, detail, bookingId);
      try {
        if (typeof sbClient !== 'undefined' && sbClient && currentUser) {
          if (currentUser) sbClient.from('audit_logs').insert({
            actor_name: currentUser.name || 'Staff',
            actor_role: currentUser.role || '',
            action: String(action || ''),
            booking_id: bookingId || null,
            detail: String(detail || ''),
          }).then(() => {});
        }
      } catch (_) {}
      return res;
    };
  }

  // Hook into renderAll so v2 UI refreshes automatically
  if (typeof window.renderAll === 'function' && !window.__ORIG_RENDER_ALL_V2__) {
    window.__ORIG_RENDER_ALL_V2__ = window.renderAll;
    window.renderAll = function () {
      ensureV2State();
      const res = window.__ORIG_RENDER_ALL_V2__();
      try { renderOnIslandBoard(); } catch (_) {}
      try { renderImprestLedger(); } catch (_) {}
      try { renderStaffProfiles(); } catch (_) {}
      try { enhanceCabCards(); } catch (_) {}
      try { updatePipelineCountsV2(); } catch (_) {}
      try { injectEditVendorStructuredFields(); } catch (_) {}
      return res;
    };
  }

  // Initial run
  ensureV2State();
  setTimeout(() => {
    try { renderOnIslandBoard(); } catch (_) {}
    try { renderImprestLedger(); } catch (_) {}
    try { renderStaffProfiles(); } catch (_) {}
    try { enhanceCabCards(); } catch (_) {}
    try { updatePipelineCountsV2(); } catch (_) {}
    try { injectEditVendorStructuredFields(); } catch (_) {}
  }, 150);
})();


  // --- Mobile More Bottom Sheet (5-tab native navigation) ---
  (function wireMobileMoreSheet() {
    const btnMore = document.getElementById('btnMobileMore');
    const sheet = document.getElementById('modalMobileMore');
    const btnClose = document.getElementById('closeMobileMore');
    if (btnMore && sheet) {
      btnMore.addEventListener('click', () => sheet.classList.remove('hidden'));
      btnClose?.addEventListener('click', () => sheet.classList.add('hidden'));
      sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.classList.add('hidden'); });
      sheet.querySelectorAll('[data-more-tab]').forEach(b => {
        b.addEventListener('click', () => {
          sheet.classList.add('hidden');
          if (typeof switchTab === 'function') switchTab(b.dataset.moreTab);
          btnMore.classList.add('text-brand-600', 'font-semibold');
          btnMore.classList.remove('text-slate-500', 'font-medium');
        });
      });
    }
    document.querySelectorAll('#internalMobileNav button[data-tab]').forEach(b => {
      b.addEventListener('click', () => {
        if (btnMore) {
          btnMore.classList.remove('text-brand-600', 'font-semibold');
          btnMore.classList.add('text-slate-500', 'font-medium');
        }
      });
    });
  })();

/* ═══════════════════════════════════════════════════════════════════════════
 * Happy New Year 2027 — Side Margin Celebration Animation
 * Auto-expires silently at 2027-01-02 20:00:00 IST (+05:30).
 * Purely click-through (pointer-events: none), zero interference with UI.
 * ═══════════════════════════════════════════════════════════════════════════ */
(function initNewYear2027Sides() {
  const EXPIRES_AT = new Date('2027-01-02T20:00:00+05:30').getTime();
  if (Date.now() >= EXPIRES_AT) return;

  const STYLE_ID = 'tt-ny2027-style';
  const WRAP_ID = 'tt-ny2027-wrap';

  function cleanup() {
    document.getElementById(WRAP_ID)?.remove();
    document.getElementById(STYLE_ID)?.remove();
  }

  function inject() {
    if (document.getElementById(WRAP_ID)) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #${WRAP_ID} {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 30;
        overflow: hidden;
      }
      .tt-ny-rail {
        position: fixed;
        top: 0;
        bottom: 0;
        width: clamp(46px, 7.5vw, 118px);
        pointer-events: none;
        overflow: hidden;
      }
      .tt-ny-rail.left { left: 0; }
      .tt-ny-rail.right { right: 0; }
      .tt-ny-piece {
        position: absolute;
        top: -24px;
        opacity: 0;
        border-radius: 2px;
        will-change: transform, opacity;
        animation: ttNyFall linear infinite;
      }
      .tt-ny-spark {
        position: absolute;
        width: 5px;
        height: 5px;
        border-radius: 999px;
        box-shadow: 0 0 8px currentColor, 0 0 14px currentColor;
        will-change: transform, opacity;
        animation: ttNyTwinkle ease-in-out infinite;
      }
      .tt-ny-banner {
        position: fixed;
        top: 8px;
        left: 50%;
        transform: translateX(-50%);
        font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.04em;
        color: #92400e;
        background: linear-gradient(135deg, #fef3c7 0%, #fde68a 55%, #fcd34d 100%);
        border: 1px solid rgba(245, 158, 11, 0.55);
        border-radius: 999px;
        padding: 4px 14px;
        box-shadow: 0 4px 14px rgba(245, 158, 11, 0.26);
        animation: ttNyFloat 3.6s ease-in-out infinite;
        white-space: nowrap;
        opacity: 0.96;
        z-index: 31;
      }
      @keyframes ttNyFall {
        0% { transform: translateY(-20px) translateX(0) rotate(0deg); opacity: 0; }
        8% { opacity: 0.85; }
        50% { transform: translateY(50vh) translateX(var(--drift, 14px)) rotate(210deg); opacity: 0.78; }
        90% { opacity: 0.65; }
        100% { transform: translateY(108vh) translateX(calc(var(--drift, 14px) * -0.6)) rotate(460deg); opacity: 0; }
      }
      @keyframes ttNyTwinkle {
        0%, 100% { transform: scale(0.4); opacity: 0.1; }
        50% { transform: scale(1.25); opacity: 0.9; }
      }
      @keyframes ttNyFloat {
        0%, 100% { transform: translateX(-50%) translateY(0); }
        50% { transform: translateX(-50%) translateY(-5px); }
      }
      @media (max-width: 960px) {
        .tt-ny-rail { display: none; }
        .tt-ny-banner { top: 6px; font-size: 10px; padding: 3px 11px; }
      }
    `;
    document.head.appendChild(style);

    const wrap = document.createElement('div');
    wrap.id = WRAP_ID;
    wrap.setAttribute('aria-hidden', 'true');

    const colors = ['#f59e0b', '#0d9488', '#0284c7', '#f43f5e', '#fbbf24', '#14b8a6', '#a855f7'];
    const sparkColors = ['#f59e0b', '#0d9488', '#38bdf8', '#fbbf24'];

    ['left', 'right'].forEach((side, sIdx) => {
      const rail = document.createElement('div');
      rail.className = `tt-ny-rail ${side}`;



      // 14 light confetti ribbons per side
      for (let i = 0; i < 14; i++) {
        const p = document.createElement('span');
        p.className = 'tt-ny-piece';
        const isDot = i % 4 === 0;
        const w = isDot ? 6 : (5 + (i % 3) * 2);
        const h = isDot ? 6 : (10 + (i % 4) * 3);
        const color = colors[(i + sIdx * 3) % colors.length];
        const leftPct = 8 + ((i * 23 + sIdx * 11) % 80);
        const dur = 6.5 + (i % 5) * 1.45;
        const delay = (i * 0.72 + sIdx * 0.35) % dur;
        const drift = (i % 2 === 0 ? 1 : -1) * (8 + (i % 4) * 5);
        p.style.cssText = `
          width:${w}px;height:${h}px;
          ${isDot ? 'border-radius:999px;' : ''}
          background:${color};
          left:${leftPct}%;
          --drift:${drift}px;
          animation-duration:${dur.toFixed(2)}s;
          animation-delay:-${delay.toFixed(2)}s;
        `;
        rail.appendChild(p);
      }

      // 6 twinkling sparkles per side
      for (let j = 0; j < 6; j++) {
        const sp = document.createElement('span');
        sp.className = 'tt-ny-spark';
        const c = sparkColors[(j + sIdx) % sparkColors.length];
        const topPct = 14 + ((j * 15 + sIdx * 7) % 76);
        const leftPct = 14 + ((j * 29 + sIdx * 13) % 72);
        const dur = 2.6 + (j % 3) * 0.9;
        const delay = (j * 0.55) % dur;
        sp.style.cssText = `
          color:${c};background:${c};
          top:${topPct}%;left:${leftPct}%;
          animation-duration:${dur.toFixed(2)}s;
          animation-delay:-${delay.toFixed(2)}s;
        `;
        rail.appendChild(sp);
      }

      wrap.appendChild(rail);
    });

    const banner = document.createElement('div');
    banner.className = 'tt-ny-banner';
    banner.textContent = '★ Happy New Year 2027 !!';
    wrap.appendChild(banner);
    document.body.appendChild(wrap);
  }

  if (document.body) inject();
  else document.addEventListener('DOMContentLoaded', inject, { once: true });

  // Live auto-cutoff so open tabs also vanish right at 2 Jan 2027 8:00 PM IST
  const timer = setInterval(() => {
    if (Date.now() >= EXPIRES_AT) {
      cleanup();
      clearInterval(timer);
    }
  }, 60000);
})();
