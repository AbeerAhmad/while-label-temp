import {
  DragDropContext,
  Draggable,
  Droppable,
  DropResult,
} from "@hello-pangea/dnd";
import { Tooltip } from "@nextui-org/react";
import classNames from "classnames";
import React, { Fragment, ReactNode, useState } from "react";
import { BsArrowDownUp } from "react-icons/bs";
import { HiOutlineViewGrid } from "react-icons/hi";

import Checkbox from "@/components/v2/Checkbox";
import Pagination from "@/components/v2/Pagination";

import Spinner from "./v2/Spinner";
export interface TableField<T> {
  name: keyof T;
  displayName?: string;
  className?: string;
}

export interface tableData<T> {
  items: T[];
}

export type FieldBuilder<T, D> = (
  field: TableField<T>,
  data: D,
  row: number,
  column: number,
) => React.ReactNode;

export interface TableProps<T, D> {
  fields: TableField<T>[];
  tableData: D[];
  sections?: [string, D[]][];
  noDataMessage?: string;
  builder: FieldBuilder<T, D>;
  isLoading?: boolean;
  startColumn?: number;
  startRow?: number;
  columns?: number;
  rows?: number;
  className?: string;
  isDraggable?: boolean;
  onDrag?: (rows: D[]) => void;
  total?: number;
  limit: number;
  keyId: string;
  paginationAction?: (offset: number) => Promise<void> | void | (() => void);
  showOrdering?: boolean;
  setData?: (data: any) => void;
  customHeaderBg?: string;
  selectableField?: string;
  thClass?: string;
  selectedFields?: string[];
  onSelectAll?: () => void;
  onSelectField?: (data: any) => void;
  onSelectCategory?: (data: any, isSelected: boolean) => void;
  clickableRows?: {
    enabled: boolean;
    action: (data: any) => void;
  };
  isDragDisabled?: boolean;
  showHeader?: boolean;
  hideScrollBar?: boolean;
  enableSelections?: boolean;
  enableCategorySelection?: boolean;
  enableSectionList?: boolean;
  tableDataCy?: string;
  sectionTitleClass?: string;
  valign?: "top" | "middle" | "bottom" | "baseline" | undefined;
  tourGuideCheckboxClass?: string;
  enableDelayInDragging?: boolean;
  extraAction?: (data: any) => ReactNode;
}

function Table<TField, TData = TField>({
  tableData,
  sections,
  fields,
  builder,
  isLoading = false,
  columns,
  rows,
  noDataMessage = "No records found to display",
  startColumn = 0,
  startRow = 0,
  isDraggable,
  onDrag,
  setData,
  total,
  limit,
  paginationAction,
  showOrdering = false,
  customHeaderBg,
  selectableField,
  onSelectAll,
  selectedFields,
  clickableRows,
  isDragDisabled = false,
  showHeader = true,
  keyId,
  thClass = "whitespace-nowrap",
  hideScrollBar = false,
  onSelectField,
  onSelectCategory,
  enableSelections = false,
  enableCategorySelection = false,
  enableSectionList = false,
  tableDataCy,
  sectionTitleClass = "pl-[115px] md:pl-[150px]",
  valign = "middle",
  tourGuideCheckboxClass,
  enableDelayInDragging = false,
  extraAction,
}: TableProps<TField, TData>) {
  const numberOfColumns = columns || fields?.length;
  const sectionListRows =
    sections?.reduce((acc, item: [string, TData[]]) => {
      const totalItems = (item && item[1]?.length) || 0;
      return acc + totalItems;
    }, 0) || 0;
  const totalRows = enableSectionList
    ? sectionListRows
    : tableData?.length > 0
      ? rows || tableData.length
      : 0;
  const [disableDrag, setDisableDrag] = useState(false);
  const [offset, setOffset] = useState(0);
  const tableRender = (tData: TData[]) => {
    const numberOfRows = tData?.length > 0 ? rows || tData.length : 0;
    const columnElements: React.ReactNode[] = [];
    for (let i = startRow; i < startRow + numberOfRows; i += 1) {
      const data: TData = tData[i];
      const rowElements: React.ReactNode[] = [];
      for (let j = startColumn; j < startColumn + numberOfColumns; j += 1) {
        const field = fields[j];
        rowElements.push(
          <td
            key={j}
            className={`py-2 pl-1 text-sm text-pd-gray-600 md:pl-4 ${
              field.name === "action" ? "!w-[5%]" : ""
            }`}
            valign={valign}
          >
            {builder(field, data, i, j)}
          </td>,
        );
      }

      if (isDraggable) {
        /**
         * if isDraggable is true
         */
        columnElements.push(
          <Draggable
            key={i.toString()}
            draggableId={i.toString()}
            index={i}
            isDragDisabled={
              (enableDelayInDragging && disableDrag) || isDragDisabled
            }
          >
            {(provided, snapshot) => (
              <tr
                className={`h-20 space-y-2 rounded border-b-3 border-pd-gray-50 bg-white md:space-x-2 ${
                  snapshot.isDragging ? "table" : ""
                } ${clickableRows?.enabled ? "cursor-pointer" : ""}`}
                key={i}
                ref={provided.innerRef}
                {...provided.dragHandleProps}
                {...provided.draggableProps}
                onClick={
                  clickableRows?.enabled
                    ? () => clickableRows.action(data)
                    : () => null
                }
              >
                <td className="!w-[5%] py-2 pl-1 text-sm text-pd-gray-600 md:pl-4">
                  <div className="flex items-center justify-start gap-2">
                    <div>
                      <HiOutlineViewGrid
                        size={16}
                        color="#BABEC3"
                        fill="#BABEC3"
                      />
                    </div>
                    {enableSelections && (
                      <Checkbox
                        className={`${
                          i === 0 && tourGuideCheckboxClass
                            ? tourGuideCheckboxClass
                            : ""
                        }`}
                        isSelected={selectedFields?.includes(
                          data[keyId as keyof TData] as string,
                        )}
                        onValueChange={() => {
                          if (onSelectField) {
                            onSelectField(data);
                          }
                        }}
                        data-cy={`select_item`}
                      />
                    )}
                    {extraAction && extraAction(data)}
                  </div>
                </td>
                {showOrdering ? (
                  <td className="py-2 pl-1 text-sm text-pd-gray-600 md:pl-4">
                    <span>{offset + (i + 1)}</span>
                  </td>
                ) : null}
                {rowElements}
              </tr>
            )}
          </Draggable>,
        );
      } else {
        columnElements.push(
          <tr
            className={`h-20 space-y-2 rounded border-b-3 border-pd-gray-50 bg-white md:space-x-2 ${
              clickableRows?.enabled ? "cursor-pointer" : ""
            }`}
            key={i}
            onClick={
              clickableRows?.enabled
                ? () => clickableRows.action(data)
                : () => null
            }
          >
            {showOrdering ? (
              <td className="py-2 pl-1 text-sm text-pd-gray-600 md:pl-4">
                <span>{offset + (i + 1)}</span>
              </td>
            ) : null}
            {rowElements}
          </tr>,
        );
      }
    }
    return columnElements;
  };

  const onDragEnd = (
    { destination, source, draggableId }: DropResult,
    items: TData[],
  ) => {
    const data = [...items];
    if (!destination || destination.index === source.index || data.length < 2) {
      return;
    }
    setDisableDrag(true);

    const draggedItem = data[+draggableId];
    data.splice(source.index, 1);
    data.splice(destination.index, 0, draggedItem);
    setData?.(data);
    onDrag?.(data);
    setTimeout(() => {
      setDisableDrag(false);
    }, 500);
  };
  const SectionListContent = () => {
    return (
      <Fragment>
        {sections?.map((section: [string, TData[]], index: number) => {
          const [name, items] = section;
          return (
            <Fragment key={index}>
              <tbody>
                <tr
                  className={`h-[36px] space-y-2 rounded border-b-3 border-pd-gray-50 bg-[#EBF9FC] ${
                    clickableRows?.enabled ? "cursor-pointer" : ""
                  }`}
                >
                  {enableCategorySelection && enableSectionList && (
                    <td key={index} className="pl-1 md:pl-4">
                      <div className="ml-3 flex w-[40px] justify-end">
                        <Tooltip
                          content="Select all items in this category"
                          color="foreground"
                          delay={1000}
                        >
                          <div>
                            <Checkbox
                              isSelected={items.every((item: TData) =>
                                selectedFields?.includes(
                                  item[keyId as keyof TData] as string,
                                ),
                              )}
                              onValueChange={(value) => {
                                if (onSelectCategory) {
                                  onSelectCategory(items, value);
                                }
                              }}
                            />
                          </div>
                        </Tooltip>
                      </div>
                    </td>
                  )}
                  <td
                    colSpan={numberOfColumns + 1}
                    className={`text-xs font-medium leading-6 ${sectionTitleClass}`}
                  >
                    {name}
                  </td>
                </tr>
              </tbody>
              <DragDropContext onDragEnd={(props) => onDragEnd(props, items)}>
                <Droppable droppableId="table">
                  {(provided) => (
                    <tbody
                      className="divide-y"
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                    >
                      {tableRender(items)}
                      {provided.placeholder}
                    </tbody>
                  )}
                </Droppable>
              </DragDropContext>
            </Fragment>
          );
        })}
      </Fragment>
    );
  };
  return (
    <>
      <div className="overflow-x-auto">
        <div
          className={`h-auto w-full overflow-x-auto overflow-y-scroll rounded-lg md:overflow-visible ${
            hideScrollBar ? "hideScrollBar" : ""
          } relative`}
        >
          <div
            className={`absolute min-h-[400px] w-full items-center justify-center ${
              isLoading ? "flex" : "hidden"
            } `}
          >
            <Spinner loading={isLoading} size="lg" />
          </div>

          <div
            className={`h-[300px] items-center justify-center ${
              totalRows === 0 && !isLoading ? "flex" : "hidden"
            }`}
          >
            <div>{noDataMessage}</div>
          </div>

          <div
            className={classNames("w-full overflow-visible", {
              hidden: totalRows === 0 && !isLoading,
            })}
          >
            <table
              data-cy={tableDataCy}
              className={`h-auto w-full table-auto overflow-visible ${
                showHeader
                  ? "border-x-2 border-pd-gray-200 shadow-[0_1px_4px_rgb(0,0,0,0.2)]"
                  : ""
              } `}
            >
              {!!showHeader && (
                <thead
                  className={`border-b-3 border-pd-gray-50 text-left ${
                    customHeaderBg ?? "bg-white"
                  }`}
                >
                  <tr className={`h-[36px]`}>
                    {isDraggable ? (
                      <th
                        scope="col"
                        className="drag text-pd-gray !w-[5%] rounded pl-1 text-left capitalize tracking-wider md:pl-4"
                      >
                        <div className="ml-3 flex w-[40px] justify-end">
                          {enableSelections && (
                            <Checkbox
                              isSelected={selectedFields?.length === totalRows}
                              onValueChange={onSelectAll}
                            />
                          )}
                        </div>
                      </th>
                    ) : null}
                    {showOrdering ? (
                      <th
                        scope="col"
                        className="drag text-pd-gray rounded py-3 pl-1 text-left capitalize tracking-wider md:pl-4"
                      >
                        <BsArrowDownUp />
                      </th>
                    ) : null}
                    {fields?.map((data) => (
                      <th
                        scope="col"
                        className={`text-pd-gray  rounded  pl-1 text-left font-medium capitalize tracking-wider md:pl-4 ${
                          data.name === "action" ? "!w-[20px]" : ""
                        }`}
                        key={Math.random().toString()}
                      >
                        <div className="flex items-center">
                          <p
                            className={`${
                              selectableField === data.name
                                ? `pl-3 text-[14px] ${thClass}`
                                : `text-[14px] ${thClass} ${
                                    data?.className ?? ""
                                  }`
                            }`}
                          >
                            {data.displayName}
                          </p>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
              )}

              {isDraggable ? (
                enableSectionList ? (
                  <SectionListContent />
                ) : (
                  <DragDropContext
                    onDragEnd={(props) => onDragEnd(props, tableData)}
                  >
                    <Droppable droppableId="table">
                      {(provided) => (
                        <tbody
                          className="divide-y"
                          ref={provided.innerRef}
                          {...provided.droppableProps}
                        >
                          {tableRender(tableData)}
                          {provided.placeholder}
                        </tbody>
                      )}
                    </Droppable>
                  </DragDropContext>
                )
              ) : enableSectionList ? (
                <SectionListContent />
              ) : (
                <tbody className="divide-y">{tableRender(tableData)}</tbody>
              )}
            </table>
          </div>
        </div>
      </div>
      {totalRows > 0 && (
        <Pagination
          total={Number(total)}
          currentPageLength={totalRows}
          limit={limit}
          paginationAction={paginationAction}
          handleOffset={setOffset}
        />
      )}
    </>
  );
}

export default Table;
