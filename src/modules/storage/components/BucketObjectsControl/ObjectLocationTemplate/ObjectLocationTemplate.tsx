import { FC, MouseEvent } from "react";
import { IconFolderOpen } from "@consta/icons/IconFolderOpen";
import { Text } from "@consta/uikit/Text";

export interface IObjectLocationTemplateProps {
  onClick(e: MouseEvent<HTMLElement>): void;
  locationPrefix: string;
}

export const ObjectLocationTemplate: FC<IObjectLocationTemplateProps> = ({ onClick, locationPrefix }) => {
  const handleLocationClick = (e: MouseEvent<HTMLElement>) => {
    onClick(e);
  }

  return (
    <div className="item-file__prefix" onClick={handleLocationClick} style={{ overflow: "hidden", display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "flex-start" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}><IconFolderOpen size="s" view="link" style={{ marginRight: "8px" }}>
        </IconFolderOpen>
        </div>
      <Text className="item-file__cell-item" view="primary" size="s" weight="regular" lineHeight="m" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
        {locationPrefix ? locationPrefix.replace(/\//g, " > ") : " > "}
      </Text>
    </div>
  );
};
