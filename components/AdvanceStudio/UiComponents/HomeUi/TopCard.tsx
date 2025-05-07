import { Divider, Image } from "@nextui-org/react";
import NextImage from "next/image";
import React from "react";

import sessionConfig from "@/config/session";
import { User } from "@/types";
import { getFromLocalStorage } from "@/utils";
import { getGreetingText } from "@/utils/greetingText";

import { useAdvanceLayout } from "../../../../hooks/useAdvanceLayout";
export default function TopCard() {
  const { theme } = useAdvanceLayout();
  const currentHours = new Date().getHours();
  const user = getFromLocalStorage<User>(sessionConfig.user);

  return (
    <div className="m-auto mt-6 h-[142px] w-[90%] rounded-[14px] bg-white shadow-sm">
      <div className="flex justify-center gap-2 pt-4">
        <p className="text-center text-2xl font-normal">
          {getGreetingText(currentHours, theme?.components?.greeting)},{" "}
          <b>{user?.first_name}</b>
        </p>
        <Image
          src={"/svg/sun.svg"}
          as={NextImage}
          alt="eye icon"
          width={26}
          height={26}
          style={{
            cursor: "pointer",
          }}
          loading="lazy"
        />
      </div>
      <Divider className="m-auto mt-4 h-0.5 w-[90%]" />
      <div className="flex">
        <div className="w-1/2">
          <p className="pt-[10px] text-center text-2xl  font-medium">$126</p>
          <p className="text-center text-sm font-normal text-[#8F8F8F]">
            Store credit
          </p>
        </div>
        <Divider className="h-[60px] w-0.5" />
        <div className="w-1/2">
          <div className="flex justify-center gap-1 pt-[10px]">
            <p className="text-center text-2xl font-medium ">24</p>
            <Image
              src={"/svg/star.svg"}
              as={NextImage}
              alt="eye icon"
              width={20}
              height={20}
              style={{
                cursor: "pointer",
              }}
              loading="lazy"
              className="-mt-1"
            />
          </div>
          <p className="text-center text-sm font-normal text-[#8F8F8F]">
            Store credit
          </p>
        </div>
      </div>
    </div>
  );
}
