import getConfig from "next/config";
import { Head, Html, Main, NextScript } from "next/document";
import Script from "next/script";
import React from "react";

const { MICROSOFT_CLARITY_KEY, GOOGLE_TRACKING_ID, META_TRACKING_ID } =
  getConfig().publicRuntimeConfig as {
    MICROSOFT_CLARITY_KEY: string;
    GOOGLE_TRACKING_ID: string;
    META_TRACKING_ID: string;
  };

export default function Document() {
  return (
    <Html>
      <Head>
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;1,100;1,200;1,300;1,400;1,500;1,600&display=swap"
          rel="stylesheet"
        />

        <Script
          id={String(META_TRACKING_ID)}
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
          !function(f,b,e,v,n,t,s)
          {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
          n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];
          s.parentNode.insertBefore(t,s)}(window, document,'script',
          'https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', '${String(META_TRACKING_ID)}');
          fbq('track', 'PageView');
            `,
          }}
        ></Script>

        <Script
          id={String(GOOGLE_TRACKING_ID)}
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
          new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
          j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
          'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
          })(window,document,'script','dataLayer','${String(
            GOOGLE_TRACKING_ID,
          )}');`,
          }}
        ></Script>
        <Script
          id={String(MICROSOFT_CLARITY_KEY)}
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
            (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "${String(
              MICROSOFT_CLARITY_KEY,
            )}");`,
          }}
        ></Script>
        <Script
          id="gtag-manager"
          async
          src={`https://www.googletagmanager.com/gtag/js?id=${String(
            GOOGLE_TRACKING_ID,
          )}`}
        ></Script>

        <Script
          id="facebook-pixel-manager"
          async
          src={`https://www.facebook.com/tr?id=${String(
            META_TRACKING_ID,
          )}&ev=PageView&noscript=1`}
        ></Script>

        <Script
          id="stripe-pricing-table"
          strategy="afterInteractive"
          async
          src="https://js.stripe.com/v3/pricing-table.js"
        ></Script>
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
