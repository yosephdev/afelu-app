import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#F6F3E8',
          borderRadius: 38,
        }}
      >
        <svg width="154" height="154" viewBox="0 0 48 48">
          <path
            fill="#073D32"
            d="M13 4h22c5.52 0 10 4.48 10 10v16c0 5.52-4.48 10-10 10h-8.25l-7.4 5.36A2.1 2.1 0 0 1 16 43.66V40h-3C7.48 40 3 35.52 3 30V14C3 8.48 7.48 4 13 4Z"
          />
          <path
            fill="#F5C451"
            d="m14.35 32.5 8.2-19h3.25l8.2 19h-5.2l-1.32-3.45h-6.7l-1.3 3.45h-5.13Zm8.03-7.65h3.48l-1.74-4.66-1.74 4.66Z"
          />
        </svg>
      </div>
    ),
    size,
  );
}
