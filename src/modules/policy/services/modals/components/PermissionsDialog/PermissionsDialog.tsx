import { FC, useCallback, useEffect, useMemo, useState } from "react";
import { Text } from "@consta/uikit/Text";
import { IconUser } from "@consta/icons/IconUser";
import { createClassName } from "@share/helpers/styles.helper";
import { ModalWindow } from "@share/services/modals/components/modalWindow/ModalWindow";
import { PrincipalType } from "@share/models/member.model";
import { PaginationResult } from "@core/api";
import { t } from "i18next";
import { IconTeam } from "@consta/icons/IconTeam";
import { policyProxyService } from "../../../policyProxy.service";
import { IPermissionsDialogProps } from "../../policyModalTypes";
import { PrincipalPermissionsTable } from "../PermissionModal/PrincipalPermissions/PrincipalPermissionsTable";
import { ObjectPermissionsModel, PrincipalUserType } from "../../../../models/policy.model";
import "./PermissionsDialog.scss";
import { PermissionObject } from "../PermissionModal/PermissionModal.constants";

const cssRootName = "permissions-dialog";

const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export const PermissionsDialog: FC<IPermissionsDialogProps> = ({
  userId,
  userName,
  userLogin,
  principalType,
  resolve
}) => {
  const [currentFoldersPage, setCurrentFoldersPage] = useState(1);
  const [currentBucketsPage, setCurrentBucketsPage] = useState(1);
  const [principalUserType, setPrincipalUserType] = useState<PrincipalUserType>(PrincipalUserType.Folders);
  const [foldersData, setFoldersData] = useState<PaginationResult<ObjectPermissionsModel> | null>(null);
  const [bucketsData, setBucketsData] = useState<PaginationResult<ObjectPermissionsModel> | null>(null);
  const [dataLoading, setDataLoading] = useState(false);
  const tabs = Object.values(PrincipalUserType);

  const getPrincipalUserTypeName = (type: PrincipalUserType) => {
    return t(`texts.${type}`);
  };

  const handleChangeFoldersPage = useCallback((page: number) => {
    setCurrentFoldersPage(page);
  }, []);

  const handleChangeBucketsPage = useCallback((page: number) => {
    setCurrentBucketsPage(page);
  }, []);

  const title = useMemo(() => {
    switch (principalType) {
      case PrincipalType.Group:
        return "Доступы группы пользователей";

      case PrincipalType.User:
        return "Доступы пользователя";
    }
  }, [principalType]);

  useEffect(() => {
    setDataLoading(true);
    (async () => {
      const res = await policyProxyService.getFoldersPermissons(userId, principalType, currentFoldersPage, 6);
      if (res.success) {
        if (res.data) {
          setFoldersData(res.data);
        }
      } else {
        setFoldersData(null);
      }
      setDataLoading(false);
    })();
  }, [currentFoldersPage, userId, principalType]);

  useEffect(() => {
    setDataLoading(true);
    (async () => {
      const res = await policyProxyService.getUserBucketsPermissons(userId, principalType, currentBucketsPage, 6);
      if (res.success) {
        if (res.data) {
          setBucketsData(res.data);
        }
      } else {
        setBucketsData(null);
      }
      setDataLoading(false);
    })();
  }, [currentBucketsPage, userId, principalType]);

  return (
    <ModalWindow onClose={resolve}>
      <div className={cn()}>
        <div className={cn("title")}>
          <Text view="secondary" size="l">{title}</Text>
        </div>
        <div className={cn("info")}>
          <div className={cn("info-icon")}>
            {principalType === PrincipalType.Group
              ? <IconTeam view="ghost" size="l" />
              : <IconUser view="ghost" size="l" />}
          </div>
          <div className={cn("info-texts")}>
            <div className={cn("info-name")}>
              <Text view="secondary" size="s">{userName}</Text>
            </div>
            <div className={cn("info-path")}>
              <Text view="primary" size="s">{userLogin}</Text>
            </div>
          </div>
        </div>
        <div className={cn("tabs")}>
          {tabs.map(tab => (
            <div
              key={tab}
              onClick={() => setPrincipalUserType(tab)}
              className={`${cn("tab")} ${principalUserType === tab ? cn("tab", "active") : ""}`}
            >
              <Text view={principalUserType === tab ? "secondary" : "primary"}>{getPrincipalUserTypeName(tab)}</Text>
            </div>
          ))}
        </div>
        <div className={cn("body")}>
          {principalUserType === PrincipalUserType.Folders
            ? <PrincipalPermissionsTable
              data={foldersData}
              dataLoading={dataLoading}
              onPageChanged={handleChangeFoldersPage}
              permissionObject={PermissionObject.Folder}
            />
            : <PrincipalPermissionsTable
              data={bucketsData}
              dataLoading={dataLoading}
              onPageChanged={handleChangeBucketsPage}
              permissionObject={PermissionObject.Bucket}
            />}
        </div>
      </div>
    </ModalWindow>
  );
};