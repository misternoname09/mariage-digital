/* eslint-disable @next/next/no-img-element */
import { ImageResponse } from 'next/og';
import { headers } from 'next/headers';
import { wedding as defaultWedding } from '@/config/wedding';
import {
  fetchCouplePhotoDataUri,
  fetchPublicWeddingConfig,
} from '@/lib/couple-photo-edge';
import {
  formatTimeDisplay,
  formatWeddingDate,
  getCoupleDisplayNames,
  getCoupleInitials,
  getSiteUrl,
  getThemePalette,
  getVenueCityCountry,
} from '@/lib/wedding-helpers';

// Runtime Edge : contourne le bug next/og (fileURLToPath « Invalid URL ») du runtime Node sous Windows.
export const runtime = 'edge';

function resolveRequestOrigin(): string {
  try {
    const h = headers();
    const host = h.get('x-forwarded-host') ?? h.get('host');
    if (host) {
      const forwardedProto = h.get('x-forwarded-proto')?.split(',')[0]?.trim();
      const isLocal = host.startsWith('localhost') || host.startsWith('127.');
      const proto = forwardedProto || (isLocal ? 'http' : 'https');
      return `${proto}://${host}`;
    }
  } catch {
    // headers() indisponible : repli sur l'URL configurée
  }
  return getSiteUrl(defaultWedding);
}
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';
export const alt = `${getCoupleDisplayNames(defaultWedding)} — ${defaultWedding.texts.meta.titleSuffix}`;

export default async function OpenGraphImage() {
  const origin = resolveRequestOrigin();
  const [wedding, photoDataUri] = await Promise.all([
    fetchPublicWeddingConfig(origin),
    fetchCouplePhotoDataUri(origin),
  ]);
  const palette = getThemePalette(wedding);
  const formattedDate = formatWeddingDate(wedding);
  const initials = getCoupleInitials(wedding);
  const cityLabel = getVenueCityCountry(wedding);
  const timeLabel = formatTimeDisplay(wedding.event.startTime);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'row',
          backgroundColor: palette.background,
          color: palette.text,
          padding: '34px',
          position: 'relative',
        }}
      >
        {/* Cadre doré principal */}
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'row',
            border: `2px solid ${palette.gold}`,
            borderRadius: '20px',
            overflow: 'hidden',
            backgroundColor: palette.surface,
          }}
        >
          {/* Colonne gauche : photo des mariés ou monogramme décoratif */}
          <div
            style={{
              width: '440px',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: palette.accent,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {photoDataUri ? (
              <img
                src={photoDataUri}
                alt={wedding.couple.photoAlt}
                width={440}
                height={562}
                style={{
                  width: '440px',
                  height: '562px',
                  objectFit: 'cover',
                }}
              />
            ) : (
              <div
                style={{
                  width: '360px',
                  height: '470px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: `1.5px solid ${palette.gold}`,
                  borderRadius: '180px 180px 24px 24px',
                  padding: '24px',
                }}
              >
                <svg
                  width="64"
                  height="64"
                  viewBox="0 0 64 64"
                  fill="none"
                  style={{ marginBottom: '20px' }}
                >
                  <path
                    d="M32 6C26 18 18 26 6 32C18 38 26 46 32 58C38 46 46 38 58 32C46 26 38 18 32 6Z"
                    stroke={palette.goldLight}
                    strokeWidth="2"
                  />
                  <circle cx="32" cy="32" r="7" fill={palette.gold} />
                </svg>
                <div
                  style={{
                    fontSize: '58px',
                    color: palette.goldLight,
                    letterSpacing: '6px',
                    fontWeight: 600,
                  }}
                >
                  {initials}
                </div>
                <div
                  style={{
                    marginTop: '14px',
                    fontSize: '18px',
                    color: palette.background,
                    opacity: 0.85,
                    letterSpacing: '3px',
                    textTransform: 'uppercase',
                  }}
                >
                  {wedding.texts.hero.eyebrow}
                </div>
              </div>
            )}
          </div>

          {/* Colonne droite : informations clés lisibles en miniature WhatsApp */}
          <div
            style={{
              flex: 1,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '44px 48px',
              textAlign: 'center',
              backgroundColor: palette.background,
            }}
          >
            <div
              style={{
                fontSize: '18px',
                letterSpacing: '5px',
                textTransform: 'uppercase',
                color: palette.goldDark,
                marginBottom: '18px',
              }}
            >
              {wedding.texts.hero.eyebrow}
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                fontSize: '52px',
                lineHeight: 1.12,
                fontWeight: 700,
                color: palette.accent,
              }}
            >
              <span>{wedding.couple.partner1}</span>
              <span
                style={{
                  fontSize: '36px',
                  color: palette.gold,
                  margin: '4px 0',
                }}
              >
                &amp;
              </span>
              <span>{wedding.couple.partner2}</span>
            </div>

            {/* Filet décoratif doré */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                marginTop: '24px',
                marginBottom: '22px',
              }}
            >
              <div
                style={{
                  width: '72px',
                  height: '2px',
                  backgroundColor: palette.gold,
                }}
              />
              <div
                style={{
                  width: '10px',
                  height: '10px',
                  borderRadius: '5px',
                  backgroundColor: palette.gold,
                  margin: '0 14px',
                }}
              />
              <div
                style={{
                  width: '72px',
                  height: '2px',
                  backgroundColor: palette.gold,
                }}
              />
            </div>

            <div
              style={{
                fontSize: '23px',
                color: palette.textMuted,
                marginBottom: '20px',
              }}
            >
              {wedding.texts.poster.inviteLine}
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                backgroundColor: palette.surface,
                border: `1.5px solid ${palette.goldLight}`,
                borderRadius: '14px',
                padding: '16px 32px',
              }}
            >
              <div
                style={{
                  fontSize: '24px',
                  fontWeight: 700,
                  color: palette.accent,
                }}
              >
                {`${formattedDate.fullDate} · ${timeLabel}`}
              </div>
              <div
                style={{
                  marginTop: '6px',
                  fontSize: '20px',
                  color: palette.textMuted,
                }}
              >
                {`${wedding.venue.name}, ${cityLabel}`}
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
