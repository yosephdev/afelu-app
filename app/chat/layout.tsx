import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Chat',
  description:
    'Chat with Afelu in Tigrinya, Amharic or English. Free, built on open-source AI.',
  alternates: {
    canonical: '/chat',
  },
};

export default function ChatLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
