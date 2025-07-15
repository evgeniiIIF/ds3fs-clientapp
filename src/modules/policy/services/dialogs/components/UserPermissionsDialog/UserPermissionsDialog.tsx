import { FC, useCallback, useEffect, useState } from "react";
import { Text } from "@consta/uikit/Text";
import { IconUser } from "@consta/icons/IconUser";
import { ModalWindow } from "@common/dialogs/modalWindow/ModalWindow";
import { createClassName } from "@share/helpers/styles.helper";
import { policyProxyService } from "../../../../services/policyProxy.service";
import { IUserPermissionsDialogProps } from "../../policyDialogTypes";
import { PrincipalPermissionsTable } from "../../../../components/PrincipalPermissions/PrincipalPermissionsTable";
import { ObjectPermissonsModel, TableItemsData } from "../../../../models/policy.model";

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

  const [currentPage, setCurrentPage] = useState(1);
  const [data, setData] = useState<TableItemsData<ObjectPermissonsModel> | null>(null);
  const [dataLoading, setDataLoading] = useState(false);

  const handleChangePage = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);
    
  useEffect(() => {
    setDataLoading(true);
    (async () => {
      const res = await policyProxyService.getUserObjectPermissons(userId, currentPage);
      if (res.success)
      {
        if (res.data) {
          setData(res.data);
        }
      } else {
        setData(null);
      }
      setDataLoading(false);
    })();
  }, [currentPage, userId]);
  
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
        <div className={cn("body")}>
          <PrincipalPermissionsTable data={data} dataLoading={dataLoading} onPageChanged={handleChangePage}></PrincipalPermissionsTable>
        </div>
      </div>
    </ModalWindow>
  );
};