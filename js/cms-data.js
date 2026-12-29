/**
 * Shared CMS Data Store (WordPress-inspired JSON schema)
 * Persisted in localStorage under STORAGE_KEY so edits in admin.html
 * instantly sync to index.html (including across open browser tabs).
 */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'smart_energy_cms_v1';
  const INQUIRIES_KEY = 'smart_energy_inquiries_v1';

  const DEFAULT_CMS_DATA = {
    meta: {
      version: '1.0.0',
      lastUpdated: new Date().toISOString()
    },
    brand: {
      name: 'Smart Energy',
      tagline: 'Marine Energy Solutions',
      logoInitials: 'SE',
      badgeText: 'Smart Energy — Marine Energy Solutions',
      adminBarEnabled: false
    },
    theme: {
      presetName: 'Smart Energy (Yellow / Purple / Green)',
      primaryNavy: '#662D90',
      secondaryTeal: '#239C56',
      accentEmerald: '#239C56',
      accentGold: '#239C56',
      surfaceLight: '#FFD93D',
      fontHeading: 'DM Sans',
      fontBody: 'DM Sans'
    },
    visibility: {
      hero: true,
      missionVision: true,
      initiatives: true,
      ecosystem: true,
      coreValues: true,
      news: true,
      partners: true,
      contact: true
    },
    hero: {
      eyebrow: 'Global Maritime Energy Transition',
      title: 'Smarter energy. Lower fuel. Profitable shipping.',
      subtitle: 'Delivering smart energy solutions, real-world pilots, and commercially viable vessel efficiency technologies that curb global warming while strengthening maritime profitability.',
      primaryCtaLabel: 'Explore Initiatives',
      primaryCtaHref: '#initiatives',
      secondaryCtaLabel: 'Calculate Vessel Savings',
      secondaryCtaHref: '#njord-calculator',
      backgroundImage: 'assets/hero-vessel.jpg',
      stats: [
        { value: '1.68 yrs', label: 'Average Tech Payback ROI' },
        { value: '500+', label: 'Vessels Assessed Globally' },
        { value: '1.1M MT', label: 'CO₂ Reduction Potential' },
        { value: '60+', label: 'Vetted Efficiency Technologies' }
      ]
    },
    missionVision: {
      sectionTitle: 'Purpose & Direction',
      sectionSubtitle: 'Combining environmental responsibility with practical commercial engineering to accelerate the global transition to clean ocean energy.',
      missionTitle: 'Our Mission',
      missionStatement: 'Saving the climate for a profitable and sustainable ocean energy',
      missionSupport: 'We bridge technical innovation, shipowner economics, and global regulation—turning decarbonisation commitments into measurable emissions reductions and resilient returns.',
      visionTitle: 'Our Vision',
      visionStatement: 'To lead the global transition towards a cleaner, smarter, and carbon-neutral future through innovative, sustainable, and economically viable energy solutions',
      visionSupport: 'Through neutral collaboration across ports, fleets, fuel producers, and technology providers, we shape scalable standards that future-proof global maritime trade.'
    },
    pillars: [
      {
        title: 'Shaping Standards',
        description: 'Translating real-world pilot findings into practical guidelines and technical standards with international maritime bodies.'
      },
      {
        title: 'Financing Innovation',
        description: 'Co-funding high-potential pilots and lowering early-adoption barriers for energy-efficient maritime technologies.'
      },
      {
        title: 'Deploying Solutions',
        description: 'Executing end-to-end onboard installations, fuel trials, and data-backed retrofits across commercial fleets.'
      },
      {
        title: 'Fostering Collaboration',
        description: 'Uniting shipowners, charterers, ports, financiers, and OEMs on a neutral platform for systemic decarbonisation.'
      }
    ],
    initiatives: [
      {
        id: 'ammonia',
        shortLabel: 'Zero-Carbon Fuels',
        title: 'Enabling Ammonia & Hydrogen as Marine Fuels',
        summary: 'Advancing safety envelopes, bunkering protocols, and operational readiness for zero-carbon alternative fuels across major global port hubs.',
        description: 'The IMO GHG Strategy targets net-zero emissions from international shipping by or around 2050. Ammonia and green hydrogen carry zero carbon at combustion, making them pivotal long-term fuels. We run rigorous safety studies, port-transfer pilots, and crew training programs to unlock commercial deployment.',
        image: 'assets/green-port.jpg',
        status: 'Active Pilots',
        highlights: [
          'Quantitative risk assessments & safety envelopes for ammonia bunkering',
          'Ship-to-ship transfer operational blueprints for dense port waters',
          'Seafarer safety & handling competency frameworks',
          'Co-created port readiness guidelines with regulatory authorities'
        ],
        metrics: [
          { label: 'Safety Studies Completed', value: '12' },
          { label: 'Port Hub Partners', value: '18' },
          { label: 'Zero-Carbon Pathway', value: '2050' }
        ],
        includeNjordScope: false
      },
      {
        id: 'green-fuels',
        shortLabel: 'Drop-In Green Fuels',
        title: 'Assuring Quality, Quantity & Abatement of Drop-In Green Fuels',
        summary: 'Establishing trusted assurance frameworks for sustainable biofuels, methanol blends, and renewable drop-in marine fuels usable today.',
        description: 'Drop-in sustainable biofuels can be deployed immediately in existing vessel engines without major capital retrofits. To build market trust, we operate end-to-end supply chain tracing, bunker quality testing, and verified lifecycle GHG accounting so every tonne of abatement is transparent and auditable.',
        image: 'assets/hero-vessel.jpg',
        status: 'Assurance Framework Live',
        highlights: [
          'End-to-end chemical tracing and chain-of-custody verification',
          'Independent bunker quantity & energy-density testing standards',
          'Auditable lifecycle emissions (well-to-wake) abatement certificates',
          'Commercial trials validating FAME, HVO, and next-gen algae oils'
        ],
        metrics: [
          { label: 'Verified Trials', value: '24' },
          { label: 'Emission Cut Range', value: '20–85%' },
          { label: 'Supply Chain Nodes', value: '45+' }
        ],
        includeNjordScope: false
      },
      {
        id: 'carbon-chain',
        shortLabel: 'Carbon Value Chain',
        title: 'Unlocking the Onboard Carbon Value Chain',
        summary: 'Demonstrating practical onboard carbon capture, liquefaction, ship-to-ship offloading, and industrial circular CO₂ utilisation.',
        description: 'While zero-carbon fuel supply scales up, Onboard Carbon Capture and Storage (OCCS) serves as a crucial bridge solution. Our end-to-end value chain pilots validate compact shipboard capture hardware, port LCO₂ reception infrastructure, and circular conversion into low-carbon construction materials.',
        image: 'assets/carbon-capture.jpg',
        status: 'End-to-End Pilot Completed',
        highlights: [
          'Shipboard FEED engineering studies for constrained vessel spaces',
          'First-of-its-kind ship-to-ship liquefied CO₂ (LCO₂) offloading blueprints',
          'Circular mineralisation pathways converting captured CO₂ to green materials',
          'Life cycle assessment (LCA) verifying net GHG reduction'
        ],
        metrics: [
          { label: 'Capture Efficiency', value: 'Up to 70%' },
          { label: 'Value Chain Partners', value: '32' },
          { label: 'Transfer Milestones', value: 'Phase 2' }
        ],
        includeNjordScope: false
      },
      {
        id: 'energy-efficiency',
        shortLabel: 'Energy Efficient Technologies',
        title: 'Scaling Adoption of Energy Efficient Technologies',
        summary: 'Integrating the full Njord energy-efficiency scope: vessel screening, ROI-backed solution design, retrofit installation, compliance management, and continuous performance monitoring.',
        description: 'Improving vessel energy efficiency is the fastest, highest-ROI lever available to reduce global warming emissions today. Through our integrated Njord Technology Scope, we turn a fragmented landscape of 15,000+ suppliers and overlapping regulations (FuelEU Maritime, EU ETS, IMO CII) into a structured, supplier-agnostic pathway from screening to fleet-wide savings.',
        image: 'assets/wind-ship.jpg',
        status: 'Njord Scope Integrated',
        highlights: [
          'Supplier-agnostic vessel screening benchmarked by the Efficiency Score (A–E)',
          'Sub-2.5 year ROI business cases for wind propulsion, air lubrication & hydrodynamics',
          'End-to-end retrofit installation & crew operational training',
          'Continuous telemetry monitoring and FuelEU / EU ETS / CII compliance pooling'
        ],
        metrics: [
          { label: 'Average Payback ROI', value: '1.68 yrs' },
          { label: 'Vessels Screened', value: '500+' },
          { label: 'CO₂ Savings Potential', value: '1.1M MT' }
        ],
        includeNjordScope: true
      }
    ],
    njordScope: {
      heading: 'Integrated Energy Efficiency Platform & Advisory Scope',
      subheading: 'Modeled on proven vessel-optimization methodology—cutting fuel consumption, reducing emissions, and maintaining full regulatory compliance across your entire fleet.',
      kpis: [
        { value: '1.68', unit: 'YRS', label: 'Average ROI' },
        { value: '500+', unit: '', label: 'Vessels Worked On' },
        { value: '1.1M', unit: 'MT/CO₂', label: 'Savings Potential' },
        { value: '60+', unit: '', label: 'Technologies in Portfolio' }
      ],
      services: [
        {
          code: '01',
          title: 'Efficiency & Technology Strategy',
          description: 'Centralized fleet- and vessel-level visibility of efficiency baselines, decarbonisation pathways, and achievable fuel savings ranked by ROI.'
        },
        {
          code: '02',
          title: 'Project Feasibility & Solution Design',
          description: 'Detailed engineering & business-case reports quantifying emission reductions, recommended suppliers, yard lead times, and verified quotes.'
        },
        {
          code: '03',
          title: 'Integration & Installation Management',
          description: 'End-to-end retrofit project management, supplier-agnostic sourcing, dry-dock coordination, and onboard crew training for seamless execution.'
        },
        {
          code: '04',
          title: 'Performance Monitoring & Optimization',
          description: 'Continuous real-time vessel telemetry validation ensuring installed energy-saving devices sustain promised fuel and carbon savings.'
        },
        {
          code: '05',
          title: 'Market Entry & Piloting Support',
          description: 'Hands-on accelerator programs validating emerging maritime technologies via virtual pilots and real-world sea trials with shipowners.'
        },
        {
          code: '06',
          title: 'Compliance Management',
          description: 'Proactive fleet alignment across IMO CII, EU ETS, and FuelEU Maritime—including wind reward factor modeling and surplus pooling strategies.'
        }
      ],
      acceleratorStages: [
        {
          stage: 'Stage 01',
          audience: 'Early-Stage Innovators',
          title: 'Technology Validation',
          description: 'De-risk promising concepts through independent performance validation, virtual pilots on real vessel data, and investor-ready business cases.'
        },
        {
          stage: 'Stage 02',
          audience: 'Pilot-Ready Suppliers',
          title: 'Commercial Scaling',
          description: 'Direct introductions to shipowners, structured sea-trial execution, measured savings verification, and co-funding positioning.'
        },
        {
          stage: 'Stage 03',
          audience: 'Scaling Technology Providers',
          title: 'Fleet-Wide Deployment',
          description: 'Strategic go-to-market acceleration converting single-vessel proof points into standardized multi-vessel fleet retrofits.'
        }
      ],
      technologies: [
        { id: 'waps', name: 'Wind-Assisted Propulsion (Rotor Sails)', category: 'Propulsion', fuelSavingPct: 12, roiYears: 3.8, description: 'Harnesses wind energy directly into forward thrust; qualifies for FuelEU Maritime 1%–5% Wind Reward Factors.' },
        { id: 'als', name: 'Air Lubrication System (ALS)', category: 'Hull Efficiency', fuelSavingPct: 7, roiYears: 2.6, description: 'Generates a micro-bubble carpet beneath the hull to lower frictional drag on tankers, bulkers, and carriers.' },
        { id: 'prop', name: 'Propeller Boss Cap Fins & Ducts', category: 'Hydrodynamics', fuelSavingPct: 4.5, roiYears: 1.2, description: 'Improves propeller wake recovery and thrust efficiency with fast installation during routine dry-docking.' },
        { id: 'coatings', name: 'Low-Friction Silicone Hull Coatings', category: 'Hull Efficiency', fuelSavingPct: 6, roiYears: 1.4, description: 'Prevents biofouling buildup and reduces hull resistance across multi-year sailing intervals.' },
        { id: 'voyage', name: 'AI Weather Routing & Voyage Optimization', category: 'Digital & Ops', fuelSavingPct: 5, roiYears: 0.4, description: 'Real-time dynamic routing adjusting speed and course around currents, waves, and just-in-time port arrivals.' },
        { id: 'whr', name: 'Waste Heat Recovery & VFD Pumps', category: 'Engine Room', fuelSavingPct: 4, roiYears: 1.9, description: 'Captures exhaust thermal energy and optimizes auxiliary cooling pump loads to cut main and auxiliary fuel use.' }
      ]
    },
    coreValues: [
      {
        id: 'cv-1',
        number: '01',
        title: 'Sustainability & Environmental Responsibility',
        tagline: 'Protecting Our Planet, Preserving Our Future',
        description: 'We are committed to reducing environmental impact, minimizing carbon emissions, and promoting sustainable energy practices that protect the planet for future generations.'
      },
      {
        id: 'cv-2',
        number: '02',
        title: 'Innovation & Smart Technology',
        tagline: 'Innovating Today for a Cleaner Tomorrow',
        description: 'We embrace cutting-edge technologies, digital transformation, and intelligent energy solutions to improve efficiency, accelerate decarbonization, and create sustainable business opportunities.'
      },
      {
        id: 'cv-3',
        number: '03',
        title: 'Profitability with Purpose',
        tagline: 'Creating Economic Value Through Environmental Progress',
        description: 'We believe environmental sustainability and financial success must go hand in hand. Our solutions aim to deliver measurable environmental benefits while generating long-term economic value for customers, investors, and stakeholders.'
      },
      {
        id: 'cv-4',
        number: '04',
        title: 'Integrity & Transparency',
        tagline: 'Building Trust Through Responsible Business',
        description: 'We uphold the highest standards of honesty, ethical conduct, accountability, and transparency in our business operations, partnerships, and stakeholder relationships.'
      },
      {
        id: 'cv-5',
        number: '05',
        title: 'Excellence & Reliability',
        tagline: 'Delivering Quality, Safety, and Performance',
        description: 'We strive for operational excellence by delivering reliable, safe, efficient, and high-quality energy solutions that consistently meet customer expectations and industry standards.'
      },
      {
        id: 'cv-6',
        number: '06',
        title: 'Collaboration & Global Partnership',
        tagline: 'Connecting People, Technology, and Opportunities',
        description: 'We foster strategic partnerships with maritime organizations, technology innovators, energy companies, investors, and global stakeholders to accelerate sustainable energy transformation.'
      },
      {
        id: 'cv-7',
        number: '07',
        title: 'Customer-Centric Value Creation',
        tagline: 'Empowering Customers Through Sustainable Solutions',
        description: 'We focus on understanding customer needs and delivering practical, cost-effective, and customized energy solutions that enhance operational efficiency, competitiveness, and environmental performance.'
      },
      {
        id: 'cv-8',
        number: '08',
        title: 'Continuous Improvement & Future Readiness',
        tagline: 'Adapting, Improving, and Leading Change',
        description: 'We encourage continuous learning, technological advancement, and adaptability to remain at the forefront of the evolving global energy and maritime industries.'
      }
    ],
    partners: [
      { id: 'p-1', name: 'BlueWave Shipping', tier: 'Strategic Partner', sector: 'Fleet Operator' },
      { id: 'p-2', name: 'Nordic Port Alliance', tier: 'Strategic Partner', sector: 'Port Authority' },
      { id: 'p-3', name: 'EquiMarine Energy', tier: 'Impact Partner', sector: 'Clean Fuels' },
      { id: 'p-4', name: 'VeriClass Maritime', tier: 'Knowledge Partner', sector: 'Classification' },
      { id: 'p-5', name: 'Oceanic Capital Group', tier: 'Enabling Partner', sector: 'Green Finance' },
      { id: 'p-6', name: 'WindCore Systems', tier: 'Impact Partner', sector: 'WAPS OEM' },
      { id: 'p-7', name: 'GreenHarbour Logistics', tier: 'Coalition Partner', sector: 'Supply Chain' },
      { id: 'p-8', name: 'AeroHydro Research', tier: 'Knowledge Partner', sector: 'R&D Institute' }
    ],
    testimonials: [
      {
        id: 't-1',
        quote: 'By pairing rigorous decarbonisation pilots with commercially disciplined energy-efficiency retrofits, the team cut our fleet fuel intensity while achieving payback ahead of schedule.',
        author: 'Henrik Lindholm',
        role: 'Technical Director, BlueWave Shipping'
      },
      {
        id: 't-2',
        quote: 'Their neutral platform and supplier-agnostic technology screening removed years of uncertainty around FuelEU Maritime and EU ETS readiness.',
        author: 'Ananya Deshmukh',
        role: 'Head of Sustainability, Oceanic Capital Group'
      }
    ],
    posts: [
      {
        id: 'post-1',
        title: 'Wind-Assisted Propulsion Achieves 14% Verified Fuel Savings on Product Tanker Route',
        category: 'Case Study',
        date: '14 Dec 2026',
        status: 'Published',
        image: 'assets/wind-ship.jpg',
        excerpt: 'A six-month telemetry pilot demonstrates sub-4-year payback alongside FuelEU Maritime wind reward surplus generation.',
        body: 'Working alongside fleet technical managers and independent verifiers, our energy efficiency engineering team installed and calibrated cylindrical rotor sails on a 50,000 DWT product tanker. Continuous sensor monitoring across North Atlantic and Indo-Pacific legs confirmed an average 14.2% reduction in main-engine fuel consumption under favorable crosswind corridors—significantly boosting both CII rating and FuelEU compliance margin.'
      },
      {
        id: 'post-2',
        title: 'End-to-End Onboard Carbon Capture & LCO₂ Offloading Blueprint Released',
        category: 'Pilot Report',
        date: '02 Dec 2026',
        status: 'Published',
        image: 'assets/carbon-capture.jpg',
        excerpt: 'Key engineering findings from ship-to-ship liquefied CO₂ transfer trials feeding circular green building materials.',
        body: 'Our Phase 1 technical report outlines standardized manifold protocols, port safety exclusion zones, and commercial custody frameworks for offloading shipboard-captured CO₂. Partnering with industrial off-takers, captured carbon was successfully mineralized into low-carbon calcium carbonate feedstock.'
      },
      {
        id: 'post-3',
        title: 'Smart Port Bunkering Hub Readiness Guide for Zero-Carbon Ammonia',
        category: 'Insights',
        date: '19 Nov 2026',
        status: 'Published',
        image: 'assets/green-port.jpg',
        excerpt: 'Operational guidelines enabling safe port transfer windows, emergency response drills, and crew certification.',
        body: 'As dual-fuel ammonia vessels enter global orderbooks, ports require harmonized operational standards. This guide summarizes dispersion modeling, simultaneous operations (SIMOPS) zones, and training benchmarks developed collaboratively with harbor authorities, OEMs, and energy producers.'
      }
    ],
    media: [
      { id: 'm-1', name: 'Hero Ocean Vessel', url: 'assets/hero-vessel.jpg', type: 'Built-in' },
      { id: 'm-2', name: 'Wind Propulsion Ship', url: 'assets/wind-ship.jpg', type: 'Built-in' },
      { id: 'm-3', name: 'Green Energy Smart Port', url: 'assets/green-port.jpg', type: 'Built-in' },
      { id: 'm-4', name: 'Onboard Carbon Capture Deck', url: 'assets/carbon-capture.jpg', type: 'Built-in' }
    ],
    settings: {
      email: 'partnerships@marishorizon.org',
      phone: '+65 6123 4567',
      address: 'Maritime Innovation Tower, Harbourfront, Global Ocean Hub',
      linkedinUrl: 'https://linkedin.com',
      twitterUrl: 'https://x.com',
      footerAbout: 'Advancing smart ocean energy solutions, real-world decarbonisation pilots, and high-ROI energy efficiency technologies for a cleaner, carbon-neutral maritime future.',
      copyright: '© 2026 Maris Horizon. All rights reserved.'
    }
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadCMSData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_CMS_DATA);
      const parsed = JSON.parse(raw);
      return deepMerge(clone(DEFAULT_CMS_DATA), parsed);
    } catch (e) {
      console.warn('CMS storage read failed, using defaults:', e);
      return clone(DEFAULT_CMS_DATA);
    }
  }

  function deepMerge(target, source) {
    if (typeof source !== 'object' || source === null) return target;
    Object.keys(source).forEach((key) => {
      const sVal = source[key];
      const tVal = target[key];
      if (Array.isArray(sVal)) {
        target[key] = sVal;
      } else if (typeof sVal === 'object' && sVal !== null && typeof tVal === 'object' && tVal !== null && !Array.isArray(tVal)) {
        target[key] = deepMerge(Object.assign({}, tVal), sVal);
      } else {
        target[key] = sVal;
      }
    });
    return target;
  }

  function saveCMSData(data) {
    data.meta = data.meta || {};
    data.meta.lastUpdated = new Date().toISOString();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    // Trigger custom event for same-tab listeners
    window.dispatchEvent(new CustomEvent('maris-cms-updated', { detail: data }));
    return data;
  }

  function resetCMSData() {
    localStorage.removeItem(STORAGE_KEY);
    const fresh = clone(DEFAULT_CMS_DATA);
    window.dispatchEvent(new CustomEvent('maris-cms-updated', { detail: fresh }));
    return fresh;
  }

  function loadInquiries() {
    try {
      const raw = localStorage.getItem(INQUIRIES_KEY);
      if (!raw) {
        return [
          {
            id: 'inq-seed-1',
            type: 'Vessel Assessment',
            name: 'Capt. Anders Berg',
            organization: 'FjordLine Bulk Carriers',
            email: 'a.berg@fjordline.example',
            message: 'Requesting Njord Technology Screening for 6 Handysize bulk carriers ahead of FuelEU 2027 compliance.',
            date: new Date(Date.now() - 86400000 * 2).toISOString(),
            status: 'New'
          },
          {
            id: 'inq-seed-2',
            type: 'Strategic Partnership',
            name: 'Priya Menon',
            organization: 'Coastal Renewables Fund',
            email: 'pmenon@coastalrenew.example',
            message: 'Interested in co-funding wind-assisted propulsion pilots across Asian trade corridors.',
            date: new Date(Date.now() - 86400000 * 5).toISOString(),
            status: 'Reviewed'
          }
        ];
      }
      return JSON.parse(raw);
    } catch (e) {
      return [];
    }
  }

  function saveInquiry(inquiry) {
    const list = loadInquiries();
    const record = Object.assign({
      id: 'inq-' + Date.now(),
      date: new Date().toISOString(),
      status: 'New'
    }, inquiry);
    list.unshift(record);
    localStorage.setItem(INQUIRIES_KEY, JSON.stringify(list));
    return record;
  }

  function updateInquiries(list) {
    localStorage.setItem(INQUIRIES_KEY, JSON.stringify(list));
  }

  function applyThemeVariables(theme) {
    if (!theme) return;
    const root = document.documentElement;
    if (theme.primaryNavy) root.style.setProperty('--navy', theme.primaryNavy);
    if (theme.secondaryTeal) root.style.setProperty('--teal-dark', theme.secondaryTeal);
    if (theme.accentEmerald) root.style.setProperty('--accent', theme.accentEmerald);
    if (theme.accentGold) root.style.setProperty('--gold', theme.accentGold);
    if (theme.surfaceLight) root.style.setProperty('--surface', theme.surfaceLight);
  }

  global.MarisCMS = {
    STORAGE_KEY,
    INQUIRIES_KEY,
    DEFAULT_CMS_DATA: clone(DEFAULT_CMS_DATA),
    loadCMSData,
    saveCMSData,
    resetCMSData,
    loadInquiries,
    saveInquiry,
    updateInquiries,
    applyThemeVariables,
    clone
  };
})(window);
