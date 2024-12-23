import { FC } from "react";
import { Link } from "react-router-dom";

export interface IBucketsNavigationControlProps {
  buckets: string[];
}

export const BucketsNavigationControl: FC<IBucketsNavigationControlProps> = ({
  buckets,
}) => {
  return (
    <>
      <div>Бакеты:</div>
      <div>
        {buckets.map((t, i) => {
          return (
            <div key={i}>
              <div style={{ margin: "4px", fontWeight: "bold" }}>
                <Link to={`buckets/${t}`}>{t}</Link>
              </div>
              <div style={{ margin: "4px", fontWeight: "bold" }}>
                <Link to={`b/${t}`}>{t} (отдельная страница)</Link>
              </div>
              <div>-------</div>
            </div>
          );
        })}
      </div>
    </>
  );
};
