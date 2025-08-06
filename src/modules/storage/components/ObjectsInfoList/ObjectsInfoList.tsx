import { UIText } from "@UIKit";
import { FC, ReactNode } from "react";
import "./ObjectsInfoList.scss";

interface ObjectsInfoItem {
  title: string;
  value: string | ReactNode;
}

interface ObjectsInfoListProps {
  items: ObjectsInfoItem[];
  row?: boolean;
}

export const ObjectsInfoList: FC<ObjectsInfoListProps> = ({ items, row }) => {
  return (
    <ul className="object-info" style={row ? { display: "flex", flexDirection: "row" } : {}}>
      {items.map(({ title, value }, key) => (
        <li className="object-info__item" key={key}>
          <div className="object-info__item-name">
            <UIText view="primary" size="xs">{title}</UIText>
          </div>
          {typeof value === "string" ?
            <div className="object-info__item-value" title={value}>
              <UIText view="secondary" size="s" lineHeight="m">{value}</UIText>
            </div>
            : value
          }

        </li>
      ))}
    </ul>
  );
};