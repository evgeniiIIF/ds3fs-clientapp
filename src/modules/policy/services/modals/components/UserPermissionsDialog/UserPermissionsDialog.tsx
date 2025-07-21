import { FC, useCallback, useEffect, useState } from "react";
import { Text } from "@consta/uikit/Text";
import { IconUser } from "@consta/icons/IconUser";
import { createClassName } from "@share/helpers/styles.helper";
import { ModalWindow } from "@share/services/modals/components/modalWindow/ModalWindow";
import { t } from "i18next";
import { policyProxyService } from "../../../../services/policyProxy.service";
import { IUserPermissionsDialogProps } from "../../../modals/policyDialogTypes";
import { PrincipalPermissionsTable } from "../PermissionModal/PrincipalPermissions/PrincipalPermissionsTable";
import { ObjectPermissionsModel, PrincipalUserType, TableItemsData } from "../../../../models/policy.model";
import "./UserPermissionsDialog.scss";
import { PermissionObject } from "../PermissionModal/PermissionModal.constants";

const cssRootName = "user-permissions-dialog";

const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export const UserPermissionsDialog: FC<IUserPermissionsDialogProps> = ({
  userId,
  userName,
  userLogin,
  resolve
}) => {
  const [currentFoldersPage, setCurrentFoldersPage] = useState(1);
  const [currentBucketsPage, setCurrentBucketsPage] = useState(1);
  const [principalUserType, setPrincipalUserType] = useState<PrincipalUserType>(PrincipalUserType.Folders);
  const [foldersData, setFoldersData] = useState<TableItemsData<ObjectPermissionsModel> | null>(null);
  const [bucketsData, setBucketsData] = useState<TableItemsData<ObjectPermissionsModel> | null>(null);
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

  useEffect(() => {
    setDataLoading(true);
    (async () => {
      const res = await policyProxyService.getUserFoldersPermissons(userId, currentFoldersPage, 6);
      if (res.success) {
        if (res.data) {
          setFoldersData(res.data);
        }
      } else {
        setFoldersData(null);
      }
      setDataLoading(false);
    })();
  }, [currentFoldersPage, userId]);

  useEffect(() => {
    setDataLoading(true);
    (async () => {
      const res = await policyProxyService.getUserBucketsPermissons(userId, currentBucketsPage, 6);
      if (res.success) {
        if (res.data) {
          setBucketsData(res.data);
        }
      } else {
        setBucketsData(null);
      }
      setDataLoading(false);
    })();
  }, [currentBucketsPage, userId]);

  return (
    <ModalWindow onClose={resolve}>
      <div className={cn()}>
        <div className={cn("title")}>
          <Text view="secondary" size="l">Доступы пользователя к папкам</Text>
        </div>
        <div className={cn("info")}>
          <div className={cn("info-icon")}>
            <IconUser view="ghost" size="l" />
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