import React from "react";
import { Text } from "@consta/uikit/Text";
import { Trans } from "react-i18next";
import { UIText } from "@UIKit";
import { createClassName } from "@share/helpers/styles.helper";
import "./FormatLogMessage.scss";
import { LogEvent } from "@activityLog/models/log.model";
import { resolveI18nKey } from "@activityLog/helpers/resolveI18nKey.helper";

const cssRootName = "format-log-message";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

interface Props {
  event: LogEvent;
  onUserClick?: (userName: string) => void;
  onObjectClick?: (objectName: string) => void;
  onParentObject?: (folderName: string) => void;
  isFolder: boolean;
  disableUserLink?: boolean;
  disableObjectLink?: boolean;
  disableParentObjectLink?: boolean;
}

export const FormatLogMessage: React.FC<Props> = ({
  event,
  onUserClick,
  onObjectClick,
  onParentObject,
  isFolder,
  disableUserLink = false,
  disableObjectLink = false,
  disableParentObjectLink = false,
}) => {

  const Clickable: React.FC<{ onClick?: (v: string) => void; children: React.ReactNode; disabled?: boolean }> = ({
    onClick,
    children,
    disabled = false,
  }) => {
    if (disabled) {
      return <UIText size="s" className={cn()}>{`«${children}»`}</UIText>;
    }

    return (
      <Text
        size="s"
        view="link"
        onClick={() => onClick?.(String(children))}
        style={{ cursor: "pointer" }}
        className={cn("link")}
      >
        {`«${children}»`}
      </Text>
    );
  };

  Clickable.displayName = "ClickableText";

  const components: Record<string, React.ReactElement> = {
    user: <Clickable onClick={onUserClick} disabled={disableUserLink}>{event.userName}</Clickable>,
    object: <Clickable onClick={onObjectClick} disabled={disableObjectLink}>{event.targetObjectName}</Clickable>,
    parentObject: <Clickable onClick={onParentObject} disabled={disableParentObjectLink}>{event.parentFolderName}</Clickable>,
  };

  return (
    <UIText size="s" className={cn()}>
      <Trans
        i18nKey={resolveI18nKey(event, isFolder)}
        values={{
          user: event.userName,
          object: event.targetObjectName,
          parentObject: event.parentFolderName ?? "",
        }}
        components={components}
      />
    </UIText>
  );
};
