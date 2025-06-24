import { FC, MouseEvent } from "react";
import { IconFolderOpen } from "@consta/icons/IconFolderOpen";
import { Text } from "@consta/uikit/Text";
import "./ObjectLocationTemplate.scss";
import { useNavigate } from "react-router";
import { cancelSearch } from "@storage/slices/bucketObjects/bucketObjects-action";
import { useAppDispatch } from "@storage/slices/store";

export interface IObjectLocationTemplateProps {
  locationPrefix: string;
}

export const ObjectLocationTemplate: FC<IObjectLocationTemplateProps> = ({ locationPrefix }) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  
  const handleLocationClick = (e: MouseEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(cancelSearch());
    navigate(`?prefix=${locationPrefix}`);
  };

  return (
    <div className="location item-file__prefix col-to-resize" onClick={handleLocationClick}>
      <div className="location__icon">
        <IconFolderOpen size="s" view="link" />
      </div>
      <Text className="location__text item-file__cell-item" view="primary" size="s" weight="regular" lineHeight="m">
        {locationPrefix ? locationPrefix.replace(/\//g, " > ") : " > "}
      </Text>
    </div>
  );
};
