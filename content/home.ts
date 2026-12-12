import { samplePlaceholders } from '@/content/placeholders';

export type ReassuranceIconName = 'phone' | 'insurance' | 'assessment';

export type MarqueeIconName =
  | 'emergency'
  | 'insurance'
  | 'assessment'
  | 'moisture'
  | 'certified'
  | 'licensed';

export interface ReassuranceItem {
  id: ReassuranceIconName;
  label: string;
  href?: string;
}

export interface TrustMarqueeItem {
  id: MarqueeIconName;
  label: string;
  href: string;
}

export const homeContent = {
  hero: {
    eyebrow: '24/7 EMERGENCY WATER DAMAGE RESTORATION',
    h1: 'Water in your home? Call now. We stop the damage fast.',
    subtext:
      'Emergency extraction, structural drying and insurance paperwork, handled by one team.',
    callPrefix: 'Call 24/7:',
    onlineLabel: 'Get help online',
    onlineHref: '/request-help',
    firstHourLabel: 'What to do in the first hour',
    firstHourHref: '/emergency',
    videoLabel: 'DryPoint Restoration emergency water damage response footage',
    scrollCueLabel: 'Scroll to service highlights',
    reassurance: [
      { id: 'phone', label: 'Phone answered 24/7' },
      { id: 'insurance', label: 'Insurance claim support' },
      {
        id: 'assessment',
        label: 'Free damage assessment',
        href: '/request-help#book',
      },
    ] satisfies ReassuranceItem[],
  },
  trustMarquee: {
    ariaLabel: 'Core restoration highlights',
    items: [
      {
        id: 'emergency',
        label: '24/7 emergency response',
        href: '/emergency',
      },
      {
        id: 'insurance',
        label: 'Insurance claim support',
        href: '/insurance-claims',
      },
      {
        id: 'assessment',
        label: 'Free damage assessment',
        href: '/request-help#book',
      },
      {
        id: 'moisture',
        label: 'Moisture mapping & documentation',
        href: '/process',
      },
      {
        id: 'certified',
        label: samplePlaceholders.certifiedTechnicians,
        href: '/about',
      },
      {
        id: 'licensed',
        label: samplePlaceholders.licensedAndInsured,
        href: '/about',
      },
    ] satisfies TrustMarqueeItem[],
  },
  about: {
    sectionAriaLabel: 'About us stacking presentation',
    progressAriaLabel: 'Card navigation progress',
    jumpToCardPrefix: 'Jump to card',
    jumpToCardSeparator: 'of',
    intro: {
      eyebrow: 'About Us',
      heading: 'When water strikes, speed and a clear plan matter most.',
      scrollPrompt: 'Scroll to explore',
    },
    cards: [
      {
        eyebrow: 'Who We Are',
        title: 'Restoration specialists, on call 24/7',
        text: 'A local team that arrives with the equipment to stop the water and start drying on the first visit.',
        alt: 'DryPoint Restoration technicians preparing emergency water extraction equipment',
      },
      {
        eyebrow: 'What We Do',
        title: 'Stop it. Dry it. Restore it.',
        text: 'Extraction, structural drying, moisture mapping and repairs, managed as one job.',
        alt: 'Commercial air movers and dehumidifiers drying an affected residential room',
      },
      {
        eyebrow: 'How We Work',
        title: 'Every step documented',
        text: 'Moisture readings and photos recorded at each stage, ready for your insurance claim.',
        alt: 'Technician recording structural moisture readings for insurance documentation',
      },
      {
        eyebrow: 'Our Promise',
        title: 'Clear updates, no surprises',
        text: 'One point of contact and plain-language updates from the first call to the final walkthrough.',
        alt: 'Restoration project lead reviewing completed drying documentation with a homeowner',
      },
    ],
    outro: {
      heading: 'Need help right now?',
      callLabel: 'Call 24/7',
      onlineLabel: 'Request help online',
      onlineHref: '/request-help',
    },
  },
  services: {
    eyebrow: 'WHAT WE DO',
    heading: 'Everything after the water stops, handled by one team.',
    intro:
      'From first extraction to moisture logs and reconstruction, one crew keeps your property moving back to dry.',
    featuredBadge: 'Available 24/7',
    featuredCallLabel: 'Call now',
    featuredLinkLabel: 'Emergency response details',
    cardActionLabel: 'Learn more',
    cards: [
      {
        id: 'emergency-extraction',
        icon: 'droplet',
        featured: true,
        title: 'Emergency water extraction',
        summary:
          'Fast removal of standing water to stop the damage spreading.',
        bullets: [
          'Truck-mounted and portable extractors',
          'Wet material removal',
          '24/7 dispatch',
        ],
        href: '/emergency',
      },
      {
        id: 'structural-drying',
        icon: 'dehumidifier',
        featured: false,
        title: 'Structural drying & dehumidification',
        summary:
          'Controlled drying to bring walls, floors and subfloors back to dry standards.',
        bullets: [
          'Air movers and dehumidifiers',
          'Daily moisture checks',
          'Drying goals documented',
        ],
        href: '/services',
      },
      {
        id: 'moisture-mapping',
        icon: 'moisture-gauge',
        featured: false,
        title: 'Moisture mapping & documentation',
        summary:
          'Readings, thermal images and photos organised for your insurer.',
        bullets: [
          'Moisture maps of affected areas',
          'Photo and note log per visit',
          'Reports ready for claims',
        ],
        href: '/process',
      },
      {
        id: 'mold-control',
        icon: 'mold-shield',
        featured: false,
        title: 'Mold & contamination control',
        summary:
          'Containment and cleanup when water has been present too long.',
        bullets: [
          'Containment and air filtration',
          'Safe removal of affected materials',
          'Post-work verification',
        ],
        href: '/services/mold-after-water-damage',
      },
      {
        id: 'contents-packout',
        icon: 'pack-out',
        featured: false,
        title: 'Contents cleaning & pack-out',
        summary:
          'Careful handling of furniture, electronics and belongings.',
        bullets: [
          'Inventory and photos',
          'Cleaning and drying',
          'Secure storage and return',
        ],
        href: '/services',
      },
      {
        id: 'repairs-reconstruction',
        icon: 'house-hammer',
        featured: false,
        title: 'Repairs & reconstruction',
        summary:
          'From drywall and flooring to a full rebuild, under one project plan.',
        bullets: [
          'Drywall, paint, flooring',
          'Cabinetry and trim',
          'Final walkthrough',
        ],
        href: '/services',
      },
    ],
    insuranceBand: {
      heading: 'Insurance claim support',
      text: 'We document the damage and work with your insurance company so the claim moves faster.',
      ctaLabel: 'How claims work',
      ctaHref: '/insurance-claims',
    },
  },
  processIntro: {
    eyebrow: 'OUR PROCESS',
    heading:
      'Every job documented, from the first call to the final walkthrough.',
    subtext:
      'Moisture readings, photos and daily updates, so you and your insurer always know where things stand.',
  },
  videoBand: {
    heading: 'From the first call to a dry home.',
    ctaLabel: 'See what happens when you call',
    ctaHref: '#process',
    videoLabel:
      'Water damage restoration technicians documenting and drying a residential property',
  },
  damageRing: {
    sectionAriaLabel: 'Types of water damage we handle',
    eyebrow: 'WHAT WE HANDLE',
    heading: 'Every kind of water damage, one emergency number.',
    allServicesLabel: 'All services',
    allServicesHref: '/services',
    centerBadgeLabel: '24/7 emergency',
    emergencyMetaLabel: 'Emergency response available',
    scheduledMetaPrefix: 'Scheduled inspection - about',
    scheduledMetaSuffix: 'min',
    helpButtonLabel: 'Get help with this',
    detailsLinkLabel: 'Details',
    prevAriaLabel: 'Previous water damage type',
    nextAriaLabel: 'Next water damage type',
    playAriaLabel: 'Resume ring rotation',
    pauseAriaLabel: 'Pause ring rotation',
    playLabel: 'Play',
    pauseLabel: 'Pause',
    dotAriaPrefix: 'Show',
    controlsHint: 'Drag, use arrows, or select a dot to inspect each damage type',
    fallbackServices: [
      {
        slug: 'burst-pipe-damage',
        name: 'Burst pipes & plumbing leaks',
        description:
          'Fast extraction and cavity drying after sudden supply-line or fitting failures.',
        is_emergency: true,
        inspection_minutes: 30,
        sort_order: 1,
      },
      {
        slug: 'flood-storm-damage',
        name: 'Flood & storm water damage',
        description:
          'Standing water removal, containment and sanitization after severe weather.',
        is_emergency: true,
        inspection_minutes: 45,
        sort_order: 2,
      },
      {
        slug: 'sewage-backup-cleanup',
        name: 'Sewage backup cleanup',
        description:
          'Safe containment, contaminated material removal and thorough disinfection.',
        is_emergency: true,
        inspection_minutes: 45,
        sort_order: 3,
      },
      {
        slug: 'appliance-leak-damage',
        name: 'Appliance & water heater leaks',
        description:
          'Targeted drying under cabinets, flooring and utility rooms after leaks.',
        is_emergency: true,
        inspection_minutes: 30,
        sort_order: 4,
      },
      {
        slug: 'roof-ceiling-leak-damage',
        name: 'Roof & ceiling leaks',
        description:
          'Upper-level moisture mapping, drywall stabilization and attic drying.',
        is_emergency: false,
        inspection_minutes: 45,
        sort_order: 5,
      },
      {
        slug: 'basement-flooding',
        name: 'Basement & crawlspace flooding',
        description:
          'High-capacity pumping, subfloor drying and humidity control below grade.',
        is_emergency: true,
        inspection_minutes: 45,
        sort_order: 6,
      },
      {
        slug: 'mold-after-water-damage',
        name: 'Mold after water damage',
        description:
          'Containment, air filtration and safe remediation when moisture lingers.',
        is_emergency: false,
        inspection_minutes: 60,
        sort_order: 7,
      },
      {
        slug: 'commercial-water-damage',
        name: 'Commercial water damage',
        description:
          'Scalable mitigation and insurer-ready logs for offices and multi-unit buildings.',
        is_emergency: true,
        inspection_minutes: 45,
        sort_order: 8,
      },
    ],
  },
  processSteps: {
    eyebrow: 'HOW IT WORKS',
    heading: 'What happens when you call.',
    steps: [
      {
        number: '01',
        icon: 'phone',
        title: 'You call or message us',
        description:
          'Your call is answered around the clock and we collect the key details.',
        chip: 'Right away',
      },
      {
        number: '02',
        icon: 'truck',
        title: 'We assess and dispatch',
        description:
          'We confirm the situation and send a team with the right equipment.',
        chip: 'As soon as possible',
      },
      {
        number: '03',
        icon: 'droplet',
        title: 'We stop the damage',
        description:
          'Water is stopped and removed, and affected areas are protected.',
        chip: 'First visit',
      },
      {
        number: '04',
        icon: 'gauge',
        title: 'We dry and document',
        description:
          'Drying equipment goes in; moisture readings and photos are recorded.',
        chip: 'Typically several days',
      },
      {
        number: '05',
        icon: 'document',
        title: 'We handle the paperwork',
        description:
          'Documentation is organised for your insurance company.',
        chip: 'During the job',
      },
      {
        number: '06',
        icon: 'house-check',
        title: 'We restore and walk through',
        description:
          'Repairs are completed and we check everything with you.',
        chip: 'After drying',
      },
    ],
  },
  trustInsurance: {
    eyebrow: 'INSURANCE & DOCUMENTATION',
    heading: 'Insurance claims, made simpler.',
    intro:
      'Clean, consistent records help prevent back-and-forth delays while your property is being dried and restored.',
    checks: [
      'Damage documented with photos and moisture readings',
      'Itemised reports for your adjuster',
      'Clear updates during the job',
      'One point of contact',
    ],
    ctaLabel: 'How claims work',
    ctaHref: '/insurance-claims',
  },
  faq: {
    eyebrow: 'COMMON QUESTIONS',
    heading: 'Clear answers when water is on the floor.',
    intro:
      'Plain-language answers on what to do first, drying timeframes, insurance documentation, and commercial support.',
    bookCtaPrompt: 'Ready for an on-site moisture check?',
    bookCtaLabel: 'Book a free inspection',
    bookCtaHref: '/request-help#book',
    items: [
      {
        question: 'What should I do first?',
        answer:
          'Stay safe first. Shut off the water source if you can reach the valve safely, avoid standing water near electrical outlets or appliances, move valuables out of wet areas if safe to do so, and call us so we can start dispatch.',
      },
      {
        question: 'How fast can you arrive?',
        answer:
          'We dispatch as soon as you call. Exact arrival time depends on your location, traffic, and local weather conditions, and our emergency phone line is answered 24/7.',
      },
      {
        question: 'Do you work with insurance companies?',
        answer:
          'Yes. We record before-and-after photos, moisture readings, and itemised scope notes so you and your insurance adjuster have clear documentation throughout the job.',
      },
      {
        question: 'How long does drying take?',
        answer:
          'Structural drying typically takes several days, depending on the building materials involved, ambient humidity, and the extent of the water intrusion.',
      },
      {
        question: 'Is mold a risk?',
        answer:
          'Mold can begin to develop if building materials stay wet, which is why prompt water extraction, airflow, and controlled dehumidification matter.',
      },
      {
        question: 'What does it cost?',
        answer:
          'Cost depends on the source of the water, affected square footage, and required materials removal or drying. We provide a free initial assessment and a written estimate before restoration work proceeds.',
      },
      {
        question: 'Can you handle sewage backups?',
        answer:
          'Yes. Sewage backups require containment, safe removal of affected porous materials, and thorough cleaning and sanitization of impacted surfaces.',
      },
      {
        question: 'Do you serve commercial properties?',
        answer:
          'Yes. We work with property managers, offices, retail spaces, and multi-unit buildings to isolate affected zones, coordinate access, and share structured progress updates.',
      },
    ],
  },
  finalCta: {
    heading: "Water damage? Don't wait.",
    subtext:
      'Speak directly with our 24/7 dispatch line or send your property details online for a prompt callback.',
    callPrefix: 'Call 24/7:',
    onlineLabel: 'Request help online',
    onlineHref: '/request-help',
  },
} as const;

export type HomeServiceIcon =
  (typeof homeContent.services.cards)[number]['icon'];

export type ProcessStepIcon =
  (typeof homeContent.processSteps.steps)[number]['icon'];
