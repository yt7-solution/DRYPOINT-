/**
 * Clearly marked sample placeholders kept in one editable file.
 * Replace these values with verified business credentials before production launch.
 */
export const samplePlaceholders = {
  licenseNumber: 'License no. (sample)',
  certification: 'Sample certification',
  certifiedTechnicians: 'Certified technicians (sample)',
  licensedAndInsured: 'Licensed & insured (sample)',
  insuranceCarrierNote: 'Sample insurer documentation format',
  demoNotice: 'Demo concept - sample content',
  sampleWatermark: 'SAMPLE',
  sampleDocuments: [
    {
      title: 'Sample certification',
      subtitle: 'Water restoration technician record',
      refLabel: 'Reference: Sample ID only',
    },
    {
      title: 'Sample license',
      subtitle: 'State contractor registration placeholder',
      refLabel: 'Number: Sample placeholder',
    },
    {
      title: 'Sample insurance certificate',
      subtitle: 'General liability coverage overview',
      refLabel: 'Policy: Sample document',
    },
    {
      title: 'Sample training record',
      subtitle: 'Structural drying & moisture log training',
      refLabel: 'Record: Sample verification',
    },
  ],
} as const;
