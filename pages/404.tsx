import Link from "next/link";
import { useRouter } from "next/router";
import type { FunctionComponent } from "react";
import React from "react";

import Button from "@/components/v2/Button";

import Logo from "../components/Logo";

const PageNotFound: FunctionComponent = () => {
  const router = useRouter();
  return (
    <div className="flex flex-col items-center overflow-y-hidden pt-36 md:mx-auto md:max-w-3xl">
      <Logo blue height="47.04px" width="75.04px" className="" />
      <h1 className="font-abel mt-12 px-0 text-[185px] font-semibold leading-none sm:px-8">
        404
      </h1>
      <p className="mt-6 px-0 text-3xl sm:px-8">
        Oops! We can&apos;t find that page.
      </p>
      <Button
        onClick={() => router.push("./")}
        className="mt-8 w-2/3"
        type="submit"
      >
        Back to home
      </Button>
      <p className="mt-4">
        <span className="mr-1">Merchant?</span>
        <Link href="/signin" className="text-pd-blue-500">
          Login
        </Link>
      </p>
      <p className="text-md mb-2 mt-[120px] px-0 opacity-20 sm:px-8">
        Powered by
      </p>
      <Logo height="27.04px" width="45.04px" className="opacity-20" />
    </div>
  );
};

export default PageNotFound;
