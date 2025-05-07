import {
  getKeyValue,
  Pagination,
  Spinner,
  Table as NextTable,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableProps as DefaultTableProps,
  TableRow,
} from "@nextui-org/react";
import { useSearchParams } from "next/navigation";
import React, { ReactNode, useState } from "react";

import { LIMIT, QUERY_PARAMS } from "../../config/constants";

type TableProps = DefaultTableProps & {
  baseClass?: string; // Defines a flexible column layout and relative positioning for the table component.
  wrapperClass?: string; // Applies to the outermost wrapper, providing padding, flexible layout, relative positioning, visual styles, and scrollable overflow handling.
  tableClass?: string; // Sets the table to have a full minimum width and auto-adjusting height.
  theadClass?: string; // Specifies rounded corners for the first child row in the table header.
  tbodyClass?: string; // No specific styles are applied to the body of the table.
  trClass?: string; // Styles for table rows including group focus, outline properties, and a set of undefined focus-visible classes.
  thClass?: string; // Styles for table headers, including padding, text alignment, font properties, and special styles for sortable columns.
  tdClass?: string; // Applies to table cells, with properties for padding, alignment, and relative positioning, plus special styles for first child elements, selection indication, and disabled cells.
  tfootClass?: string; // No specific styles are applied to the footer of the table.
  sortIconClass?: string; // Styles for sorting icons, with properties for margin, opacity, and transition effects based on sorting direction and hover state.
  emptyWrapperClass?: string; // Defines style for an empty table, with text alignment, color, and a specified height.
  loadingWrapperClass?: string; // Style applied when the table is loading, positioning it centrally in its container.
  rows: { key: string }[];
  columns: {
    key: string;
    label: ReactNode;
  }[];
  actionContent?: ReactNode;
  handleEditAction?: (data: any) => void;
  handleDeleteAction?: (data: any) => void;
  emptyContent?: string;
  showPagination?: boolean;
  total?: number;
  limit?: number;
  isLoading?: boolean;
  isActionDisabled?: boolean;
  loadingContent?: ReactNode;
  paginationAction?: (data: any) => void;
  editButtonCyKey?: string;
  deleteButtonCyKey?: string;
  tableDataCy?: string;
  tableRowDataCyKey?: string;
};

const Table: React.FC<TableProps> = ({
  columns,
  rows,
  baseClass = "rounded-md border-x border-pd-gray-200 shadow-[0_1px_4px_rgb(0,0,0,0.2)]",
  wrapperClass = "",
  tableClass = "",
  theadClass = "",
  tbodyClass = "",
  trClass = "",
  thClass = "!rounded-md bg-[#FAFBFB] border-b border-gray-200 text-black font-medium text-sm sm:py-4 py-6 ",
  tdClass = "text-sm py-2",
  tfootClass = "",
  sortIconClass = "",
  emptyWrapperClass = "",
  loadingWrapperClass = "",
  showPagination = false,
  total = 0,
  limit = LIMIT,
  isLoading = false,
  loadingContent = <Spinner />,
  isActionDisabled = false,
  paginationAction,
  emptyContent,
  actionContent,
  handleEditAction,
  handleDeleteAction,
  editButtonCyKey,
  deleteButtonCyKey,
  tableDataCy,
  tableRowDataCyKey,
  ...otherProps
}) => {
  const [page, setPage] = useState<number>(0);
  const searchParams = useSearchParams();
  const currentOffset = searchParams.get(QUERY_PARAMS.offset);
  return (
    <div>
      <NextTable
        data-cy={tableDataCy}
        fullWidth
        aria-label="Next UI Table"
        {...otherProps}
        classNames={{
          base: `${baseClass}`,
          wrapper: `${wrapperClass}`,
          table: `${tableClass}`,
          thead: `${theadClass}`,
          tbody: `${tbodyClass}`,
          tr: `${trClass} border-b border-[#E1E3E5]`,
          th: `${thClass}`,
          td: `${tdClass} py-5`,
          tfoot: `${tfootClass}`,
          sortIcon: `${sortIconClass}`,
          emptyWrapper: `${emptyWrapperClass}`,
          loadingWrapper: `${loadingWrapperClass}`,
        }}
      >
        <TableHeader columns={columns}>
          {(column) => (
            <TableColumn key={column.key}>{column.label}</TableColumn>
          )}
        </TableHeader>
        <TableBody
          loadingContent={loadingContent}
          isLoading={isLoading}
          emptyContent={emptyContent}
          items={rows}
        >
          {(item) => (
            <TableRow
              key={item.key}
              data-cy={`${tableRowDataCyKey ?? ""}_${rows.findIndex(
                (r) => r.key === item.key,
              )}`}
            >
              {(columnKey) => {
                if (columnKey === "action") {
                  return (
                    <TableCell className="">
                      {actionContent ? (
                        actionContent
                      ) : (
                        <div className="flex w-full items-end justify-end gap-4 pr-2">
                          <button
                            data-cy={`${
                              editButtonCyKey ?? "edit_button"
                            }_${rows.findIndex((r) => r.key === item.key)}`}
                            disabled={isActionDisabled}
                            onClick={() => {
                              if (handleEditAction) {
                                handleEditAction(item);
                              }
                            }}
                            className={`text-[#2C6ECB] ${
                              isActionDisabled ? "opacity-60" : ""
                            }`}
                          >
                            Edit
                          </button>
                          <button
                            data-cy={`${
                              deleteButtonCyKey ?? "delete_button"
                            }_${rows.findIndex((r) => r.key === item.key)}`}
                            disabled={isActionDisabled}
                            onClick={() => {
                              if (handleDeleteAction) {
                                handleDeleteAction(item);
                              }
                            }}
                            className={`text-[#D82C0D] ${
                              isActionDisabled ? "opacity-60" : ""
                            }`}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </TableCell>
                  );
                } else {
                  return <TableCell>{getKeyValue(item, columnKey)}</TableCell>;
                }
              }}
            </TableRow>
          )}
        </TableBody>
      </NextTable>
      {showPagination && (
        <div className=" flex min-h-[8.5rem] w-full flex-col items-center overflow-hidden rounded-b-md border border-pd-gray-200 shadow-[0_1px_4px_rgb(0,0,0,0.2)]">
          <div className="w-full rounded-md border-b border-pd-gray-200 bg-[#FAFBFB] py-5 text-center ">
            <p className="text-sm text-pd-gray-550">
              Showing {rows.length} of {total} results
            </p>
          </div>
          <div className="flex w-full justify-center py-5">
            <Pagination
              disableCursorAnimation
              classNames={{
                item: "data-[active=true]:text-pd-blue-500 data-[active=true]:bg-transparent w-5 h-6 rounded-md",
                prev: "border border-pd-gray-350 rounded-none rounded-l-md",
                next: "border border-pd-gray-350 rounded-none rounded-r-md",
              }}
              showControls
              variant="light"
              color="primary"
              page={
                currentOffset
                  ? Math.ceil(parseInt(currentOffset) / limit) + 1
                  : page
              }
              total={Math.ceil((total || 1) / limit)}
              onChange={(page) => {
                setPage(page);
                if (paginationAction) {
                  paginationAction((page - 1) * limit);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Table;
