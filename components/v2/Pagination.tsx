import { Pagination as NextUiPagination } from "@nextui-org/react";
import React, { FC, ReactElement, useState } from "react";
type Props = {
  total: number;
  limit: number;
  currentPageLength: number;
  paginationAction?: (offset: number) => Promise<void> | void | (() => void);
  handleOffset?: (offset: number) => void;
  resetOffset?: boolean;
};

const Pagination: FC<Props> = ({
  total,
  limit,
  currentPageLength,
  paginationAction,
}): ReactElement | null => {
  const [page, setPage] = useState(1);
  if (!total) return null;
  return (
    <div className=" flex min-h-fit w-full flex-col items-center rounded-b-md border border-pd-gray-200 shadow-[0_1px_4px_rgb(0,0,0,0.2)]">
      <div className="w-full rounded-md border-b border-pd-gray-200 bg-[#FAFBFB] py-5 text-center ">
        <p className="text-sm text-pd-gray-550">
          Showing {currentPageLength} of {total} results
        </p>
      </div>
      <div className="flex w-full justify-center py-5">
        <NextUiPagination
          disableCursorAnimation
          classNames={{
            item: "data-[active=true]:text-pd-blue-500 data-[active=true]:bg-transparent w-5 h-6 rounded-md",
            prev: "border border-pd-gray-350 rounded-none rounded-l-md",
            next: "border border-pd-gray-350 rounded-none rounded-r-md",
          }}
          showControls
          variant="light"
          color="primary"
          page={page}
          total={Math.ceil(total / limit)}
          onChange={async (page) => {
            setPage(page);
            if (paginationAction) {
              await paginationAction((page - 1) * limit);
            }
          }}
        />
      </div>
    </div>
  );
};

export default Pagination;
