import { FC, MouseEvent } from "react";
import { IconFolderOpen } from "@consta/icons/IconFolderOpen";
import { Text } from "@consta/uikit/Text";
import "./ObjectLocationTemplate.scss"

export interface IObjectLocationTemplateProps {
  onClick(e: MouseEvent<HTMLElement>): void;
  locationPrefix: string;
}

export const ObjectLocationTemplate: FC<IObjectLocationTemplateProps> = ({ onClick, locationPrefix }) => {
  const handleLocationClick = (e: MouseEvent<HTMLElement>) => {
    e.preventDefault()
    e.stopPropagation()
    onClick(e);
  }

  return (
    <a className="location item-file__prefix col-to-resize" href={`${window.location.pathname}?prefix=${locationPrefix}`} onClick={handleLocationClick}>
      <div className="location__icon">
        <IconFolderOpen size="s" view="link" />
      </div>
      <Text className="location__text item-file__cell-item" view="primary" size="s" weight="regular" lineHeight="m">
        {locationPrefix ? locationPrefix.replace(/\//g, " > ") : " > "}
      </Text>
    </a>
  );
};
