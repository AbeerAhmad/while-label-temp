import React from "react";

declare module "iron-session" {
  interface IronSessionData {
    [token: string]: string | boolean;
  }
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      "stripe-pricing-table": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      >;
    }
  }
}
