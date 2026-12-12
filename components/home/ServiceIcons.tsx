import type { HomeServiceIcon } from '@/content/home';

interface IconProps {
  className?: string;
}

export function ServiceIcon({
  name,
  className = 'h-7 w-7',
}: {
  name: HomeServiceIcon;
  className?: string;
}) {
  switch (name) {
    case 'droplet':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <path d="M12 2.75C12 2.75 5.5 10.1 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10.1 12 2.75 12 2.75Z" />
          <path d="M9.5 15.2a2.8 2.8 0 0 0 2.5 2.3" />
        </svg>
      );

    case 'dehumidifier':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
          <circle cx="12" cy="11" r="4.5" />
          <path d="M12 6.5v4.5l3.2 2" />
          <path d="M8.5 18h7" />
        </svg>
      );

    case 'moisture-gauge':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <path d="M4.5 16.5a8.5 8.5 0 1 1 15 0" />
          <path d="M12 14.5l3.5-4.5" />
          <circle cx="12" cy="15" r="1.5" />
          <path d="M6.5 19.5h11" />
        </svg>
      );

    case 'mold-shield':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <path d="M12 3L4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6L12 3Z" />
          <circle cx="12" cy="11.5" r="2.2" />
          <path d="M12 7.5v1.8" />
          <path d="M12 13.7v1.8" />
          <path d="M8.2 11.5h1.6" />
          <path d="M14.2 11.5h1.6" />
        </svg>
      );

    case 'pack-out':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <path d="M3.5 8.5L12 4l8.5 4.5v7L12 20l-8.5-4.5v-7Z" />
          <path d="M3.5 8.5L12 13l8.5-4.5" />
          <path d="M12 13v7" />
          <path d="M7.8 6.2l8.4 4.5" />
        </svg>
      );

    case 'house-hammer':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <path d="M3.5 11L12 4l8.5 7" />
          <path d="M5.5 9.5V19.5h13V9.5" />
          <path d="M9.5 14.5l4-4" />
          <path d="M12.2 9.2l2.6 2.6" />
          <path d="M9.5 19.5v-3.5h2.5" />
        </svg>
      );
  }
}

export function InsuranceDocIcon({ className = 'h-7 w-7' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M7 3.5h7.5L19 8v12.5H7V3.5Z" />
      <path d="M14 3.5V8.5h5" />
      <path d="M10 13.5l2 2 4-4" />
    </svg>
  );
}

export function CheckBulletIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M5 12.5l4.2 4.2L19 7" />
    </svg>
  );
}

export function PhoneStrokeIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M21 16.5v3a2 2 0 0 1-2.2 2 19.5 19.5 0 0 1-8.5-3 19.2 19.2 0 0 1-5.8-5.8 19.5 19.5 0 0 1-3-8.5A2 2 0 0 1 3.5 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.4 2.1L7.5 9.8a15.8 15.8 0 0 0 6.7 6.7l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z" />
    </svg>
  );
}

export function ArrowRightStrokeIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </svg>
  );
}
