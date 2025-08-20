import { createClassName } from "@share/helpers/styles.helper";
import { UILoader, UIText } from "@UIKit";
import { Button } from "@consta/uikit/Button";
import { useTranslation } from "react-i18next";
import { FC } from "react";
import "./ActivityLogContent.scss";
import { format } from "date-fns";
import { getFileNameByPrefix, getFolderNameByPrefix, isFolderPrefix } from "@share/helpers";
import { GlobalModalService } from "@share/services";
import { FormatLogMessage } from "../FormatLogMessage/FormatLogMessage";
import { ILogGroup } from "../ActivityLog/ActivityLog";

const cssRootName = "activity-log-content";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export interface ActivityLogContentProps {
  logGroups: ILogGroup[];
  innerRef: React.RefObject<HTMLDivElement>;
  loading: boolean;
  isInitialLoad: boolean;
  error: boolean;
  retry: () => void;
}

export const ActivityLogContent: FC<ActivityLogContentProps> = ({ logGroups, innerRef, loading, isInitialLoad, error, retry }) => {
  const { t } = useTranslation();

  const renderLogGroup = () => {
    return logGroups.map(({ date, formattedDate, logs }) => (
      <div key={date} className={cn("group")}>
        <UIText className={cn("group-date")}>{formattedDate}</UIText>
        <div className={cn("logs")}>
          {logs.map((log, i) => {
            const isFolder = isFolderPrefix(log.objectNameFromLog);
            const targetName = isFolder
              ? getFolderNameByPrefix(log.objectNameFromLog)
              : getFileNameByPrefix(log.objectNameFromLog);
            const parentName = log.parentNameFromLog ? getFolderNameByPrefix(log.parentNameFromLog) : "";

            return (
              <div key={i} className={cn("log")}>
                <UIText size="s" className={cn("log-date")}>
                  {format(new Date(log.createdDate), "HH:mm")}
                </UIText>
                <FormatLogMessage
                  event={{
                    type: log.operationName,
                    userName: log.userName,
                    targetObjectName: targetName,
                    parentFolderName: parentName,
                  }}
                  onUserClick={() => GlobalModalService.showUserInfoDialog(log.userId)}
                  disableObjectLink
                  disableParentObjectLink
                  isFolder={isFolder}
                />
              </div>
            );
          })}
        </div>
      </div>
    ));
  };

  return (
    <div className={cn()} ref={innerRef}>
      {renderLogGroup()}
      <div className={cn("response-info", (isInitialLoad || !logGroups.length) ? "initial-load" : "")}>
        {loading && (
          <UILoader></UILoader>
        )}
        {!loading && !logGroups.length && !error && (
          <UIText view="normal" size="l" className={cn("no-data")}>{t("logs.noLogs")}</UIText>
        )}
        {!isInitialLoad && error && (
          <div  className={cn("error")}>
            <UIText size="l" view="alert" className="error-bottom">
              {t("logs.loadError")}
            </UIText>
            <Button
              form="round"
              onClick={retry}
              label={t("logs.retry")}
            />
          </div>
        )}
      </div>
    </div>
  );
};