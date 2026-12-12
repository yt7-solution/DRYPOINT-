import type { ProcessStepIcon } from '@/content/home';

export function ProcessStepSvg({
  name,
  className = 'h-8 w-8',
}: {
  name: ProcessStepIcon;
  className?: string;
}) {
  switch (name) {
    case 'phone':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <path d="M21 16.5v3a2 2 0 0 1-2.2 2 19.3 19.3 0 0 1-8.4-3 19 19 0 0 1-5.9-5.9 19.3 19.3 0 0 1-3-8.4A2 2 0 0 1 3.5 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.7 2.6a2 2 0 0 1-.4 2.1L7.5 9.7a15.5 15.5 0 0 0 6.8 6.8l1.3-1.3a2 2 0 0 1 2.1-.4c.8.4 1.7.6 2.6.7a2 2 0 0 1 1.7 2Z" />
        </svg>
      );

    case 'truck':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <path d="M2.5 6.5h11.5v10H2.5z" />
          <path d="M14 10h4.2l3.3 3.3v3.2H14" />
          <circle cx="7" cy="18" r="2" />
          <circle cx="17.5" cy="18" r="2" />
        </svg>
      );

    case 'droplet':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <path d="M12 2.75C12 2.75 5.5 10.1 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10.1 12 2.75 12 2.75Z" />
          <path d="M9.5 15.2a2.8 2.8 0 0 0 2.5 2.3" />
        </svg>
      );

    case 'gauge':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <path d="M4.5 16.5a8.5 8.5 0 1 1 15 0" />
          <path d="M12 14.5l3.5-4.5" />
          <circle cx="12" cy="15" r="1.4" />
          <path d="M6.5 19.5h11" />
        </svg>
      );

    case 'document':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <path d="M6.5 3.5h7.5L18.5 8v12.5h-12V3.5Z" />
          <path d="M13.5 3.5V8.5h5" />
          <path d="M9.5 13h5" />
          <path d="M9.5 16.5h4" />
        </svg>
      );

    case 'house-check':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <path d="M3.5 10.5L12 3.5l8.5 7" />
          <path d="M5.5 9.2V20h13V9.2" />
          <path d="M9.2 14.2l2.1 2.1 4-4.1" />
        </svg>
      );
  }
}
