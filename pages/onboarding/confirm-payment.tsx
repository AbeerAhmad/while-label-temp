import { Divider } from "@nextui-org/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import React, { FC, useEffect, useState } from "react";

import Button from "@/components/v2/Button";
import Spinner from "@/components/v2/Spinner";

import OnboardingSteps from "../../components/OnboardingSteps";
import { SUPPORT_EMAIL } from "../../config/constants";
import serverApi from "../../lib/apiInstances/serverApi";
import MessageCircle from "../../public/svg/message-circle.svg";
import { logout, squareAuthURL } from "../../utils/auth";

const ConfirmPayment: FC = () => {
  const router = useRouter();

  const [isError, setError] = useState(false);
  const [loggingOut, setLogout] = useState(false);

  useEffect(() => {
    if (router.query.session_id) {
      void (async () => {
        try {
          await serverApi.put(`/auth/set-stripe-session`, {
            session_id: router.query.session_id,
          });

          // redirect to square oauth page
          const url = squareAuthURL();
          window.location.replace(url);
        } catch (error) {
          setError(true);
        }
      })();
    }
  }, [router.query]);

  if (isError) {
    return (
      <div className="flex size-full items-center justify-center">
        <div>
          <div className="flex items-center justify-center">
            <Image src="/Link.gif" alt="gif" height={200} width={200} />
          </div>
          <div className="w-[396px] text-center">
            <div className="my-5 text-[29px]">
              <p>Welcome to</p>
              <p className="font-semibold">Per Diem</p>
            </div>
            <p className="mb-5 text-[18px]">
              We were unable to confirm your payment.
            </p>

            <div className="flex justify-center gap-2">
              <a href="mailto:support@tryperdiem.com">
                <Button
                  variant="bordered"
                  color="default"
                  className="font-semibold"
                >
                  Contact support
                </Button>
              </a>
              <Button
                className="is-outlined is-primary font-semibold"
                onClick={async () => {
                  setLogout(true);
                  await logout();
                  await router.replace("/signin");
                }}
                isDisabled={loggingOut}
                isLoading={loggingOut}
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen">
      <div className="h-[96vh] md:flex">
        <div className="flex h-full pt-28 md:flex-[0.65] md:pt-0">
          <div className="flex size-full flex-col items-center justify-center gap-4 py-24">
            <Spinner loading={true} size="lg" />
            <h1 className="text-lg font-normal">Connecting to Square...</h1>
          </div>
        </div>

        <div className="flex gap-12 md:flex-[0.35]">
          <Divider className="hidden h-screen w-[0.1rem] md:block" />
          <div className="hidden h-full flex-[0.9] flex-col sm:flex sm:justify-between">
            <OnboardingSteps step={3} start={false} />
            <div className=" hidden min-h-64 flex-col px-10 pb-16 pt-10 sm:min-h-fit sm:py-0 sm:pl-28 md:flex  md:pl-0">
              <div className="flex flex-col gap-1 pb-2 md:flex-row md:gap-4">
                <MessageCircle />
                <h1 className="text-lg font-medium lg:text-xl">
                  Having troubles?
                </h1>
              </div>
              <div className="md:pl-10 lg:w-3/4">
                <p className="mb-2 text-sm sm:text-base lg:mb-6">
                  Don&apos;t hesitate to reach out, and we&apos;ll gladly assist
                  you throughout the process.
                </p>
                <Link href={`mailto:${SUPPORT_EMAIL}`}>
                  <Button className="is-outlined is-primary">Contact us</Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmPayment;
