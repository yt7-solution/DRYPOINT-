import type { Metadata } from 'next';
import { authContent } from '@/content/auth';
import { UpdatePasswordClient } from '@/components/account/UpdatePasswordClient';

export const metadata: Metadata = {
  title: authContent.updatePasswordPage.metaTitle,
  description: authContent.updatePasswordPage.metaDescription,
  robots: {
    index: false,
    follow: false,
  },
};

export default function UpdatePasswordPage() {
  return (
    <div className="bg-sky/35 min-h-[70svh]">
      <UpdatePasswordClient />
    </div>
  );
}
