import Link from "next/link";
import { useRouter } from "next/router";
import React, { FC } from "react";

import PerDiemLogo from "@/components/PerDiemLogo";
import Button from "@/components/v2/Button";
import sessionConfig from "@/config/session";
import { withSessionSsr } from "@/lib/withSession";
import { squareAuthURL } from "@/utils/auth";

const Onboarding: FC = () => {
  const router = useRouter();

  return (
    <div className="size-full bg-white">
      <div className="flex h-screen w-full flex-col">
        <div className="mt-4 flex flex-[0.77] ">
          <div className="flex w-full flex-col items-center justify-center gap-4">
            <div>
              <PerDiemLogo blue className="h-16 px-0 sm:px-8" />
            </div>
            <h1 className="px-8 pt-6 text-center text-3xl font-semibold sm:text-4xl">
              Let&lsquo;s create your account
            </h1>
            <p className="w-11/12 text-center text-sm text-pd-gray-550 sm:text-base lg:max-w-[40%]">
              Signing up for Per Diem is fast and free. Simply connect your
              Square account. No commitments or long-term contracts.
            </p>
            <Button onClick={() => router.push(`/signup`)}>Get started</Button>
            <p className="my-5 text-center text-base">
              Already have an account?&nbsp;
              <Link href="/signin" className="text-[#202223] underline">
                Login
              </Link>
            </p>
          </div>
        </div>
        <div className="flex flex-[0.23] flex-col ">
          <div className="flex w-full justify-center">
            <h1 className="text-base font-normal text-pd-gray-350 sm:text-xl">
              Trusted by these brands and more...
            </h1>
          </div>
          <div className="size-full bg-[url('/brand-logos.png')] bg-cover bg-left-bottom bg-no-repeat" />
        </div>
      </div>
    </div>
  );
};

export default Onboarding;

export const getServerSideProps = withSessionSsr(({ req }) => {
  const isLoggedIn = req.session[sessionConfig.isLoggedIn];
  const url = squareAuthURL();

  if (!isLoggedIn) {
    return {
      props: {},
    };
  }

  return {
    redirect: {
      destination: url,
      permanent: false,
    },
  };
});
