import { Image, Link } from "@nextui-org/react";
import { useGoogleLogin } from "@react-oauth/google";
import getConfig from "next/config";
import NextImage from "next/image";
import { useRouter } from "next/router";
import type { FunctionComponent } from "react";
import React, { useState } from "react";

import { CALENDLY_LINK, FREE_DEMO } from "@/config/constants";
import sessionConfig from "@/config/session";
import { useGoogleSignup } from "@/hooks/mutations/auth/googleSignup";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import Sentry from "@/lib/sentry";
import { squareAuthURL } from "@/utils/auth";

import SignupForm from "./forms/SignupForm";
import GoogleLoginButton from "./GoogleLoginButton";
import OnboardingWizard from "./OnboardingWizard";
import PerDiemLogo from "./PerDiemLogo";
import Button from "./v2/Button";
import Carousel from "./v2/Carousel/Carousel";

const { PRIVACY_POLICY_URL, T_AND_C_URL } = getConfig().publicRuntimeConfig;

const storeIconNames = [
  "120 stores",
  "coffee-dose",
  "hidden-grounds",
  "500 locations",
  "boba-bliss",
  "crave",
  "busy-bee",
];

const storeIconNames2 = [
  "kee-wah",
  "masala-wok",
  "40k orders",
  "ethereal",
  "tikka-shack",
  "chip-city",
];
const Signup: FunctionComponent<{ freeDemo?: boolean }> = ({ freeDemo }) => {
  const [googleLoading, setGoogleLoading] = useState(false);
  const toast = useToast();
  const googleSignup = useGoogleSignup();
  const router = useRouter();

  const googleLogin = useGoogleLogin({
    onSuccess: (token) => {
      googleSignup.mutate(
        { token: token.code },
        {
          onSuccess: async (data) => {
            localStorage.setItem(sessionConfig.user, JSON.stringify(data));

            if (freeDemo) {
              await serverApi.put(`/auth/set-stripe-session`, {
                session_id: FREE_DEMO,
              });

              // redirect to square oauth page
              const url = squareAuthURL();
              window.location.replace(url);
              return;
            }

            if (router.query?.session_id) {
              await router.replace(
                `/onboarding/confirm-payment?session_id=${String(
                  router.query.session_id,
                )}`,
              );
              return;
            }
            await router.replace("/onboarding/connect-pos");
          },
          onError: (error) => {
            setGoogleLoading(false);
            Sentry.captureException(error);
            toast.error("Error Signing up with google");
          },
        },
      );
    },
    onNonOAuthError: () => {
      setGoogleLoading(false);
    },
    onError: (error) => {
      setGoogleLoading(false);
      if (error && error?.error === "access_denied") {
        toast.error("Google sign-in cancelled. Please try again.");
      } else {
        Sentry.captureException(error);
        toast.error("Error Signing up with google");
      }
    },
    flow: "auth-code",
  });

  return (
    <div className="h-fit w-full">
      <div className="block w-full md:hidden">
        <OnboardingWizard step={1} />
      </div>
      <div className="relative grid size-full grid-cols-2 bg-[#E8F1FB] px-5 pb-[79px] pt-[120px] md:px-20">
        <div className="col-span-2 flex w-full flex-col items-center gap-4 text-center md:col-span-1 md:items-start md:pr-5 md:text-left xl:w-[30rem] xl:pr-0">
          <div>
            <PerDiemLogo blue className="h-16" />
          </div>
          <h1 className="whitespace-normal text-[56px] font-semibold leading-[64px] md:text-[64px]">
            Increase sales with your own mobile app
          </h1>
          <p className="text-[20px] font-[300px]">
            Offer seamless payments, delivery options, and loyalty rewards—get
            your app live in just one day!
          </p>

          <div className="w-full">
            <GoogleLoginButton
              loading={googleLoading}
              onClick={() => {
                setGoogleLoading(true);
                googleLogin();
              }}
            />
          </div>

          <div className="flex w-full items-center">
            <hr className="w-full" />
            <span className="mx-5">or</span>
            <hr className="w-full" />
          </div>
          <div className="w-full">
            <SignupForm freeDemo={freeDemo} disabled={googleLoading} />
          </div>

          <p className="text-sm">
            By signing up, I agree to Per Diem&apos;s{" "}
            <a href={T_AND_C_URL}>Terms of Service</a> and acknowledge the{" "}
            <a href={PRIVACY_POLICY_URL}>Privacy Statement</a>.
          </p>
          <p className="text-md">
            Already have an account?&nbsp;
            <Link href="/signin" className="text-[#202223] underline">
              Login
            </Link>
          </p>
        </div>
        <div className="col-span-1 hidden md:block">
          <div className="h-full rounded-2xl bg-white bg-gradient-to-br from-slate-100 to-slate-50 shadow">
            <Carousel
              arrows={false}
              showButton
              showDots
              showPrevButton={false}
              baseClass="relative h-full flex w-full flex-col items-center justify-center pt-10"
              nextButtonLabel="Continue"
              renderButtonGroupOutside={false}
              responsive={{
                mobile: {
                  breakpoint: { max: 4000, min: 0 },
                  items: 1,
                },
              }}
              dotListClass="bottom-0"
              autoPlay
              rewind
              rewindWithAnimation
            >
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  className=" flex size-full flex-col items-center gap-4 pt-10"
                  key={i}
                >
                  <Image
                    as={NextImage}
                    src={`/onboarding/iPhone-${i + 1}.png`}
                    width={624}
                    height={650}
                    alt="iphone-frame"
                    className="size-full object-contain"
                  />
                </div>
              ))}
            </Carousel>
          </div>
        </div>
        <div className="absolute bottom-[-30px] hidden w-full px-20 md:block">
          <OnboardingWizard step={1} />
        </div>
      </div>
      <div className="w-full">
        <div className="py-[120px]">
          <div className="flex w-full justify-center">
            <div className="w-full text-center md:w-[759px]">
              <h1 className="px-2 text-4xl font-medium md:px-0">
                The best places on Square use Per Diem
              </h1>
            </div>
          </div>
          <div className="flex flex-col gap-5">
            <Carousel
              arrows={false}
              showPrevButton={false}
              baseClass="relative h-full flex w-full"
              sliderClass="flex gap-0"
              itemClass="m-2"
              renderButtonGroupOutside={false}
              responsive={{
                desktop: { items: 7, breakpoint: { max: 4000, min: 768 } },
                mobile: { items: 2, breakpoint: { max: 768, min: 0 } },
              }}
            >
              {storeIconNames.map((name, i) => {
                if (name === "120 stores") {
                  return (
                    <div
                      key={i}
                      className="size-[200px] rounded-2xl p-[53px] shadow"
                    >
                      <p className="text-4xl font-semibold text-[#0171EA]">
                        120+
                      </p>
                      <p className="text-2xl">Stores</p>
                    </div>
                  );
                }

                if (name === "500 locations") {
                  return (
                    <div
                      key={i}
                      className="size-[200px] rounded-2xl p-[53px] shadow"
                    >
                      <p className="text-4xl font-semibold text-[#0171EA]">
                        500+
                      </p>
                      <p className="text-2xl">Locations</p>
                    </div>
                  );
                }
                return (
                  <div
                    key={i}
                    className="size-[200px] rounded-2xl p-[53px] shadow"
                  >
                    <img src={`/onboarding/${name}.svg`} alt={name} />
                  </div>
                );
              })}
            </Carousel>
            <Carousel
              arrows={false}
              showPrevButton={false}
              baseClass="relative h-full flex w-full"
              sliderClass="flex gap-0"
              itemClass="m-2"
              renderButtonGroupOutside={false}
              responsive={{
                desktop: { items: 7, breakpoint: { max: 4000, min: 768 } },
                mobile: { items: 2, breakpoint: { max: 768, min: 0 } },
              }}
            >
              {storeIconNames2.map((name, i) => {
                if (name === "40k orders") {
                  return (
                    <div
                      key={i}
                      className="size-[200px] rounded-2xl p-[53px] shadow"
                    >
                      <p className="text-4xl font-semibold text-[#0171EA]">
                        40k+
                      </p>
                      <p className="text-2xl">Orders</p>
                    </div>
                  );
                }

                return (
                  <div
                    key={i}
                    className="size-[200px] rounded-2xl p-[53px] shadow"
                  >
                    <img src={`/onboarding/${name}.svg`} alt={name} />
                  </div>
                );
              })}
            </Carousel>
          </div>
        </div>

        {/* Footer */}
        <div className="w-full rounded-t-[20px] bg-[#373737] pt-[120px]">
          <div className="w-full pb-20 text-center">
            <h1 className="mb-10 text-base font-medium text-white md:text-4xl">
              Still have questions?
            </h1>
            <Link href={`${CALENDLY_LINK}`} target="_blank">
              <Button variant="solid" color="primary" className="rounded-full">
                Book a Demo
              </Button>
            </Link>
          </div>

          <div className="w-full border-t border-[#DCDFEC] py-10 text-center">
            <span className="text-xs font-[300px] text-white">
              All rights reserved &copy; Per Diem Subscription
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
