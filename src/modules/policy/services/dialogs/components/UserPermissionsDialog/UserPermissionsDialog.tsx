import { FC, useEffect, useState } from "react";
import { Text } from "@consta/uikit/Text";
import { IconUser } from "@consta/icons/IconUser";
import { ModalWindow } from "@common/dialogs/modalWindow/ModalWindow";
import { createClassName } from "@share/helpers/styles.helper";
import { policyProxyService } from "../../../../services/policyProxy.service";
import { IUserPermissionsDialogProps } from "../../policyDialogTypes";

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
  const [totalPages, setTotalPages] = useState(0);
    
  useEffect(() => {
    (async () => {
      const res = await policyProxyService.getUserObjectPermissons(userId, currentPage);
      if (res.success)
      {
        if (res.data) {
          setTotalPages(res.data.totalPages);
        }
      } else {
        //
      }
    })();
  }, [currentPage]);
  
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
        </div>
      </div>
    </ModalWindow>
  );
};