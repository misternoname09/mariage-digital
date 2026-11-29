/* eslint-disable @next/next/no-img-element */
import { ImageResponse } from 'next/og';
import {
  fetchCouplePhotoDataUri,
  fetchPublicWeddingConfig,
} from '@/lib/couple-photo-edge';
import {
  formatWeddingDate,
  getCoupleInitials,
  getThemePalette,
  getVenueCityCountry,
} from '@/lib/wedding-helpers';

// Runtime Edge : contourne le bug next/og (fileURLToPath « Invalid URL ») du runtime Node sous Windows.
export const runtime = 'edge';
export const dynamic = 'force-dynamic';

/**
 * Génère l'affiche PNG à partager sur WhatsApp :
 * - Format par défaut : 1080 × 1350 px (portrait 4:5)
 * - Format Story optionnel (?format=story) : 1080 × 1920 px (9:16)
 * - Téléchargement forcé avec ?download=1
 *
 * Contenu conforme à la section 6 : photo des mariés, prénoms,
 * « vous invitent à célébrer leur mariage », date, ville, ornements.
 * Aucune adresse complète ni petit texte.
 */
export async function GET(request: Request) {
  const reqUrl = new URL(request.url);
  const { searchParams } = reqUrl;
  const isStory = searchParams.get('format') === 'story';
  const forceDownload = searchParams.get('download') === '1';

  const width = 1080;
  const height = isStory ? 1920 : 1350;

  const [wedding, photoDataUri] = await Promise.all([
    fetchPublicWeddingConfig(reqUrl.origin),
    fetchCouplePhotoDataUri(reqUrl.origin),
  ]);

  const palette = getThemePalette(wedding);
  const formattedDate = formatWeddingDate(wedding);
  const cityLabel = getVenueCityCountry(wedding);
  const initials = getCoupleInitials(wedding);

  const photoBoxWidth = isStory ? 660 : 512;
  const photoBoxHeight = isStory ? 825 : 640;

  const response = new ImageResponse(
    (
      <div
        style={{
          width: `${width}px`,
          height: `${height}px`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: palette.background,
          color: palette.text,
          padding: isStory ? '68px 58px' : '48px',
          position: 'relative',
        }}
      >
        {/* Double cadre doré fin */}
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            border: `3px solid ${palette.gold}`,
            borderRadius: '28px',
            padding: isStory ? '72px 54px' : '48px 44px',
            backgroundColor: palette.surface,
            position: 'relative',
          }}
        >
          {/* Ornement supérieur SVG */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <svg width="220" height="44" viewBox="0 0 220 44" fill="none">
              <line x1="8" y1="22" x2="78" y2="22" stroke={palette.gold} strokeWidth="2" />
              <path
                d="M110 6C106 14 98 18 90 22C98 26 106 30 110 38C114 30 122 26 130 22C122 18 114 14 110 6Z"
                stroke={palette.gold}
                strokeWidth="2"
                fill={palette.goldLight}
                fillOpacity="0.35"
              />
              <circle cx="110" cy="22" r="4" fill={palette.accent} />
              <line x1="142" y1="22" x2="212" y2="22" stroke={palette.gold} strokeWidth="2" />
            </svg>
            <div
              style={{
                marginTop: '14px',
                fontSize: isStory ? '26px' : '22px',
                letterSpacing: '8px',
                textTransform: 'uppercase',
                color: palette.goldDark,
              }}
            >
              {wedding.texts.hero.eyebrow}
            </div>
          </div>

          {/* Photo des mariés en arche dorée (sans déformation) */}
          <div
            style={{
              width: `${photoBoxWidth}px`,
              height: `${photoBoxHeight}px`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: `${Math.round(photoBoxWidth / 2)}px ${Math.round(photoBoxWidth / 2)}px 28px 28px`,
              border: `4px solid ${palette.gold}`,
              overflow: 'hidden',
              backgroundColor: palette.accent,
              marginTop: isStory ? '28px' : '16px',
              marginBottom: isStory ? '28px' : '16px',
            }}
          >
            {photoDataUri ? (
              <img
                src={photoDataUri}
                alt={wedding.couple.photoAlt}
                width={photoBoxWidth}
                height={photoBoxHeight}
                style={{
                  width: `${photoBoxWidth}px`,
                  height: `${photoBoxHeight}px`,
                  objectFit: 'cover',
                }}
              />
            ) : (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '32px',
                  textAlign: 'center',
                }}
              >
                <svg
                  width="88"
                  height="88"
                  viewBox="0 0 88 88"
                  fill="none"
                  style={{ marginBottom: '24px' }}
                >
                  <circle
                    cx="44"
                    cy="44"
                    r="38"
                    stroke={palette.goldLight}
                    strokeWidth="2"
                    strokeDasharray="6 6"
                  />
                  <path
                    d="M44 16C38 28 28 38 16 44C28 50 38 60 44 72C50 60 60 50 72 44C60 38 50 28 44 16Z"
                    stroke={palette.gold}
                    strokeWidth="2.5"
                    fill={palette.gold}
                    fillOpacity="0.2"
                  />
                </svg>
                <div
                  style={{
                    fontSize: '74px',
                    fontWeight: 700,
                    letterSpacing: '8px',
                    color: palette.goldLight,
                  }}
                >
                  {initials}
                </div>
                <div
                  style={{
                    marginTop: '18px',
                    fontSize: '24px',
                    color: palette.background,
                    opacity: 0.85,
                  }}
                >
                  public/images/couple.jpg
                </div>
              </div>
            )}
          </div>

          {/* Prénoms et phrase d'invitation */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              padding: '0 24px',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'row',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: isStory ? '72px' : '60px',
                fontWeight: 700,
                lineHeight: 1.15,
                color: palette.accent,
              }}
            >
              <span>{wedding.couple.partner1}</span>
              <span
                style={{
                  color: palette.gold,
                  margin: '0 18px',
                  fontSize: isStory ? '64px' : '52px',
                }}
              >
                &amp;
              </span>
              <span>{wedding.couple.partner2}</span>
            </div>

            <div
              style={{
                marginTop: isStory ? '26px' : '18px',
                fontSize: isStory ? '32px' : '27px',
                color: palette.textMuted,
              }}
            >
              {wedding.texts.poster.inviteLine}
            </div>
          </div>

          {/* Date et ville — sans adresse complète ni petit texte */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              width: '100%',
              marginTop: isStory ? '28px' : '16px',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                backgroundColor: palette.background,
                border: `2px solid ${palette.gold}`,
                borderRadius: '20px',
                padding: isStory ? '28px 56px' : '22px 48px',
                minWidth: '640px',
              }}
            >
              <div
                style={{
                  fontSize: isStory ? '38px' : '33px',
                  fontWeight: 700,
                  color: palette.accent,
                  textAlign: 'center',
                }}
              >
                {formattedDate.fullDate}
              </div>
              <div
                style={{
                  marginTop: '10px',
                  fontSize: isStory ? '30px' : '26px',
                  color: palette.goldDark,
                  letterSpacing: '2px',
                  textTransform: 'uppercase',
                  textAlign: 'center',
                }}
              >
                {cityLabel}
              </div>
            </div>

            {/* Ornement inférieur SVG */}
            <svg
              width="180"
              height="30"
              viewBox="0 0 180 30"
              fill="none"
              style={{ marginTop: isStory ? '32px' : '22px' }}
            >
              <line x1="10" y1="15" x2="72" y2="15" stroke={palette.gold} strokeWidth="1.8" />
              <circle cx="90" cy="15" r="5" fill={palette.gold} />
              <line x1="108" y1="15" x2="170" y2="15" stroke={palette.gold} strokeWidth="1.8" />
            </svg>
          </div>
        </div>
      </div>
    ),
    {
      width,
      height,
    }
  );

  response.headers.set('Cache-Control', 'public, max-age=300');
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  if (forceDownload) {
    const filename = isStory
      ? 'faire-part-mariage-story.png'
      : 'faire-part-mariage.png';
    response.headers.set(
      'Content-Disposition',
      `attachment; filename="${filename}"`
    );
  }

  return response;
}
