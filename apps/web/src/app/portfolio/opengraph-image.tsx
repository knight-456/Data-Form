import { ImageResponse } from "next/og";

export const alt = "Jashwant Rana — Senior Software Engineer";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          backgroundColor: "#faf8f4",
          color: "#1c1917",
          border: "18px solid #f2ede4",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              fontSize: 24,
              color: "#0f6b5c",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              fontWeight: 700,
            }}
          >
            <div
              style={{
                width: 12,
                height: 12,
                borderRadius: 999,
                backgroundColor: "#0f6b5c",
                display: "flex",
              }}
            />
            Jashwant Rana
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 20,
              color: "#625c55",
            }}
          >
            Dehradun, India
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 56,
              lineHeight: 1.15,
              letterSpacing: "-0.025em",
              fontWeight: 700,
              color: "#1c1917",
            }}
          >
            <div>Senior Software Engineer</div>
            <div style={{ display: "flex", color: "#0f6b5c" }}>
              building dependable web &amp; mobile apps.
            </div>
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 28,
              fontSize: 26,
              color: "#57534e",
            }}
          >
            React · Next.js · TypeScript · React Native · Open Source
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            paddingTop: 28,
            borderTop: "2px solid #e3ddd1",
            fontSize: 20,
            color: "#625c55",
          }}
        >
          <div style={{ display: "flex" }}>
            3 Play Store apps · Live npm packages · Medium author
          </div>
          <div style={{ display: "flex", color: "#0f6b5c", fontWeight: 700 }}>
            github.com/knight-456
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
