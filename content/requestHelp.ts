export const requestHelpContent = {
  helpSection: {
    eyebrow: 'GET HELP NOW',
    heading: 'Tell us what happened and how to reach you.',
    intro:
      'For active flooding or electrical hazards, call our 24/7 line first. Otherwise complete the three short steps below.',
    emergencyCard: {
      badge: 'Emergency line: 24/7',
      heading: 'Water still flowing? Call now',
      description:
        'Speak directly with our team right away if water is actively entering or spreading inside your property.',
      callPrefix: 'Call 24/7:',
      whatsappLabel: 'Message on WhatsApp',
      whatsappPrefill:
        'Hello DryPoint Restoration, I need help with water damage.',
      jumpToBookLabel: 'Or schedule a free inspection',
      jumpToBookHref: '/request-help#book',
    },
    steps: [
      { id: 1, label: 'What happened?' },
      { id: 2, label: 'Where?' },
      { id: 3, label: 'How can we reach you?' },
    ],
    fields: {
      damageTypeLabel: 'Type of water damage',
      damageTypePlaceholder: 'Select a damage type',
      activeLeakLabel: 'Is water still flowing or spreading?',
      activeLeakOptions: [
        { value: 'yes', label: 'Yes' },
        { value: 'no', label: 'No' },
        { value: 'not_sure', label: 'Not sure' },
      ],
      propertyTypeLabel: 'Property type',
      propertyTypeOptions: [
        { value: 'home', label: 'Home' },
        { value: 'business', label: 'Business' },
        { value: 'not_sure', label: 'Not sure' },
      ],
      addressLabel: 'Street address',
      addressPlaceholder: '100 Example Street',
      cityLabel: 'City',
      cityPlaceholder: 'Houston',
      postalCodeLabel: 'ZIP / postal code',
      postalCodePlaceholder: '77002',
      countryLabel: 'Country',
      countryOptions: [
        'United States',
        'United Kingdom',
        'Canada',
        'Australia',
        'Other',
      ],
      fullNameLabel: 'Full name',
      fullNamePlaceholder: 'Your full name',
      phoneLabel: 'Phone number',
      phonePlaceholder: '+1 555 010 2030',
      emailLabel: 'Email address (optional)',
      emailPlaceholder: 'you@example.com',
      preferredContactLabel: 'Preferred way to reach you',
      preferredContactOptions: [
        { value: 'call', label: 'Call' },
        { value: 'whatsapp', label: 'WhatsApp' },
        { value: 'email', label: 'Email' },
      ],
      insuranceClaimLabel: 'Will this involve an insurance claim?',
      insuranceClaimOptions: [
        { value: 'yes', label: 'Yes' },
        { value: 'no', label: 'No' },
        { value: 'not_sure', label: 'Not sure' },
      ],
      insuranceCompanyLabel: 'Insurance company (optional)',
      insuranceCompanyPlaceholder: 'Carrier name if known',
      messageLabel: 'Brief details (optional)',
      messagePlaceholder:
        'Which rooms are affected or any access instructions',
      consentLabel:
        'I agree that DryPoint Restoration may contact me by phone, WhatsApp, or email about this water damage request.',
      honeypotLabel: 'Leave this field blank',
    },
    buttons: {
      next: 'Continue',
      back: 'Back',
      submit: 'Send help request',
      submitting: 'Sending request...',
      reset: 'Submit another request',
    },
    notConfiguredMessage:
      "Online help requests aren't set up yet. Please call our 24/7 line directly or send a WhatsApp message.",
    success: {
      heading:
        'Request received. A team member will contact you as soon as possible.',
      note: 'If water is still flowing, call now.',
      callPrefix: 'Call 24/7:',
    },
  },
  bookingSection: {
    eyebrow: 'FREE INSPECTION',
    heading: 'Book a free on-site moisture inspection.',
    intro:
      'Choose a date and time window for an estimator to inspect affected areas, take moisture readings, and provide a written scope. Active emergencies should call 24/7 instead.',
    steps: [
      { id: 1, label: 'Damage type' },
      { id: 2, label: 'Date & time' },
      { id: 3, label: 'Your details' },
      { id: 4, label: 'Request received' },
    ],
    damageTypeLabel: 'Select the type of water damage',
    dateLabel: 'Choose a day',
    timeLabel: 'Choose an available start time',
    timezoneNotePrefix: 'Times shown in company time zone:',
    durationNotePrefix: 'Estimated inspection:',
    durationNoteSuffix: 'min',
    slotsLoadingLabel: 'Checking available inspection times...',
    slotsErrorMessage:
      "We couldn't load the available times. Please try again.",
    slotsTryAgainLabel: 'Try again',
    slotsEmptyMessage:
      'No inspection times are open on this day. Please choose another date or call our 24/7 line.',
    notConfiguredTitle: "Online booking isn't set up yet.",
    notConfiguredBody:
      'Please call our 24/7 line directly or use the help request form above and a team member will coordinate your inspection.',
    fields: {
      fullNameLabel: 'Full name',
      fullNamePlaceholder: 'Your full name',
      phoneLabel: 'Phone number',
      phonePlaceholder: '+1 555 010 2030',
      emailLabel: 'Email address (optional)',
      emailPlaceholder: 'you@example.com',
      addressLabel: 'Property street address',
      addressPlaceholder: '100 Example Street, Houston, TX',
      notesLabel: 'Notes (optional)',
      notesPlaceholder: 'Gate code, affected rooms, or parking notes',
    },
    buttons: {
      next: 'Continue',
      back: 'Back',
      submit: 'Request inspection time',
      submitting: 'Submitting request...',
      bookAnother: 'Request another time',
    },
    success: {
      heading: 'Booking request received',
      body: 'Your inspection request is pending until a DryPoint Restoration team member reviews it and reaches out to finalize your visit.',
      summaryLabels: {
        service: 'Damage type',
        date: 'Requested date',
        time: 'Requested time',
        address: 'Property address',
      },
      emergencyNote: 'If water starts spreading before your visit, call now.',
      callPrefix: 'Call 24/7:',
    },
  },
} as const;
