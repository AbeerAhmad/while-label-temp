import classNames from "classnames";
import getConfig from "next/config";
import { WithRouterProps } from "next/dist/client/with-router";
import Image from "next/image";
import { useRouter, withRouter } from "next/router";
import React, { FunctionComponent, useEffect, useState } from "react";

import Button from "@/components/v2/Button";
import Spinner from "@/components/v2/Spinner";

import OnboardingWrapper from "../../components/OnboardingWrapper";
import { PROVIDERS, USER_TYPES } from "../../config/constants";
import sessionConfig from "../../config/session";
import { withSessionSsr } from "../../lib/withSession";
import { Store, User } from "../../types";
import { getFromLocalStorage } from "../../utils";
import { logout } from "../../utils/auth";

const {
  SQUARE_BASE_PATH,
  CLOVER_APPLICATION_ID,
  CLOVER_BASE_PATH,
  DEBUG_MODE,
  DOMAIN,
  SQUARE_APPLICATION_ID,
  MERCHANT_SCOPES,
} = getConfig().publicRuntimeConfig;

const POS: FunctionComponent<WithRouterProps> = () => {
  const [isLoading, setLoading] = useState(false);
  const [selectedProvider, setProvider] = useState(PROVIDERS.SQUARE);

  const store = getFromLocalStorage<Store>(sessionConfig?.store);
  const user = getFromLocalStorage<User>(sessionConfig?.user);

  const router = useRouter();

  const authenticate = () => {
    setLoading(true);
    let url = `/onboarding/create-store?pos=${selectedProvider.toLowerCase()}`;
    if (selectedProvider === PROVIDERS.SQUARE) {
      url = `${SQUARE_BASE_PATH as string}/oauth2/authorize?client_id=${
        SQUARE_APPLICATION_ID as string
      }&response_type=code&scope=${(MERCHANT_SCOPES as []).join(
        "+",
      )}&state=${Date.now()}&session=${DEBUG_MODE as string}`;
      window.location.replace(url);
    } else if (selectedProvider === PROVIDERS.CLOVER) {
      // https://sandbox.dev.clover.com/oauth/authorize?client_id={APP_ID}&redirect_uri={CLIENT_REDIRECT_URL}
      // redirect_uri={DOMAIN}/onboarding/oauth/callback/{provider}
      url = `${CLOVER_BASE_PATH as string}/oauth/authorize?client_id=${
        CLOVER_APPLICATION_ID as string
      }&redirect_uri=${DOMAIN as string}/api/oauth/callback/clover`;
      window.location.replace(url);
    } else {
      void router.push(url);
    }
  };

  useEffect(() => {
    if (store?.store_id && store?.active) {
      void router.replace("/dashboard");
    }
  }, []);

  useEffect(() => {
    if (user && user.type !== USER_TYPES.MERCHANT) {
      void (async () => {
        await logout();
        await router.replace("/signin");
      })();
    }
  }, []);

  return (
    <OnboardingWrapper>
      <div className="p-10 px-0 sm:px-10">
        <h1 className="mb-6 text-2xl font-bold">
          What POS would you like to integrate with?
        </h1>
        <div className="mb-6 space-y-6">
          {Object.values(PROVIDERS).map((method) => (
            <div
              className={classNames("p-5 cursor-pointer", {
                "border-pd-blue-500 border-2 rounded-lg":
                  selectedProvider === method,
              })}
              style={{ backgroundColor: "rgba(239, 241, 249, 0.6)" }}
              role="presentation"
              onClick={() => setProvider(method)}
              key={method}
            >
              <div>
                <Image
                  width={100}
                  height={26}
                  src={`/${method.toLowerCase()}.png`}
                  className="mb-6 cursor-pointer"
                  alt="square"
                />
                <p>Connect your app to your {method} POS</p>
              </div>
            </div>
          ))}
        </div>
        <Button
          className="w-full"
          onClick={authenticate}
          isDisabled={isLoading}
        >
          <Spinner loading={isLoading} />
          Continue
        </Button>
      </div>
    </OnboardingWrapper>
  );
};

export default withRouter(POS);

export const getServerSideProps = withSessionSsr(() => ({ props: {} }));
