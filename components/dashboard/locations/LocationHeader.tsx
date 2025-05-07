import { Link } from "@nextui-org/react";
import Image from "next/image";
import { useRouter } from "next/router";
import React, { FC } from "react";

import Button from "@/components/v2/Button";

type LocationHeaderType = {
  name: string | undefined;
  disabled: boolean;
  buttonAction: () => void;
};
const LocationHeader: FC<LocationHeaderType> = ({
  name,
  disabled,
  buttonAction,
}) => {
  const router = useRouter();
  return (
    <div className="mt-2 flex items-center gap-4 border border-[#E1E3E5] bg-white">
      <Link
        className="flex h-full cursor-pointer items-center gap-3 py-4 pl-3"
        onClick={router.back}
      >
        <div className="size-6">
          <Image
            width={25}
            height={25}
            src={"/svg/back-button-exit.svg"}
            alt="exit"
          />
        </div>
        <h1 className="text-black">Back</h1>
      </Link>
      <h3 className=" border-l border-[#E1E3E5] py-4 pl-4 text-lg font-medium md:text-2xl">
        {name ?? ""}
      </h3>
      <div className="flex flex-1 justify-end  px-2 md:px-4">
        <Button isDisabled={disabled} onClick={buttonAction}>
          Save
        </Button>
      </div>
    </div>
  );
};

export default LocationHeader;
