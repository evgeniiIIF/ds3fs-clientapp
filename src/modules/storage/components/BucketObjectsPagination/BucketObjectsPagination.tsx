import { Pagination } from "@consta/uikit/Pagination";
import { updateSearchParams } from "@storage/slices/bucketObjects/bucketObjects-action";
import { useAppDispatch, useAppSelector } from "@storage/slices/store";
import { useEffect } from "react";
import "./BucketObjectsPagination.scss";

export const BucketObjectsPagination = () => {
  const dispatch = useAppDispatch();
  const { search } = useAppSelector(state => state.bucketObjects);

  const { pageNumber, pageSize } = search.params;
  const totalPages = Math.max(
    1,
    Math.ceil((search.results.allObjectCount ?? 0) / pageSize)
  );
  const actualPage = Math.min(pageNumber, totalPages);

  useEffect(() => {
    if (actualPage !== pageNumber) {
      dispatch(updateSearchParams({ pageNumber: actualPage }));
    }
  }, [actualPage, pageNumber, dispatch]);

  if (!search.isSearch) {
    return null;
  }

  const changePageNumber = (value: number) => {
    if (value === pageNumber) {
      return;
    }
    dispatch(updateSearchParams({ pageNumber: value }));
  };

  return (
    <div className="bucket-control__pagination">
      <Pagination
        value={pageNumber}
        onChange={changePageNumber}
        items={totalPages}
        visibleCount={10}
        arrows={[true, true]}
        outerMostArrows={[{}, {}]}
        size="s"
      />
    </div>
  );
};
