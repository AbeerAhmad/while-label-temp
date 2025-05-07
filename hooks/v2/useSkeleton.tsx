import { Skeleton } from "@nextui-org/react";
import React from "react";

type props = {
  className?: string;
};

type SkeletonHook = {
  list: (props?: props) => JSX.Element;
  rectangular: (props?: props) => JSX.Element;
};

const useSkeleton = (): SkeletonHook => {
  const list = ({ className = "" }: props = {}) => {
    return (
      <div
        className={`flex flex-col gap-6 rounded-lg border-b border-[#E4E5E7] p-4 shadow-md ${className}`}
      >
        <div className="flex size-full flex-col gap-4">
          {["h-8", "h-7", "h-6"].map((height) => {
            return (
              <Skeleton key={height} className="w-full rounded-md">
                <div className={`${height} rounded-md bg-default-200`}></div>
              </Skeleton>
            );
          })}
        </div>
        {[1, 2].map((value) => {
          return (
            <div key={value} className="flex size-full flex-col gap-4">
              <Skeleton className="w-full rounded-md">
                <div className="h-3 rounded-md bg-default-200"></div>
              </Skeleton>
              <Skeleton className="w-full rounded-md">
                <div className="h-3 rounded-md bg-default-200"></div>
              </Skeleton>
              <Skeleton className="w-full rounded-md">
                <div className="h-3 rounded-md bg-default-300"></div>
              </Skeleton>
            </div>
          );
        })}
      </div>
    );
  };
  const rectangular = ({ className = "" }: props = {}) => {
    return (
      <div
        className={`flex flex-col gap-6 rounded-lg border-x border-b border-[#E4E5E7] p-4 shadow-md ${className}`}
      >
        <div className="flex size-full flex-col gap-4">
          <Skeleton className="w-full rounded-md">
            <div className="h-8 rounded-md bg-default-200"></div>
          </Skeleton>
        </div>
        <div className="flex w-full items-center gap-3">
          <div className="size-14">
            <Skeleton className="size-14 rounded-lg" />
          </div>
          <div className="flex w-full flex-col gap-2">
            <Skeleton className="h-6 rounded-md" />
          </div>
        </div>
        {[1, 2].map((value) => {
          return (
            <div key={value} className="flex w-full items-center gap-3">
              <div className="size-14">
                <Skeleton className="size-14 rounded-lg" />
              </div>
              <div className="flex w-full flex-col gap-2">
                <Skeleton className="h-6 rounded-md" />
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return { list, rectangular };
};

export default useSkeleton;
