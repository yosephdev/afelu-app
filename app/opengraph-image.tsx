import { ImageResponse } from 'next/og';

import { brand } from '@/lib/brand';

export const alt = 'Afelu — AI that speaks your language';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          overflow: 'hidden',
          background: brand.colors.cream,
          color: brand.colors.emerald,
          padding: '72px 84px',
        }}
      >
        <div
          style={{
            position: 'absolute',
            width: 560,
            height: 560,
            borderRadius: 999,
            right: -120,
            top: -190,
            background: '#D9EADF',
          }}
        />
        <div
          style={{
            position: 'absolute',
            width: 300,
            height: 300,
            borderRadius: 999,
            right: 120,
            bottom: -170,
            background: '#F5C451',
            opacity: 0.55,
          }}
        />

        <div
          style={{
            position: 'relative',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
            <svg width="82" height="82" viewBox="0 0 48 48">
              <path
                fill="#073D32"
                d="M13 4h22c5.52 0 10 4.48 10 10v16c0 5.52-4.48 10-10 10h-8.25l-7.4 5.36A2.1 2.1 0 0 1 16 43.66V40h-3C7.48 40 3 35.52 3 30V14C3 8.48 7.48 4 13 4Z"
              />
              <path
                fill="#F5C451"
                d="m14.35 32.5 8.2-19h3.25l8.2 19h-5.2l-1.32-3.45h-6.7l-1.3 3.45h-5.13Zm8.03-7.65h3.48l-1.74-4.66-1.74 4.66Z"
              />
            </svg>
            <div style={{ display: 'flex', fontSize: 52, fontWeight: 750 }}>
              Afelu
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              maxWidth: 880,
              marginTop: 62,
              fontSize: 76,
              lineHeight: 1.03,
              fontWeight: 750,
              letterSpacing: '-3px',
            }}
          >
            AI that speaks your language.
          </div>
          <div
            style={{
              display: 'flex',
              marginTop: 32,
              fontSize: 28,
              color: '#3F6259',
            }}
          >
            Amharic · Tigrinya · Kiswahili · Yorùbá · Hausa · isiZulu · English
          </div>
        </div>
      </div>
    ),
    size,
  );
}
