import { Image, Link } from "@nextui-org/react";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import NextImage from "next/image";
import { useRouter } from "next/router";
import type { FC } from "react";
import React, { useState } from "react";
import { BsStarFill } from "react-icons/bs";
import { IoCloseCircle, IoLinkOutline } from "react-icons/io5";

import { CALENDLY_LINK, SUPPORT_EMAIL } from "@/config/constants";
import { unsubscribeToTopics } from "@/firebase";
import { logout, squareAuthURL } from "@/utils/auth";

import OnboardingWizard from "./OnboardingWizard";
import PerDiemLogo from "./PerDiemLogo";
import Button from "./v2/Button";
import Card from "./v2/Card";
import LogoLoader from "./v2/logo-loader";

const ConnectPos: FC = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);

  const signOut = async () => {
    await unsubscribeToTopics();
    await logout();
    queryClient.clear();
    void router.replace("/signin");
  };

  return (
    <div className="size-full bg-white">
      <div className="w-full">
        <OnboardingWizard step={2} />
      </div>

      {router.query?.error ? (
        <div>
          <div className="flex h-[80dvh] w-full flex-col items-center justify-center gap-4">
            <div className="flex w-full items-center justify-center gap-6 p-[30px] sm:gap-10">
              <PerDiemLogo blue className="h-8 px-0 " />
              <IoCloseCircle size={35} color="#D82C0D" />
              <Image
                as={NextImage}
                src={"/onboarding/SquareLogo.png"}
                width={40}
                height={40}
                alt="square_logo"
                className=" object-contain"
              />
            </div>

            <>
              <h1 className="px-2 text-center text-lg font-medium md:max-w-[35%] md:px-0 md:text-3xl md:font-semibold">
                Something went wrong
              </h1>

              <p className="px-2 text-center text-sm md:max-w-[564px] md:px-0">
                We are currently unable to connect to your store. Please try
                again, or feel free to send us a message or schedule a meeting,
                and we’ll help resolve any issues you’re experiencing.
              </p>
            </>

            <div className="grid w-full grid-cols-3 items-center justify-center gap-2 md:flex">
              <div className=" col-span-3 flex items-center justify-center md:col-span-1">
                <Button
                  onClick={() => {
                    setLoading(true);
                    const url = squareAuthURL();
                    window.location.replace(url);
                    return;
                  }}
                  className="w-fit rounded"
                >
                  Try Again
                </Button>
              </div>
              <div className="col-span-3 flex items-center justify-center gap-2 md:col-span-2">
                <Link
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="col-span-1 cursor-pointer rounded border border-[#BABFC3] px-4 py-2 text-sm text-[#202223]"
                >
                  Contact Support
                </Link>
                <Link
                  href={`${CALENDLY_LINK}`}
                  target="_blank"
                  className="col-span-1 cursor-pointer rounded border border-[#BABFC3] px-4 py-2 text-sm text-[#202223]"
                >
                  Book a Demo
                </Link>
              </div>
            </div>

            <Link
              onClick={signOut}
              className="cursor-pointer text-sm text-[#202223] underline underline-offset-2"
            >
              Logout
            </Link>
          </div>
        </div>
      ) : (
        <div>
          <div className=" flex min-h-[50dvh] w-full flex-col items-center justify-center gap-4">
            <div className="flex w-full items-center justify-center gap-6 sm:gap-10">
              <PerDiemLogo blue className="h-8 px-0 " />
              <IoLinkOutline size={30} />
              <Image
                as={NextImage}
                src={"/onboarding/SquareLogo.png"}
                width={40}
                height={40}
                alt="square_logo"
                className=" object-contain"
              />
            </div>

            {!loading && (
              <>
                <h1 className="px-2 text-center text-lg font-medium md:max-w-[35%] md:px-0 md:text-3xl md:font-semibold">
                  Connect to Square
                </h1>

                <p className="px-2 text-center md:max-w-[35%] md:px-0">
                  For a complete Per Diem experience, link your account with
                  your Square POS. This will synchronize your items, categories,
                  locations, and more, presenting them on your mobile app.
                </p>
              </>
            )}

            {loading ? (
              <div className="pt-8">
                <LogoLoader />
                <div className="pt-6">
                  <motion.span
                    animate={{
                      backgroundImage: [
                        "linear-gradient(to right, #353535, #D5D5D5)",
                        "linear-gradient(to right, #D5D5D5, #353535)",
                      ],
                    }}
                    transition={{
                      duration: 2,
                      ease: "easeInOut",
                      repeat: Infinity,
                      repeatType: "reverse",
                    }}
                    className="bg-clip-text font-medium text-transparent md:text-lg"
                  >
                    CONNECTING
                  </motion.span>
                </div>
              </div>
            ) : (
              <Button
                onClick={() => {
                  setLoading(true);
                  const url = squareAuthURL();
                  window.location.replace(url);
                  return;
                }}
                isLoading={loading}
              >
                Connect to Square
              </Button>
            )}

            <Link
              onClick={signOut}
              className="cursor-pointer text-sm text-[#202223] underline underline-offset-2"
            >
              Logout
            </Link>
          </div>

          <div className="flex min-h-[30dvh] w-full flex-col items-center gap-4 bg-[#F1F1F1]">
            <div className="py-14">
              <h1 className="text-center text-3xl font-bold">
                The best businesses on Square use Per Diem
              </h1>
              <div className="flex min-h-full w-full flex-wrap items-center justify-center gap-8 px-6 pt-8 md:px-0">
                <Card className="shadow-input transition duration-200 hover:translate-x-2 hover:shadow-xl md:h-[28rem] md:max-w-[33%] lg:h-[23rem] lg:max-w-[30%] xl:h-80 2xl:h-fit 2xl:max-w-[25%]">
                  {" "}
                  <div className="flex flex-col justify-center gap-2 px-3">
                    <div className="flex items-center gap-6">
                      <Image
                        as={NextImage}
                        src={"/onboarding/chipcity-square.png"}
                        width={70}
                        height={70}
                        radius="full"
                        alt="square_logo"
                        className="object-contain"
                      />
                      <div>
                        <h3 className="text-lg font-medium">Chip City</h3>
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, index) => (
                            <span key={index}>
                              <BsStarFill size={16} color="#F8D15E" />
                            </span>
                          ))}
                        </div>
                        <p className="text-sm">Square seller for 4 years</p>
                      </div>
                    </div>
                    <p className="break-words">
                      Marketing features such as banners and push notifications
                      allow us to communicate special offers with our guests- on
                      the spot or at scheduled times. I can go on and on with
                      the capabilities- and so does Per Diem, as they are
                      constantly improving and introducing new features.
                    </p>
                  </div>
                </Card>

                <Card className="shadow-input transition duration-200 hover:translate-x-2 hover:shadow-xl md:h-[28rem] md:max-w-[33%] lg:h-[23rem] lg:max-w-[30%] xl:h-80 2xl:h-fit 2xl:max-w-[25%]">
                  <div className="flex flex-col justify-center gap-2 px-3">
                    <div className="flex items-center gap-6">
                      <Image
                        as={NextImage}
                        src={"/onboarding/tikka-square.png"}
                        width={70}
                        height={70}
                        radius="full"
                        alt="square_logo"
                        className="object-contain"
                      />
                      <div>
                        <h3 className="text-lg font-medium">Tikka Shack</h3>
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, index) => (
                            <span key={index}>
                              <BsStarFill size={16} color="#F8D15E" />
                            </span>
                          ))}
                        </div>
                        <p className="text-sm">Square seller for 9 years</p>
                      </div>
                    </div>
                    <p className="break-words">
                      Per Diem built two apps for our brands (Masala Wok & Tikka
                      Shack) based on Square Platform and it is a fantastic
                      experience to work them and we rolled our apps in less
                      than 2 weeks. Their fast response to any questions and
                      modification requests was fast and easy to work with. I
                      strongly recommend them.
                    </p>
                  </div>
                </Card>

                <Card className="shadow-input transition duration-200 hover:translate-x-2 hover:shadow-xl md:h-[28rem] md:max-w-[33%] lg:h-[23rem] lg:max-w-[30%] xl:h-80 2xl:h-fit 2xl:max-w-[25%]">
                  {" "}
                  <div className="flex flex-col justify-center gap-2 px-3">
                    <div className="flex items-center gap-6">
                      <Image
                        as={NextImage}
                        src={"/onboarding/kona-square.png"}
                        width={70}
                        height={70}
                        radius="full"
                        alt="square_logo"
                        className="object-contain"
                      />
                      <div>
                        <h3 className="text-lg font-medium">
                          Kona Coffee Roasters
                        </h3>
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, index) => (
                            <span key={index}>
                              <BsStarFill size={16} color="#F8D15E" />
                            </span>
                          ))}
                        </div>
                        <p className="text-sm">Square seller for 7 years</p>
                      </div>
                    </div>
                    <p className="break-words">
                      Customization features enable shops to personalize the
                      app&apos;s look, enhancing the brand experience for
                      customers. The integrated loyalty program, compatible with
                      Square&apos;s system, encourages repeat visits by making
                      it easy for customers to track and redeem rewards.
                    </p>
                  </div>
                </Card>
              </div>
              <div className="flex justify-center py-4">
                <Link
                  href="https://app.squareup.com/us/en/app-marketplace/app/per-diem?tab=reviews"
                  target="_blank"
                  className="cursor-pointer text-[#535353] underline underline-offset-2"
                >
                  See more reviews on Square
                </Link>
              </div>
            </div>
          </div>

          <div className="flex min-h-[20dvh] w-full flex-col items-center justify-center gap-4">
            <div className="flex flex-col items-center justify-center gap-4 py-14">
              <h1 className="text-center text-3xl font-bold">
                Still not sure?
              </h1>
              <Link href={`${CALENDLY_LINK}`} target="_blank">
                <Button size="lg" radius="full" className="w-60">
                  Book a Demo
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConnectPos;
