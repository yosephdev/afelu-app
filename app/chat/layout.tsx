import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Chat',
  description:
    'Chat with Afelu in Amharic, Tigrinya, Swahili, Yoruba, Hausa, isiZulu or English.',
  alternates: {
    canonical: '/chat',
  },
};

export default function ChatLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
