import { Image } from "@nextui-org/react";
import classNames from "classnames";
import NextImage from "next/image";
import React from "react";

import { LayoutTabDataItem } from "../../../types/AdvanceStudioTypes";
import Title from "../../PageHeader";
import Button from "../../v2/Button";
import HeroBackgroundUi from "../UiComponents/HomeUi/HeroBackgroundUi";
import LogoSection from "../UiComponents/HomeUi/LogoSection";
import TopCard from "../UiComponents/HomeUi/TopCard";
interface Props {
  item: LayoutTabDataItem;
  onApply: () => void;
  onPreview?: () => void;
  onCustomize: () => void;
  isApplied: boolean;
  isDisabled?: boolean;
  loading?: boolean;
  customView?: boolean;
}
export default function ThemeCard({
  item,
  onApply,
  onPreview,
  onCustomize,
  isApplied,
  loading,
  isDisabled,
  customView = false,
}: Props) {
  return (
    <div className="max-w-[453px] rounded-lg border-1 border-[#E1E3E5]">
      {customView ? (
        <div className="h-[323px] px-[39px] pt-[23px]">
          <div className="h-full overflow-hidden rounded-t-[40px] border-[6px] !border-b-0 border-black">
            <HeroBackgroundUi>
              <div className="h-[30px]"></div>
              <LogoSection />
              <TopCard />
            </HeroBackgroundUi>
          </div>
        </div>
      ) : (
        <div className=" px-[39px] pt-[33px]">
          <Image
            key={item?.img}
            src={item?.img}
            alt="eye icon"
            width={375}
            height={10}
            style={{
              cursor: "pointer",
            }}
            loading={item?.img?.startsWith("https") ? "eager" : "lazy"}
            as={NextImage}
          />
        </div>
      )}
      <div className="relative z-20 -mt-4 grid grid-cols-1 gap-[10px] border-t-1 border-[#E1E3E5] bg-white px-[33px] py-4">
        <div>
          <Title
            content={item?.title}
            className={classNames(
              "text-xl font-medium text-[#202223] leading-6",
            )}
          />
          <Title
            content={item?.description}
            className={classNames(
              "!text-sm font-normal text-[#202223] leading-6",
            )}
          />
        </div>
        {!isApplied ? (
          <div className="flex items-center justify-between">
            <Button
              onClick={onApply}
              isLoading={loading}
              isDisabled={isDisabled}
              data-cy="use_this_template"
            >
              <span>Use this Template</span>
            </Button>
            {item?.tab !== "ORDER" && (
              <p
                onClick={onPreview}
                className="cursor-pointer text-sm text-[#2E72D2]"
                role="presentation"
              >
                Preview
              </p>
            )}
          </div>
        ) : (
          <div className="flex gap-[10px]">
            {item?.showCustomize && (
              <button
                className="is-outlined flex h-[44px] w-[133px] items-center justify-center gap-[4px] rounded-lg border-1 border-[#E1E3E5] "
                onClick={onCustomize}
                data-cy="theme_customize"
              >
                <Image
                  src="/svg/pencil.svg"
                  alt="Pencil icon"
                  width={24}
                  height={24}
                  style={{
                    cursor: "pointer",
                  }}
                />
                <Title
                  content="Customize"
                  className={classNames("!text-sm font-medium text-[#202223]")}
                />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
