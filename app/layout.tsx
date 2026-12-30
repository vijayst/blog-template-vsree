import { blogPath } from "@/lib/blog-path";
import "./globals.css";
import "react-toastify/dist/ReactToastify.css";
import "highlight.js/styles/github.css";
import { Theme } from "@radix-ui/themes";
import Script from "next/script";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { getSettings } from "@/lib/utils";
import { Metadata, ResolvingMetadata } from "next";
import { RecaptchaScript } from "@/components/RecaptchaScript";

export const dynamic = "force-dynamic";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans-body",
});

const display = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-display-face",
  weight: ["600", "700", "800"],
});

export async function generateMetadata(
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { adsenseId } = await getSettings();
  
  return {
    other: adsenseId ? {
      "google-adsense-account": adsenseId,
    } : undefined,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { analyticsId, adsenseId } = await getSettings();
  
  return (
    <html lang="en" className={`${inter.variable} ${display.variable} h-full antialiased`}>
      <head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0"
        ></meta>
        <meta name="theme-color" content="#5E2BFF" />
        {adsenseId && (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseId}`}
            crossOrigin="anonymous"
          />
        )}
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href={blogPath("/images/apple-touch-icon.png")}
        />
        <link
          rel="icon"
          type="image/svg+xml"
          href={blogPath("/images/icon.svg")}
        />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href={blogPath("/images/favicon-32x32.png")}
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href={blogPath("/images/favicon-16x16.png")}
        />
        <link rel="manifest" href={blogPath("/site.webmanifest")} />
      </head>
      <body className="flex min-h-full flex-col bg-paper font-sans text-ink">
        <RecaptchaScript />
        {analyticsId && (
          <>
            <Script
              strategy="afterInteractive"
              src={`https://www.googletagmanager.com/gtag/js?id=${analyticsId}`}
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());

                gtag('config', '${analyticsId}');
              `}
            </Script>
          </>
        )}
        <Theme accentColor="violet" grayColor="slate" radius="large">{children}</Theme>
      </body>
    </html>
  );
}
