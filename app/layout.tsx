import type { Metadata } from "next";
import { headers } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./styles/tokens.css";
import "./styles/shell.css";
import "./styles/experiment.css";
import "./styles/beaker.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteName = "용해 조건 탐사선";
const siteDescription = "용질과 물 온도를 하나씩 바꾸며 녹는 양의 규칙을 찾는 과학 학습 앱";
const fallbackMetadataBase = new URL("https://solubility-condition-explorer.local");

function metadataBaseFromRequest(host: string | null, forwardedProtocol: string | null): URL {
  const normalizedHost = host?.split(",")[0]?.trim();
  const normalizedProtocol = forwardedProtocol?.split(",")[0]?.trim();
  const protocol = normalizedProtocol === "http" ? "http" : "https";
  if (!normalizedHost || /[\\s\\/\\\\]/.test(normalizedHost)) return fallbackMetadataBase;
  try {
    return new URL(`${protocol}://${normalizedHost}`);
  } catch {
    return fallbackMetadataBase;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const metadataBase = metadataBaseFromRequest(
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host"),
    requestHeaders.get("x-forwarded-proto"),
  );

  return {
    metadataBase,
    title: siteName,
    description: siteDescription,
    alternates: { canonical: "/" },
    openGraph: {
      title: siteName,
      description: siteDescription,
      url: "/",
      siteName,
      locale: "ko_KR",
      type: "website",
      images: [{ url: "/og.png", width: 1536, height: 1024, alt: "용해 조건 탐사선 가상 비커 탐사 화면" }],
    },
    twitter: {
      card: "summary_large_image",
      title: siteName,
      description: siteDescription,
      images: ["/og.png"],
    },
    icons: {
      icon: "/favicon.svg",
      shortcut: "/favicon.svg",
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
