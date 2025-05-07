import classNames from "classnames";
import React, { RefObject, useRef } from "react";

import Title from "../../PageHeader";
interface Props {
  CreateMyAccount: () => void;
}
export default function BusinessLogo({ CreateMyAccount }: Props) {
  const ref: RefObject<HTMLInputElement> = useRef<HTMLInputElement>(null);
  return (
    <div className="flex h-[146px] flex-col items-center justify-between rounded-lg border-1 border-[#E1E3E5] py-5">
      <div className="flex size-[50px] items-center justify-center rounded border-1 border-[#AEB4B9]">
        <Title
          content="LOGO"
          className={classNames("text-sm font-normal text-[#000000]")}
        />
      </div>

      <Title
        content="Accepts .jpg, and .png, 500x500 px"
        className={classNames("text-xs font-normal text-[#6D7175] leading-6")}
      />
      <button
        className="h-[24px] w-[58px] rounded bg-[#E5EFFD] text-xs text-[#1F5199]"
        onClick={CreateMyAccount}
      >
        Change
      </button>
      <input type="file" className="hidden" accept=".png, .jpg" ref={ref} />
    </div>
  );
}
