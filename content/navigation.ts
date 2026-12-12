export interface NavLinkItem {
  label: string;
  href: string;
  matchPrefix?: string;
}

export const navigationContent = {
  skipToContent: 'Skip to main content',
  homeLinkAriaLabel: 'DryPoint Restoration home',
  primaryNavAriaLabel: 'Primary navigation',
  brandFallback: {
    primary: 'DRYPOINT',
    separator: '/',
    secondary: 'RESTORATION',
  },
  emergencyStrip: {
    prefix: 'Active water damage? Call 24/7:',
    ariaPrefix: 'Emergency 24/7 phone line:',
  },
  mainNav: [
    { label: 'Services', href: '/services', matchPrefix: '/services' },
    { label: 'Process', href: '/process', matchPrefix: '/process' },
    { label: 'Insurance', href: '/insurance-claims', matchPrefix: '/insurance-claims' },
    { label: 'Areas', href: '/service-areas', matchPrefix: '/service-areas' },
    { label: 'About', href: '/about', matchPrefix: '/about' },
    { label: 'Contact', href: '/contact', matchPrefix: '/contact' },
  ] satisfies NavLinkItem[],
  headerCtas: {
    callLabel: 'Call 24/7',
    onlineLabel: 'Get help online',
    onlineHref: '/request-help',
  },
  mobileMenu: {
    openLabel: 'Open navigation menu',
    closeLabel: 'Close navigation menu',
    navAriaLabel: 'Mobile navigation',
  },
  mobileBar: {
    ariaLabel: 'Quick emergency contact actions',
    callLabel: 'Call now',
    messageLabel: 'Message us',
    whatsappPrefill:
      'Hello DryPoint Restoration, I need help with water damage.',
  },
  footer: {
    emergencyLineLabel: 'Emergency line: 24/7',
    serviceAreaLabel: 'Service area',
    phoneLabel: 'Phone',
    emailLabel: 'Email',
    addressLabel: 'Address',
    columns: {
      servicesHeading: 'Restoration',
      companyHeading: 'Company',
      legalHeading: 'Legal & Help',
    },
    servicesLinks: [
      { label: 'All Services', href: '/services' },
      { label: '24/7 Emergency Response', href: '/emergency' },
      { label: 'Request Help Online', href: '/request-help' },
      { label: 'Insurance Claims', href: '/insurance-claims' },
      { label: 'Our Process', href: '/process' },
    ] satisfies NavLinkItem[],
    companyLinks: [
      { label: 'Service Areas', href: '/service-areas' },
      { label: 'About Us', href: '/about' },
      { label: 'FAQ', href: '/faq' },
      { label: 'Guides & Blog', href: '/blog' },
      { label: 'Contact', href: '/contact' },
    ] satisfies NavLinkItem[],
    legalLinks: [
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms of Service', href: '/terms' },
    ] satisfies NavLinkItem[],
    rightsSuffix: 'All rights reserved.',
  },
} as const;
