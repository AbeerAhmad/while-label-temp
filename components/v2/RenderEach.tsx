import React, { Children, Fragment, ReactNode } from "react";

import Spinner from "./Spinner";

interface Props<T> {
  render: (item: T, index: number) => ReactNode;
  of: T[];
  empty?: ReactNode | string;
  loading?: boolean;
}

const RenderEach = <T,>({ render, of, empty, loading }: Props<T>) => {
  if (loading) {
    return (
      <Fragment>
        <div className="flex min-h-[200px] items-center justify-center">
          <Spinner size="lg" loading={loading} />
        </div>
      </Fragment>
    );
  }
  if (of?.length === 0) {
    return empty ? <div>{empty}</div> : <div>No results found</div>;
  }
  return (
    <Fragment>
      {Children.toArray(of.map((item, index) => render(item, index)))}
    </Fragment>
  );
};

export default RenderEach;
