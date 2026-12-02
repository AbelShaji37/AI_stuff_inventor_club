// Fictionalized editorial newsroom dataset and bespoke SVG cover generator

window.MERIDIAN_DATA = (function () {
  const TOPICS = [
    'World',
    'Politics',
    'Technology',
    'AI & Science',
    'Markets',
    'Climate',
    'Energy',
    'Health',
    'Culture',
    'Media',
    'Cities',
    'Defense',
    'Space',
    'Sports',
    'Education',
    'Law',
    'Cybersecurity',
    'Trade',
    'Opinion'
  ];

  const DESKS = [
    {
      id: 'global-bureau',
      name: 'Global Bureau',
      storiesCount: 142,
      followersCount: '48.2K',
      palette: ['#2563EB', '#1E3A8A'],
      initials: 'GB'
    },
    {
      id: 'silicon-dispatch',
      name: 'Silicon & AI Desk',
      storiesCount: 98,
      followersCount: '61.5K',
      palette: ['#7C3AED', '#4C1D95'],
      initials: 'SA'
    },
    {
      id: 'climate-ledger',
      name: 'Climate Ledger',
      storiesCount: 74,
      followersCount: '33.9K',
      palette: ['#059669', '#064E3B'],
      initials: 'CL'
    },
    {
      id: 'capital-watch',
      name: 'Capital Markets Desk',
      storiesCount: 116,
      followersCount: '52.4K',
      palette: ['#D97706', '#78350F'],
      initials: 'CM'
    },
    {
      id: 'elena-vance',
      name: 'Elena Vance · Investigations',
      storiesCount: 39,
      followersCount: '29.1K',
      palette: ['#DB2777', '#831843'],
      initials: 'EV'
    },
    {
      id: 'civic-urbanism',
      name: 'Civic & Transit Lab',
      storiesCount: 64,
      followersCount: '21.7K',
      palette: ['#0D9488', '#134E4A'],
      initials: 'CT'
    }
  ];

  const COVER_THEMES = {
    World: { bg: '#0E2240', accent: '#60A5FA', soft: '#EFF6FF', motif: 'globe' },
    Politics: { bg: '#26123B', accent: '#D8B4FE', soft: '#FAF5FF', motif: 'columns' },
    Technology: { bg: '#091124', accent: '#38BDF8', soft: '#F0F9FF', motif: 'circuit' },
    'AI & Science': { bg: '#171440', accent: '#A5B4FC', soft: '#EEF2FF', motif: 'orbit' },
    Markets: { bg: '#0C261D', accent: '#34D399', soft: '#ECFDF5', motif: 'chart' },
    Climate: { bg: '#053B2C', accent: '#6EE7B7', soft: '#ECFDF5', motif: 'wave' },
    Energy: { bg: '#381502', accent: '#FBBF24', soft: '#FFFBEB', motif: 'grid' },
    Health: { bg: '#310554', accent: '#F472B6', soft: '#FDF2F8', motif: 'pulse' },
    Culture: { bg: '#3F0415', accent: '#FDA4AF', soft: '#FFF1F2', motif: 'arch' },
    Media: { bg: '#111827', accent: '#FCA5A5', soft: '#FEF2F2', motif: 'bars' },
    Cities: { bg: '#0B2F32', accent: '#2DD4BF', soft: '#F0FDFA', motif: 'skyline' },
    Defense: { bg: '#141210', accent: '#D6D3D1', soft: '#FAFAF9', motif: 'radar' },
    Space: { bg: '#06091B', accent: '#C4B5FD', soft: '#F5F3FF', motif: 'orbit' },
    Sports: { bg: '#331506', accent: '#FDBA74', soft: '#FFF7ED', motif: 'track' },
    Education: { bg: '#142B47', accent: '#93C5FD', soft: '#EFF6FF', motif: 'arch' },
    Law: { bg: '#18181B', accent: '#F4F4F5', soft: '#FAFAFA', motif: 'columns' },
    Cybersecurity: { bg: '#071326', accent: '#22D3EE', soft: '#ECFEFF', motif: 'circuit' },
    Trade: { bg: '#24120B', accent: '#FBBF24', soft: '#FFFBEB', motif: 'chart' },
    Opinion: { bg: '#FFFFFF', accent: '#C92C17', soft: '#1F2937', motif: 'editorial', lightPaper: true }
  };

  // Curated, completely fictionalized news catalog
  const SEED_STORIES = [
    {
      title: 'North Sea Grid Links Five Nations in Record Subsea Power Swap',
      date: 'Nov 25, 2026',
      desk: 'Energy & Climate Desk',
      reporter: 'Maren Lindqvist',
      topic: 'Energy',
      readTime: '6 min read',
      summary: 'A new 700-kilometer high-voltage interconnector began commercial balancing today, allowing wind surpluses off Scotland to stabilize evening demand in Rotterdam and Hamburg.'
    },
    {
      title: 'Central Banks Test Instant Cross-Border Settlement Corridors',
      date: 'Nov 25, 2026',
      desk: 'Capital Markets Desk',
      reporter: 'Devon Alverez',
      topic: 'Markets',
      readTime: '5 min read',
      summary: 'Twelve commercial clearinghouses completed a 48-hour stress trial linking Frankfurt, Singapore, and Toronto ledgers with sub-second finality.'
    },
    {
      title: 'Open-Weight Reasoning Models Reshape Hospital Triage Software',
      date: 'Nov 24, 2026',
      desk: 'Silicon & AI Desk',
      reporter: 'Priya Nair',
      topic: 'AI & Science',
      readTime: '7 min read',
      summary: 'Regional clinics are deploying locally hosted clinical summarizers to cut intake paperwork by 40 percent without sending patient records to external clouds.'
    },
    {
      title: 'Night Sleeper Trains Return to Six Alpine Rail Corridors',
      date: 'Nov 24, 2026',
      desk: 'Civic & Transit Lab',
      reporter: 'Lukas Brenner',
      topic: 'Cities',
      readTime: '4 min read',
      summary: 'Modernized double-deck sleeper carriages linking Munich, Milan, and Ljubljana sold out their winter holiday allocations within nine hours of opening.'
    },
    {
      title: 'Pacific Reef Restoration Yields Unexpected Coral Resilience',
      date: 'Nov 23, 2026',
      desk: 'Climate Ledger',
      reporter: 'Hannah Sato',
      topic: 'Climate',
      readTime: '6 min read',
      summary: 'Marine biologists tracking heat-adapted larvae off Palau report survival rates nearly triple historical baselines after two consecutive warm summers.'
    },
    {
      title: 'Municipal Broadband Co-ops Pass Four Million Rural Subscribers',
      date: 'Nov 23, 2026',
      desk: 'Global Bureau',
      reporter: 'Caleb Osei',
      topic: 'Technology',
      readTime: '5 min read',
      summary: 'Public-utility fiber networks funded through regional infrastructure bonds are outpacing legacy providers in both upload speeds and customer retention.'
    },
    {
      title: 'Inside the Treaty Talks Redefining Orbital Debris Liability',
      date: 'Nov 22, 2026',
      desk: 'Global Bureau',
      reporter: 'Nadia Korhonen',
      topic: 'Space',
      readTime: '8 min read',
      summary: 'Delegates in Geneva reached a draft consensus requiring commercial satellite operators to post de-orbit escrow bonds before launch licensing.'
    },
    {
      title: 'Why Independent Bookshops Are Opening Late-Night Reading Rooms',
      date: 'Nov 22, 2026',
      desk: 'Culture & Arts',
      reporter: 'Tessa Morales',
      topic: 'Culture',
      readTime: '4 min read',
      summary: 'From Lisbon to Portland, neighborhood booksellers are pairing quiet tea bars and phone-free hours with curated print editions.'
    },
    {
      title: 'European Port Automation Pact Resolves Dockworker Standoff',
      date: 'Nov 21, 2026',
      desk: 'Global Bureau',
      reporter: 'Sander Van Dijk',
      topic: 'Trade',
      readTime: '5 min read',
      summary: 'A five-year labor agreement guarantees retraining stipends and productivity bonuses alongside phased crane telemetry upgrades in Antwerp and Genoa.'
    },
    {
      title: 'Zero-Trust Firmware Becomes Mandatory for Water Utilities',
      date: 'Nov 21, 2026',
      desk: 'Security Bureau',
      reporter: 'Arjun Mehta',
      topic: 'Cybersecurity',
      readTime: '6 min read',
      summary: 'New federal standards give municipal treatment plants eighteen months to isolate legacy pump controllers behind hardware-signed gateways.'
    },
    {
      title: 'How Heat-Reflective Pavements Lowered Seville Street Temps by 3°C',
      date: 'Nov 20, 2026',
      desk: 'Civic & Transit Lab',
      reporter: 'Sofia Navarro',
      topic: 'Cities',
      readTime: '5 min read',
      summary: 'Six months of thermal sensor logs confirm that mineral-coated asphalt paired with shade canopies measurably cuts nighttime urban heat retention.'
    },
    {
      title: 'The Quiet Rise of Community-Owned Local News Trusts',
      date: 'Nov 20, 2026',
      desk: 'Media & Press',
      reporter: 'Jonah Sterling',
      topic: 'Media',
      readTime: '6 min read',
      summary: 'Endowment-backed civic newsrooms in mid-sized cities are hiring beat reporters again by replacing ad-tech clutter with transparent reader charters.'
    },
    {
      title: 'Sodium-Ion Battery Plants Hit Cost Parity for Grid Storage',
      date: 'Nov 19, 2026',
      desk: 'Energy & Climate Desk',
      reporter: 'Mei-Ling Zhou',
      topic: 'Energy',
      readTime: '5 min read',
      summary: 'Three newly commissioned manufacturing lines in Europe and East Asia are shipping stationary storage packs free of lithium and cobalt.'
    },
    {
      title: 'Appellate Panel Clarifies Provenance Rules for Courtroom Video',
      date: 'Nov 19, 2026',
      desk: 'Legal Affairs',
      reporter: 'Clara Vance',
      topic: 'Law',
      readTime: '5 min read',
      summary: 'Judges issued uniform authentication guidelines requiring cryptographic camera logs whenever synthetic tampering is alleged in civil disputes.'
    },
    {
      title: 'Public Universities Expand Four-Day Engineering Lab Schedules',
      date: 'Nov 18, 2026',
      desk: 'Education Desk',
      reporter: 'Owen Gallagher',
      topic: 'Education',
      readTime: '4 min read',
      summary: 'Extended studio blocks have boosted capstone completion rates while cutting campus HVAC energy draw on Fridays.'
    },
    {
      title: 'Women’s Continental Cycling League Doubles Broadcast Reach',
      date: 'Nov 18, 2026',
      desk: 'Sports Desk',
      reporter: 'Amelie Laurent',
      topic: 'Sports',
      readTime: '4 min read',
      summary: 'Synchronized multi-camera drone coverage and open telemetry overlays drew record autumn viewership across fourteen countries.'
    },
    {
      title: 'Methane Satellite Audit Flags 800 Plugged Well Leaks in First Sweep',
      date: 'Nov 17, 2026',
      desk: 'Climate Ledger',
      reporter: 'Hannah Sato',
      topic: 'Climate',
      readTime: '6 min read',
      summary: 'High-resolution infrared imaging shared directly with state inspectors prompted rapid sealing crews across two major basins.'
    },
    {
      title: 'Why Boring Infrastructure News Matters More Than Ever',
      date: 'Nov 17, 2026',
      desk: 'Editorial Board',
      reporter: 'Meridian Column',
      topic: 'Opinion',
      readTime: '4 min read',
      summary: 'Bridges, zoning hearings, and grid permits rarely trend online—yet they decide how resilient our neighborhoods feel ten years from now.'
    },
    {
      title: 'Automated Air-Quality Drones Map Wildfire Smoke Plumes Live',
      date: 'Nov 16, 2026',
      desk: 'Silicon & AI Desk',
      reporter: 'Priya Nair',
      topic: 'Technology',
      readTime: '5 min read',
      summary: 'Lightweight weather gliders feeding public dashboards give rural school districts two extra hours of lead time before particulate spikes arrive.'
    },
    {
      title: 'Arctic Maritime Radar Network Adds Iceberg Drift Forecasting',
      date: 'Nov 16, 2026',
      desk: 'Defense & Security',
      reporter: 'Henrik Solberg',
      topic: 'Defense',
      readTime: '5 min read',
      summary: 'Coastal stations across Greenland and northern Norway now share hourly synthetic-aperture radar tiles with search-and-rescue vessels.'
    },
    {
      title: 'Generic GLP-1 Formulations Enter Public Clinic Formularies',
      date: 'Nov 15, 2026',
      desk: 'Health & Medicine',
      reporter: 'Dr. Miriam Kofi',
      topic: 'Health',
      readTime: '6 min read',
      summary: 'Pooled procurement contracts across seven regional health ministries have lowered monthly treatment costs by more than sixty percent.'
    },
    {
      title: 'Parliament Advances Right-to-Repair Mandate for Farm Machinery',
      date: 'Nov 15, 2026',
      desk: 'Politics Bureau',
      reporter: 'Tomasz Kowalski',
      topic: 'Politics',
      readTime: '5 min read',
      summary: 'Manufacturers will be required to supply diagnostic software keys and standardized parts diagrams to independent agricultural mechanics.'
    }
  ];

  // Expand cleanly to 66 distinct, realistic news stories for pagination and filtering
  const EXTRA_TITLES = [
    ['Copper Recycling Hubs Cut Primary Mining Demand in Electronics', 'Trade', 'Capital Markets Desk', 'Devon Alverez'],
    ['Transit Agencies Unify Tap-to-Ride Fares Across Twelve Regions', 'Cities', 'Civic & Transit Lab', 'Lukas Brenner'],
    ['Precision Fermentation Cuts Dairy Water Footprint in Pilot Trials', 'Climate', 'Climate Ledger', 'Hannah Sato'],
    ['Quantum Key Links Tested Over Existing Metro Fiber Rings', 'Cybersecurity', 'Security Bureau', 'Arjun Mehta'],
    ['National Archives Digitize Two Million Century-Old Radio Scripts', 'Culture', 'Culture & Arts', 'Tessa Morales'],
    ['Mid-Sized Chips Power New Wave of Offline Translation Earbuds', 'Technology', 'Silicon & AI Desk', 'Priya Nair'],
    ['Border Customs Pilot Cuts Perishable Freight Wait Times in Half', 'Trade', 'Global Bureau', 'Sander Van Dijk'],
    ['New Geothermal Boreholes Supply District Heating in Bavaria', 'Energy', 'Energy & Climate Desk', 'Maren Lindqvist'],
    ['Clinical Trial Shows Rapid Recovery With Targeted Ultrasound', 'Health', 'Health & Medicine', 'Dr. Miriam Kofi'],
    ['City Councils Adopt Participatory Budgeting for Park Upgrades', 'Politics', 'Politics Bureau', 'Tomasz Kowalski'],
    ['Small-Sat Constellation Maps Soil Moisture Every Six Hours', 'Space', 'Global Bureau', 'Nadia Korhonen'],
    ['Why Print-Style Weekend Editions Are Winning Back Deep Readers', 'Media', 'Media & Press', 'Jonah Sterling'],
    ['Youth Chess Federations Launch School Analytics Scholarships', 'Education', 'Education Desk', 'Owen Gallagher'],
    ['Stadium Solar Canopies Generate Surplus Power for Local Trams', 'Sports', 'Sports Desk', 'Amelie Laurent'],
    ['Supreme Court Hears Landmark Case on Algorithmic Rent Pricing', 'Law', 'Legal Affairs', 'Clara Vance'],
    ['Sovereign Wealth Funds Shift Allocations Toward Water Grids', 'Markets', 'Capital Markets Desk', 'Devon Alverez'],
    ['Lunar Relay Lander Completes Thermal Vacuum Certification', 'Space', 'Silicon & AI Desk', 'Nadia Korhonen'],
    ['Restored Wetlands Shield Coastal Rail Line From Autumn Surges', 'Climate', 'Climate Ledger', 'Hannah Sato'],
    ['Editorial: Clarity Over Volume in an Era of Automated Feeds', 'Opinion', 'Editorial Board', 'Meridian Column'],
    ['Deep-Sea Cable Repair Fleet Adds Autonomous Inspection Subs', 'Defense', 'Defense & Security', 'Henrik Solberg'],
    ['Regional Airlines Test Hybrid-Electric Commuter Turboprops', 'Technology', 'Civic & Transit Lab', 'Lukas Brenner'],
    ['Public Libraries Loan Portable Induction Cooktops and Meters', 'Cities', 'Civic & Transit Lab', 'Sofia Navarro'],
    ['Biotech Co-op Opens Shared Lab Space for Tropical Vaccines', 'Health', 'Health & Medicine', 'Dr. Miriam Kofi'],
    ['Semiconductor Packaging Clusters Expand in Penang and Dresden', 'Markets', 'Capital Markets Desk', 'Mei-Ling Zhou'],
    ['Mayors Coalition Sets Uniform Standards for EV Curb Chargers', 'Energy', 'Energy & Climate Desk', 'Maren Lindqvist'],
    ['Fact-Checking Coalitions Adopt Open Cryptographic Signatures', 'Media', 'Media & Press', 'Jonah Sterling'],
    ['Museum Restorers Reveal Hidden Sketches Beneath Baroque Fresco', 'Culture', 'Culture & Arts', 'Tessa Morales'],
    ['Oceanographic Buoys Track Deep-Current Shifts in North Atlantic', 'AI & Science', 'Climate Ledger', 'Hannah Sato'],
    ['Vocational Apprenticeships Reach Ten-Year Enrollment High', 'Education', 'Education Desk', 'Owen Gallagher'],
    ['Maritime Insurance Rates Ease Along Red Sea Detour Lanes', 'Trade', 'Global Bureau', 'Sander Van Dijk'],
    ['Municipal Courts Introduce Plain-Language Notice Templates', 'Law', 'Legal Affairs', 'Clara Vance'],
    ['Bipartisan Committee Backs Federal Wildfire Detection Network', 'Politics', 'Politics Bureau', 'Tomasz Kowalski'],
    ['Open-Source Browser Engines Gain Fresh Enterprise Funding', 'Cybersecurity', 'Security Bureau', 'Arjun Mehta'],
    ['Indoor Track Championships Debut Eco-Recycled Sprint Surfaces', 'Sports', 'Sports Desk', 'Amelie Laurent'],
    ['Urban Timber Towers Pass Strict Acoustic and Fire Benchmarks', 'Cities', 'Civic & Transit Lab', 'Sofia Navarro'],
    ['New Telescope Array Captures Protoplanetary Dust Rings', 'AI & Science', 'Silicon & AI Desk', 'Priya Nair'],
    ['Central Asian Rail Link Opens Direct Freight Route to Black Sea', 'World', 'Global Bureau', 'Caleb Osei'],
    ['Community Microgrids Keep Rural Clinics Powered During Storms', 'Energy', 'Energy & Climate Desk', 'Maren Lindqvist'],
    ['Why Long-Form Beats Still Anchor Civic Accountability', 'Opinion', 'Editorial Board', 'Elena Vance'],
    ['Submarine Drone Fleet Maps Uncharted Pacific Seamounts', 'World', 'Global Bureau', 'Nadia Korhonen'],
    ['Consumer Watchdogs Audit Subscription Cancellation Friction', 'Law', 'Legal Affairs', 'Clara Vance'],
    ['AI Protein Folding Speeds Enzyme Design for Plastic Recycling', 'AI & Science', 'Silicon & AI Desk', 'Priya Nair'],
    ['Night Markets Boost Downtown Foot Traffic Across Four Cities', 'Culture', 'Culture & Arts', 'Tessa Morales'],
    ['Supply Chain Diversifiers Turn to Regional Textile Corridors', 'Trade', 'Capital Markets Desk', 'Devon Alverez'],
    ['Trans-Andean Fiber Tunnel Connects Pacific and Atlantic Grids', 'World', 'Global Bureau', 'Caleb Osei'],
    ['Nordic Ferries Standardize Shore-Power Battery Swapping', 'World', 'Global Bureau', 'Sander Van Dijk'],
    ['Mediterranean Ports Expand Joint Search-and-Weather Corridors', 'World', 'Global Bureau', 'Nadia Korhonen'],
    ['East African Rail Standardizes Cross-Border Electronic Manifests', 'World', 'Global Bureau', 'Caleb Osei'],
    ['Municipal Bond Auctions Draw Record Retail Green-Grid Buyers', 'Markets', 'Capital Markets Desk', 'Devon Alverez'],
    ['Commodity Exchanges Launch Traceable Recycled Aluminum Contracts', 'Markets', 'Capital Markets Desk', 'Mei-Ling Zhou'],
    ['Mid-Cap Robotics Suppliers Outpace Mega-Cap Index in Q4', 'Markets', 'Capital Markets Desk', 'Devon Alverez'],
    ['Local Language Models Run Full Civic Translation on Edge Nodes', 'AI & Science', 'Silicon & AI Desk', 'Priya Nair'],
    ['Open Hardware Benchmarks Bring Transparency to Inference Watts', 'Technology', 'Silicon & AI Desk', 'Priya Nair'],
    ['Peatland Rewetting Projects Cut Regional Flood Peaks by a Third', 'Climate', 'Climate Ledger', 'Hannah Sato'],
    ['District Heat Pumps Replace Coal Boilers Across Twelve Towns', 'Climate', 'Energy & Climate Desk', 'Maren Lindqvist']
  ];

  const MONTHS = ['Nov 14, 2026', 'Nov 13, 2026', 'Nov 12, 2026', 'Nov 11, 2026', 'Nov 10, 2026', 'Nov 9, 2026', 'Nov 8, 2026', 'Nov 7, 2026'];

  const STORIES = SEED_STORIES.concat(
    EXTRA_TITLES.map(function (item, idx) {
      return {
        title: item[0],
        date: MONTHS[idx % MONTHS.length],
        desk: item[2],
        reporter: item[3],
        topic: item[1],
        readTime: (4 + (idx % 4)) + ' min read',
        summary:
          'Field reporting and document reviews from our ' +
          item[2] +
          ' trace how local institutions, engineers, and regulators are reshaping policy and infrastructure around ' +
          item[1].toLowerCase() +
          ' ahead of 2027.'
      };
    })
  ).map(function (story, index) {
    return Object.assign({}, story, {
      id: 'story-' + (index + 1),
      issueNo: 100 + index + 1
    });
  });

  function escapeXml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function wrapLines(text, maxChars, maxLines) {
    var words = text.split(' ');
    var lines = [];
    var current = '';
    for (var i = 0; i < words.length; i++) {
      var candidate = current ? current + ' ' + words[i] : words[i];
      if (candidate.length <= maxChars) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = words[i];
        if (lines.length === maxLines) break;
      }
    }
    if (current && lines.length < maxLines) lines.push(current);
    return lines;
  }

  function renderMotif(motif, accent, soft, isLight) {
    var strokeOpacity = isLight ? '0.35' : '0.4';
    switch (motif) {
      case 'globe':
        return (
          '<circle cx="114" cy="72" r="28" fill="none" stroke="' + accent + '" stroke-width="2" opacity="0.65"/>' +
          '<ellipse cx="114" cy="72" rx="14" ry="28" fill="none" stroke="' + soft + '" stroke-width="1.5" opacity="' + strokeOpacity + '"/>' +
          '<line x1="86" y1="72" x2="142" y2="72" stroke="' + soft + '" stroke-width="1.5" opacity="' + strokeOpacity + '"/>'
        );
      case 'chart':
        return (
          '<polyline points="18,92 44,78 70,84 96,58 122,64 138,44" fill="none" stroke="' + accent + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<circle cx="138" cy="44" r="4.5" fill="' + soft + '"/>'
        );
      case 'orbit':
        return (
          '<circle cx="112" cy="70" r="11" fill="' + accent + '" opacity="0.9"/>' +
          '<ellipse cx="112" cy="70" rx="34" ry="13" transform="rotate(-20 112 70)" fill="none" stroke="' + soft + '" stroke-width="1.8" opacity="0.6"/>' +
          '<circle cx="82" cy="82" r="3.5" fill="' + soft + '"/>'
        );
      case 'skyline':
        return (
          '<rect x="20" y="68" width="18" height="28" rx="2" fill="' + accent + '" opacity="0.45"/>' +
          '<rect x="44" y="54" width="22" height="42" rx="2" fill="' + accent + '" opacity="0.65"/>' +
          '<rect x="72" y="62" width="20" height="34" rx="2" fill="' + soft + '" opacity="0.4"/>' +
          '<rect x="98" y="46" width="24" height="50" rx="2" fill="' + accent + '" opacity="0.8"/>'
        );
      case 'wave':
        return (
          '<path d="M0 78 Q38 56 76 78 T152 78 L152 100 L0 100 Z" fill="' + accent + '" opacity="0.32"/>' +
          '<path d="M0 88 Q38 68 76 88 T152 88" fill="none" stroke="' + soft + '" stroke-width="2" opacity="0.65"/>'
        );
      case 'circuit':
        return (
          '<path d="M18 58 H66 L82 72 H132" fill="none" stroke="' + accent + '" stroke-width="2.2" opacity="0.75"/>' +
          '<path d="M18 82 H58 L74 94 H122" fill="none" stroke="' + soft + '" stroke-width="1.8" opacity="0.45"/>' +
          '<circle cx="132" cy="72" r="4.5" fill="' + accent + '"/>' +
          '<circle cx="122" cy="94" r="3.5" fill="' + soft + '"/>'
        );
      case 'editorial':
        return (
          '<rect x="14" y="54" width="124" height="4" rx="2" fill="#09090B" opacity="0.85"/>' +
          '<rect x="14" y="66" width="88" height="4" rx="2" fill="#C92C17" opacity="0.95"/>' +
          '<rect x="14" y="88" width="124" height="1" fill="#9CA3AF"/>'
        );
      default:
        return (
          '<circle cx="120" cy="68" r="26" fill="' + accent + '" opacity="0.28"/>' +
          '<rect x="16" y="70" width="60" height="4.5" rx="2.25" fill="' + accent + '" opacity="0.8"/>' +
          '<rect x="16" y="81" width="40" height="3.5" rx="1.75" fill="' + soft + '" opacity="0.55"/>'
        );
    }
  }

  function createCoverSVG(story) {
    var theme = COVER_THEMES[story.topic] || COVER_THEMES.World;
    var isLight = Boolean(theme.lightPaper);
    var titleColor = isLight ? '#09090B' : '#FFFFFF';
    var subColor = isLight ? '#1F2937' : '#FFFFFF';
    var pillBg = isLight ? '#FEE2E2' : 'rgba(5, 7, 12, 0.82)';
    var pillText = isLight ? '#991B1B' : '#FFFFFF';
    var scrimColor = isLight ? '#F8FAFC' : '#05070C';
    var lines = wrapLines(story.title, 18, 4);
    var startY = 172 - lines.length * 14.5;

    var tspans = lines
      .map(function (line, i) {
        return '<tspan x="14" dy="' + (i === 0 ? 0 : 14.5) + '">' + escapeXml(line) + '</tspan>';
      })
      .join('');

    return (
      '<svg viewBox="0 0 152 212" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + escapeXml(story.title) + '">' +
      '<defs>' +
      '<linearGradient id="g-' + story.id + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="' + theme.bg + '"/>' +
      '<stop offset="100%" stop-color="' + (isLight ? '#F1F5F9' : '#05070C') + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="s-' + story.id + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="' + scrimColor + '" stop-opacity="0"/>' +
      '<stop offset="35%" stop-color="' + scrimColor + '" stop-opacity="0.72"/>' +
      '<stop offset="100%" stop-color="' + scrimColor + '" stop-opacity="0.94"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<rect width="152" height="212" fill="url(#g-' + story.id + ')"/>' +
      renderMotif(theme.motif, theme.accent, theme.soft, isLight) +
      '<rect x="0" y="92" width="152" height="120" fill="url(#s-' + story.id + ')"/>' +
      '<rect x="14" y="14" width="76" height="17" rx="8.5" fill="' + pillBg + '" stroke="' + theme.accent + '" stroke-width="1"/>' +
      '<text x="22" y="25.5" font-family="Inter, system-ui, sans-serif" font-size="8" font-weight="800" letter-spacing="0.05em" fill="' + pillText + '">' +
      escapeXml(story.topic.toUpperCase()) +
      '</text>' +
      '<text x="138" y="25.5" text-anchor="end" font-family="Inter, system-ui, sans-serif" font-size="8" font-weight="700" fill="' + subColor + '" opacity="0.95">NO.' + story.issueNo + '</text>' +
      '<text x="14" y="' + startY + '" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800" fill="' + titleColor + '">' +
      tspans +
      '</text>' +
      '<rect x="14" y="190" width="24" height="3" rx="1.5" fill="' + theme.accent + '"/>' +
      '<text x="14" y="202" font-family="Inter, system-ui, sans-serif" font-size="7.5" font-weight="700" fill="' + subColor + '" opacity="0.95">MERIDIAN EDITION</text>' +
      '</svg>'
    );
  }

  function createAvatarSVG(desk) {
    return (
      '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="av-' + desk.id + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="' + desk.palette[0] + '"/>' +
      '<stop offset="100%" stop-color="' + desk.palette[1] + '"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<rect width="64" height="64" fill="url(#av-' + desk.id + ')"/>' +
      '<circle cx="48" cy="14" r="14" fill="#FFFFFF" opacity="0.12"/>' +
      '<text x="32" y="38" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="20" font-weight="800" fill="#FFFFFF">' +
      escapeXml(desk.initials) +
      '</text>' +
      '</svg>'
    );
  }

  const SECTION_PAGES = {
    read: {
      key: 'read',
      title: 'Daily news editions',
      breadcrumb: 'Daily editions',
      subtitle:
        'Explore the latest breaking dispatches, deep-dive investigations, and daily desk editions – curated from global bureaus and ready to read in full.',
      topics: null,
      trendingTitle: 'Trending now',
      exploreTitle: 'Explore news stories'
    },
    world: {
      key: 'world',
      title: 'World & Global Affairs',
      breadcrumb: 'World',
      subtitle:
        'Cross-border treaties, diplomatic summits, maritime corridors, and infrastructure reporting filed directly from Meridian international bureaus.',
      topics: ['World', 'Politics', 'Defense', 'Trade'],
      trendingTitle: 'Trending in World',
      exploreTitle: 'World & global dispatches'
    },
    'tech-ai': {
      key: 'tech-ai',
      title: 'Tech, AI & Frontier Science',
      breadcrumb: 'Tech & AI',
      subtitle:
        'Open-weight models, municipal fiber co-ops, orbital telemetry, and hardware security from our Silicon & AI Desk.',
      topics: ['Technology', 'AI & Science', 'Cybersecurity', 'Space'],
      trendingTitle: 'Trending in Tech & AI',
      exploreTitle: 'Tech, AI & science stories'
    },
    markets: {
      key: 'markets',
      title: 'Markets & Global Economy',
      breadcrumb: 'Markets',
      subtitle:
        'Clearinghouse trials, sovereign water investments, industrial supply chains, and municipal capital flows.',
      topics: ['Markets', 'Trade', 'Energy', 'Law'],
      trendingTitle: 'Trending in Markets',
      exploreTitle: 'Markets & economy coverage'
    },
    climate: {
      key: 'climate',
      title: 'Climate, Energy & Cities',
      breadcrumb: 'Climate',
      subtitle:
        'Grid-scale storage, reef resilience, heat-reflective streets, and clean transit projects reshaping cities worldwide.',
      topics: ['Climate', 'Energy', 'Cities'],
      trendingTitle: 'Trending in Climate',
      exploreTitle: 'Climate & clean energy dispatches'
    }
  };

  const ABOUT_DATA = {
    stats: [
      { value: '77', label: 'Active dispatches in the global edition' },
      { value: '14', label: 'Time zones covered by overnight editors' },
      { value: '4,812', label: 'Cups of cardamom coffee brewed per quarter' },
      { value: '0', label: 'Paywalls, pop-up gates, or reader trackers' }
    ],
    bureaus: [
      {
        region: 'Europe · HQ',
        name: 'Zurich & Geneva Bureau',
        description:
          'Founded in 2019 in a former bicycle repair workshop above a sourdough bakery. Coordinates cross-border grid, rail, and treaty reporting.'
      },
      {
        region: 'Asia-Pacific',
        name: 'Tokyo & Singapore Desk',
        description:
          'Covers subsea cables, semiconductor packaging, and coastal resilience. Holds morning editorial standups while riding the Yamanote Line.'
      },
      {
        region: 'Africa',
        name: 'Nairobi & Cape Town Hub',
        description:
          'Tracks regional freight corridors, microgrid startups, and community health clinics—and maintains the newsroom’s vintage shortwave radio wall.'
      },
      {
        region: 'Americas',
        name: 'Toronto & Boston Lab',
        description:
          'Home to our open-data verification team, public-records scrapers, and two retired municipal weather balloons hung in the stairwell.'
      }
    ],
    masthead: [
      {
        id: 'maren',
        name: 'Maren Lindqvist',
        role: 'Energy & Grid Editor',
        bio: 'Collects 1970s substation blueprints and commutes by folding cargo bike year-round.',
        palette: ['#D97706', '#78350F'],
        initials: 'ML'
      },
      {
        id: 'priya',
        name: 'Priya Nair',
        role: 'Silicon & AI Lead',
        bio: 'Once debugged an atmospheric sensor glider at 4,000 meters using a borrowed soldering iron.',
        palette: ['#7C3AED', '#4C1D95'],
        initials: 'PN'
      },
      {
        id: 'devon',
        name: 'Devon Alverez',
        role: 'Capital Markets Watch',
        bio: 'Refuses to read quarterly spreadsheets unless every cell border is high-contrast.',
        palette: ['#059669', '#064E3B'],
        initials: 'DA'
      },
      {
        id: 'elena',
        name: 'Elena Vance',
        role: 'Investigations Desk',
        bio: 'Keeps three mechanical typewriters under her desk in case the office Wi-Fi goes down.',
        palette: ['#DB2777', '#831843'],
        initials: 'EV'
      },
      {
        id: 'hannah',
        name: 'Hannah Sato',
        role: 'Climate Ledger Reporter',
        bio: 'Certified reef-survey diver, amateur sourdough baker, and keeper of the bureau rain gauge.',
        palette: ['#0D9488', '#134E4A'],
        initials: 'HS'
      },
      {
        id: 'caleb',
        name: 'Caleb Osei',
        role: 'Global Bureau Chief',
        bio: 'Holds the newsroom record for the fastest platform transfer at Brussels-Midi (92 seconds).',
        palette: ['#2563EB', '#1E3A8A'],
        initials: 'CO'
      }
    ],
    randomFacts: [
      'Meridian’s house style guide officially bans the phrase “game-changer” unless the article is reviewing an actual board game.',
      'Our archive server is named “Barnaby” and sits next to a surprisingly resilient Boston fern in Zurich.',
      'Every Friday at 15:00 UTC, reporters swap beats for two hours to catch blind spots in another desk’s coverage.',
      'The coral-red target in Meridian’s logo was originally sketched on the back of a Swiss tram ticket in 2019.',
      'A strict newsroom rule requires every story about a new bridge or ferry to include the exact travel time saved in minutes.',
      'When two editors disagree on a headline, they settle it with a best-of-three table-tennis match in the mailroom.',
      'Over 40% of our field interviews last autumn took place on regional trains, port tugboats, or municipal buses.'
    ]
  };

  return {
    TOPICS: TOPICS,
    DESKS: DESKS,
    STORIES: STORIES,
    SECTION_PAGES: SECTION_PAGES,
    ABOUT_DATA: ABOUT_DATA,
    createCoverSVG: createCoverSVG,
    createAvatarSVG: createAvatarSVG
  };
})();
