export interface StubPageCopy {
  slug: string;
  metaTitle: string;
  metaDescription: string;
  breadcrumbLabel: string;
  h1: string;
  intro: string;
}

export interface ServiceStubItem {
  slug: string;
  title: string;
  summary: string;
  intro: string;
}

export interface BlogStubItem {
  slug: string;
  title: string;
  category: string;
  summary: string;
  intro: string;
}

export const sharedPageContent = {
  homeBreadcrumb: 'Home',
  breadcrumbAriaLabel: 'Breadcrumb',
  ctaBand: {
    heading: 'Water damage? Call 24/7 or request help online.',
    description:
      'Speak directly with our dispatch team for urgent extraction or submit property details online for a prompt callback.',
    callLabel: 'Call 24/7',
    onlineLabel: 'Get help online',
    secondaryLabel: 'Emergency guide',
    secondaryHref: '/emergency',
    alternateSecondaryLabel: 'Contact office',
    alternateSecondaryHref: '/contact',
  },
  homePlaceholder: {
    h1: '24/7 Emergency Water Damage Restoration',
    intro:
      'Rapid water extraction, structural drying, and clear insurance documentation for homeowners, property managers, and adjusters across the Greater Houston area.',
    primaryOnlineLabel: 'Get help online',
    secondaryLabel: 'Explore services',
    secondaryHref: '/services',
  },
  servicesSection: {
    listHeading: 'Core restoration services',
    viewDetailsLabel: 'View service details',
    backLabel: 'All services',
  },
  blogSection: {
    listHeading: 'Restoration guides and resources',
    readGuideLabel: 'Read guide',
    backLabel: 'All guides',
  },
} as const;

export const stubPages: Record<string, StubPageCopy> = {
  services: {
    slug: 'services',
    metaTitle: 'Water Damage Restoration Services',
    metaDescription:
      'Emergency water extraction, structural drying, flood cleanup, and commercial water mitigation services.',
    breadcrumbLabel: 'Services',
    h1: 'Water Damage Restoration Services',
    intro:
      'DryPoint Restoration handles residential and commercial water intrusion from initial extraction through verified structural drying and insurer-ready documentation.',
  },
  emergency: {
    slug: 'emergency',
    metaTitle: '24/7 Emergency Water Damage Response',
    metaDescription:
      'Immediate dispatch and practical safety steps for active leaks, burst pipes, and indoor flooding.',
    breadcrumbLabel: 'Emergency',
    h1: '24/7 Emergency Water Damage Response',
    intro:
      'When water is actively entering a home or commercial unit, fast containment limits structural swelling and secondary damage. Call our emergency line for direct dispatch.',
  },
  'request-help': {
    slug: 'request-help',
    metaTitle: 'Request Help Online',
    metaDescription:
      'Submit your property address, water source, and contact preferences for rapid restoration dispatch.',
    breadcrumbLabel: 'Request Help',
    h1: 'Request Water Restoration Help Online',
    intro:
      'Share the location, source of water, and best way to reach you. For active flooding or electrical hazards, call our 24/7 emergency line immediately.',
  },
  'insurance-claims': {
    slug: 'insurance-claims',
    metaTitle: 'Insurance Claims & Adjuster Support',
    metaDescription:
      'Structured moisture logs, photo documentation, and direct coordination for homeowners and insurance adjusters.',
    breadcrumbLabel: 'Insurance Claims',
    h1: 'Insurance Claims & Adjuster Coordination',
    intro:
      'We document every stage of mitigation with clear moisture readings, drying logs, and itemized scope notes to keep homeowners, property managers, and adjusters aligned.',
  },
  process: {
    slug: 'process',
    metaTitle: 'Our Restoration Process',
    metaDescription:
      'Step-by-step overview of inspection, water extraction, structural drying, sanitization, and final verification.',
    breadcrumbLabel: 'Process',
    h1: 'Our Water Damage Restoration Process',
    intro:
      'From initial safety assessment and standing-water removal to daily psychrometric monitoring, every mitigation project follows a clear, documented sequence.',
  },
  'service-areas': {
    slug: 'service-areas',
    metaTitle: 'Service Areas',
    metaDescription:
      '24/7 water damage restoration coverage across the Greater Houston area.',
    breadcrumbLabel: 'Service Areas',
    h1: 'Water Restoration Service Areas',
    intro:
      'Our mobile response units serve residential homes, multi-family properties, and commercial facilities across the Greater Houston area.',
  },
  about: {
    slug: 'about',
    metaTitle: 'About DryPoint Restoration',
    metaDescription:
      'Learn about DryPoint Restoration, our mitigation standards, and how we support property owners and adjusters.',
    breadcrumbLabel: 'About',
    h1: 'About DryPoint Restoration',
    intro:
      'DryPoint Restoration focuses on calm communication, disciplined moisture verification, and transparent documentation during high-stress water loss events.',
  },
  faq: {
    slug: 'faq',
    metaTitle: 'Frequently Asked Questions',
    metaDescription:
      'Answers to common questions about emergency response, drying timelines, and working with property insurance.',
    breadcrumbLabel: 'FAQ',
    h1: 'Water Damage Restoration FAQ',
    intro:
      'Straightforward answers for homeowners, facility managers, and insurance adjusters navigating water extraction, structural drying, and claim documentation.',
  },
  blog: {
    slug: 'blog',
    metaTitle: 'Guides & Blog',
    metaDescription:
      'Practical guides on shutting off water, documenting damage for insurance, and preventing secondary moisture issues.',
    breadcrumbLabel: 'Blog',
    h1: 'Water Damage Guides & Resources',
    intro:
      'Actionable checklists and plain-language guidance to help you protect your property before and during water mitigation.',
  },
  contact: {
    slug: 'contact',
    metaTitle: 'Contact DryPoint Restoration',
    metaDescription:
      'Reach our 24/7 dispatch line, office email, or request a callback for residential and commercial water damage.',
    breadcrumbLabel: 'Contact',
    h1: 'Contact DryPoint Restoration',
    intro:
      'Call our 24/7 emergency line for immediate dispatch, or send non-urgent property and adjuster inquiries to our Houston office team.',
  },
  privacy: {
    slug: 'privacy',
    metaTitle: 'Privacy Policy',
    metaDescription:
      'How DryPoint Restoration handles contact inquiries, service requests, and property documentation.',
    breadcrumbLabel: 'Privacy Policy',
    h1: 'Privacy Policy',
    intro:
      'This sample privacy policy outlines how inquiry details, property photos, and dispatch records are collected and safeguarded on this site.',
  },
  terms: {
    slug: 'terms',
    metaTitle: 'Terms of Service',
    metaDescription:
      'Sample website terms of service and disclaimers for DryPoint Restoration.',
    breadcrumbLabel: 'Terms of Service',
    h1: 'Terms of Service',
    intro:
      'These sample terms govern the use of this website and explain that emergency restoration scopes are confirmed on site before work begins.',
  },
};

export const serviceStubs: ServiceStubItem[] = [
  {
    slug: 'water-extraction',
    title: 'Emergency Water Extraction',
    summary:
      'Rapid standing-water removal from floors, basements, and crawl spaces using truck-mounted and portable extraction units.',
    intro:
      'Fast physical extraction removes bulk water before it wicks deeper into framing, subfloors, and cabinetry, shortening the overall drying phase.',
  },
  {
    slug: 'structural-drying',
    title: 'Structural Drying & Dehumidification',
    summary:
      'Controlled airflow and commercial dehumidification tracked with daily moisture meter readings.',
    intro:
      'We monitor ambient humidity and material moisture targets across drywall, framing, and subfloors until affected assemblies reach dry standard.',
  },
  {
    slug: 'burst-pipe-cleanup',
    title: 'Burst Pipe & Supply Line Cleanup',
    summary:
      'Containment, water removal, and cavity drying after supply line, appliance, or overhead pipe failures.',
    intro:
      'Clean-water pipe failures can travel quickly across ceilings and wall cavities. Our crews map hidden moisture pockets and stabilize affected rooms.',
  },
  {
    slug: 'flood-mitigation',
    title: 'Storm & Flood Cleanup',
    summary:
      'Debris clearance, extraction, and antimicrobial surface treatment after severe weather intrusion.',
    intro:
      'Exterior storm water carries contaminants that require disciplined containment, affected material removal, and thorough sanitization before rebuilding.',
  },
  {
    slug: 'mold-after-water-damage',
    title: 'Mold after water damage',
    summary:
      'Containment, HEPA air filtration, safe removal of affected materials, and post-work verification when water has lingered.',
    intro:
      'When moisture stays trapped behind walls or under flooring, rapid containment and controlled remediation protect indoor air quality and prepare the space for safe rebuilding.',
  },
  {
    slug: 'burst-pipe-damage',
    title: 'Burst pipes & plumbing leaks',
    summary:
      'Immediate shutoff coordination, extraction, and cavity drying after sudden pipe or fitting failures.',
    intro:
      'Pressurized supply-line leaks spread quickly across floors, ceilings, and wall cavities. We extract standing water and map hidden moisture on the first visit.',
  },
  {
    slug: 'flood-storm-damage',
    title: 'Flood & storm water damage',
    summary:
      'Bulk water removal, containment, and antimicrobial sanitization following heavy rain or storm intrusion.',
    intro:
      'Storm water intrusion requires fast extraction, debris clearance, affected material removal, and documented structural drying before repairs begin.',
  },
  {
    slug: 'sewage-backup-cleanup',
    title: 'Sewage backup cleanup',
    summary:
      'Safe containment, contaminated material removal, and thorough disinfection for category-three water backups.',
    intro:
      'Sewage backups pose immediate health hazards. Our crews isolate affected zones, remove unsalvageable porous materials, and sanitize structural surfaces.',
  },
  {
    slug: 'appliance-leak-damage',
    title: 'Appliance & water heater leaks',
    summary:
      'Targeted extraction and drying under cabinetry, subfloors, and utility rooms after appliance failures.',
    intro:
      'Slow or sudden leaks from water heaters, washers, and dishwashers soak subfloors and toe-kicks out of sight. We locate trapped moisture and dry assemblies thoroughly.',
  },
  {
    slug: 'roof-ceiling-leak-damage',
    title: 'Roof & ceiling leaks',
    summary:
      'Upper-level moisture mapping, drywall stabilization, and attic dehumidification after overhead leaks.',
    intro:
      'Water entering through roof decking or upstairs plumbing pools above ceilings and insulation. We stabilize wet drywall and dry framing before staining or sagging worsens.',
  },
  {
    slug: 'basement-flooding',
    title: 'Basement & crawlspace flooding',
    summary:
      'High-capacity pumping, structural drying, and humidity control for below-grade spaces.',
    intro:
      'Standing water in basements and crawlspaces drives high humidity upward into living spaces. We pump out bulk water and run controlled dehumidification until dry targets are met.',
  },
  {
    slug: 'commercial-water-damage',
    title: 'Commercial water damage',
    summary:
      'Scalable mitigation and insurer-ready documentation for offices, retail suites, and multi-unit properties.',
    intro:
      'We coordinate directly with property managers and building engineers to isolate affected areas, limit downtime, and keep stakeholders updated with daily moisture logs.',
  },
  {
    slug: 'commercial-water-loss',
    title: 'Commercial & Multi-Family Mitigation',
    summary:
      'Scalable mitigation and clear documentation for property managers, offices, and retail spaces.',
    intro:
      'We coordinate directly with property managers and building engineers to isolate affected zones, protect unaffected suites, and provide structured progress updates.',
  },
];

export const blogStubs: BlogStubItem[] = [
  {
    slug: 'first-steps-after-a-burst-pipe',
    title: 'First Steps to Take After a Burst Pipe',
    category: 'Emergency Preparedness',
    summary:
      'A plain-language safety checklist for shutting off main water, checking electrical hazards, and protecting valuables.',
    intro:
      'Knowing how to shut off your main water valve and isolate affected electrical circuits can substantially reduce water damage while waiting for mitigation crews.',
  },
  {
    slug: 'documenting-water-damage-for-insurance',
    title: 'How to Document Water Damage for an Insurance Claim',
    category: 'Insurance Guidance',
    summary:
      'What photos, notes, and receipts help adjusters review residential and commercial water losses smoothly.',
    intro:
      'Clear wide-angle and close-up photos taken before cleanup starts, paired with daily mitigation moisture logs, help prevent delays during claim review.',
  },
  {
    slug: 'commercial-water-loss-checklist',
    title: 'Property Manager Checklist for Multi-Unit Water Leaks',
    category: 'Property Management',
    summary:
      'Practical steps for tenant communication, multi-floor moisture inspection, and vendor coordination.',
    intro:
      'When a leak impacts stacked residential or office units, coordinated access and moisture mapping across adjacent walls are essential to prevent recurring issues.',
  },
];

export function getServiceStubBySlug(slug: string): ServiceStubItem | undefined {
  return serviceStubs.find((item) => item.slug === slug);
}

export function getBlogStubBySlug(slug: string): BlogStubItem | undefined {
  return blogStubs.find((item) => item.slug === slug);
}
