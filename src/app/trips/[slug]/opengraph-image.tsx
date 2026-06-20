import { ImageResponse } from "next/og";
import { getTripBySlug } from "@/lib/queries";
import { getPublicPhotoUrl } from "@/lib/storage";
import { formatRange } from "@/lib/dates";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Trip — Travels";

export default async function TripOG({
  params,
}: {
  params: { slug: string };
}) {
  const trip = await getTripBySlug(params.slug);
  if (!trip) {
    return fallback("Trip not found");
  }
  const cover = getPublicPhotoUrl(trip.cover_path);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#0f0e0c",
          color: "#ede8df",
          fontFamily: "serif",
        }}
      >
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover}
            alt=""
            width={1200}
            height={630}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.65,
            }}
          />
        ) : null}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.85) 100%)",
          }}
        />
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: 80,
            width: "100%",
            color: "#faf8f4",
          }}
        >
          <div
            style={{
              fontSize: 22,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: "rgba(250,248,244,0.75)",
              fontFamily: "sans-serif",
            }}
          >
            Travels · {formatRange(trip.start_date, trip.end_date)}
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 18,
              maxWidth: 1040,
            }}
          >
            <div
              style={{
                fontSize: 110,
                lineHeight: 1.02,
                fontWeight: 500,
                letterSpacing: -2,
              }}
            >
              {trip.title}
            </div>
            {trip.summary ? (
              <div
                style={{
                  fontSize: 28,
                  lineHeight: 1.4,
                  color: "rgba(250,248,244,0.85)",
                  fontFamily: "sans-serif",
                  maxWidth: 900,
                }}
              >
                {trip.summary.slice(0, 180)}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}

function fallback(message: string) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#faf8f4",
          color: "#6b6259",
          fontSize: 48,
          fontFamily: "serif",
        }}
      >
        {message}
      </div>
    ),
    { ...size }
  );
}
