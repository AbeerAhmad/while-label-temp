import "../styles/globals.css";

import type { AppProps } from "next/app";
import Head from "next/head";
import React, { Fragment, PropsWithChildren } from "react";

import Providers from "@/providers/providers";

export type ComponentWithPageLayout = AppProps & {
  Component: AppProps["Component"] & {
    PageLayout?: React.ComponentType<PropsWithChildren>;
  };
};

export default function App({ Component, pageProps }: ComponentWithPageLayout) {
  const Container = (
    <Fragment>
      <Head>
        <meta charSet="UTF-8" />
        <title>We help local businesses get mobile right</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta
          name="description"
          content="Launching your own app shouldn't cost so much. Customized with your brand colors and photos to give your restaurant a million dollar digital presence."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta property="og:url" content="https://onboarding.per-diem.co" />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="en_US" />
        <meta property="og:site_name" content="Per Diem" />
        <meta
          property="og:title"
          content="Per Diem + Square | Branded mobile apps for restaurants and coffee shops"
        />
        <meta
          property="og:description"
          content="Launching your own app shouldn't cost so much. Customized with your brand colors and photos to give your restaurant a million dollar digital presence."
        />
        <meta
          property="og:image"
          content="https://cdn.per-diem.co/assets/logo-white-on-blue-hd.png"
        />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <link
          rel="icon"
          type="image/ico"
          href="https://cdn.per-diem.co/assets/favicon.ico"
        />
      </Head>
      <Providers>
        {Component.PageLayout ? (
          <Component.PageLayout>
            <Component {...pageProps} />
          </Component.PageLayout>
        ) : (
          <Component {...pageProps} />
        )}
      </Providers>
    </Fragment>
  );

  return Container;
}
