import { UIText } from "@UIKit";
import { FC, ReactNode, useState } from "react";
import { IconCopy } from "@consta/icons/IconCopy";
import { IconShare } from "@consta/icons/IconShare";
import { Button } from "@consta/uikit/Button";
import { Text } from "@consta/uikit/Text";
import { copyText } from "@storage/helper/ui.helper";
import "./ObjectsInfoList.scss";

interface ObjectsInfoItem {
  title: string;
  value: string | ReactNode;
}

interface ObjectsInfoListProps {
  items: ObjectsInfoItem[];
  row?: boolean;
  id?: string;
}

export const ObjectsInfoList: FC<ObjectsInfoListProps> = ({ items, row, id }) => {
  const [showId, setShowId] = useState<boolean>(false);
  const handleShowButtonClick = () => {
    setShowId(!showId);
  };

  const copyIdHandler = (id: string) => {
    copyText(id);
  };  

  return (
    <>
      <ul className="object-info" style={row ? { display: "flex", flexDirection: "row" } : {}}>
        {items.map(({ title, value }, key) => (
          <li className="object-info__item" key={key}>
            <div className="object-info__item-name">
              <UIText view="primary" size="xs">{title}</UIText>
            </div>
            <div className="object-info__item-value">
              <UIText view="secondary" size="s" lineHeight="m">{value}</UIText>
            </div>
          </li>
        ))}
      </ul>
      {(!row && !!id) && <div style={{ display: "flex", flexDirection: "row", padding: "14px 24px 16px", borderTop: "1px solid whitesmoke" }}>
        <div>
          <Button iconLeft={IconShare} size="xs" view="clear" onClick={handleShowButtonClick}></Button>
        </div>
        {showId && <div style={{ display: "flex", flexDirection: "row", marginLeft: "2px", width: "100%", alignItems: "center" }}>
          <div style={{ paddingRight: "4px" }}>
            <Text view="primary" size="xs">ID:</Text>            
          </div>
          <input readOnly type="text" className="object-info__sys-data-input" value={id} />
          <Button onClick={() => copyIdHandler(id)} iconLeft={IconCopy} size="xs"></Button>
        </div>}
      </div>}
    </>
  );
};