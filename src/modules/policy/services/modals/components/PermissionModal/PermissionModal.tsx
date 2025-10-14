import { FC } from "react";
import { Text } from "@consta/uikit/Text";
import { IconFolderClosed } from "@consta/icons/IconFolderClosed";
import { IconDataNull } from "@consta/icons/IconDataNull";
import { getFolderPrefixWithoutLastSlash } from "@share/helpers";
import { createClassName } from "@share/helpers/styles.helper";
import { ModalWindow } from "@share/services/modals/components/modalWindow/ModalWindow";
import { BucketTreeFolder } from "@storage/models";
import { IAccessRightsDialogProps } from "../../policyModalTypes";
import { PermissionTable } from "./PermissionTable/PermissionTable";
import "./PermissionModal.scss";

const cssRootName = "permission-modal";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

const objectIsBucket = (folder: BucketTreeFolder | null) => {
  return !folder || folder.prefix === "/" || folder.prefix === "";
};

export const PermissionModal: FC<IAccessRightsDialogProps> = ({
  bucketId,
  bucketName,
  folder,
  resolve,
  isVerBucket,
}) => {
  const isBucket = objectIsBucket(folder);
  const folderId = isBucket ? "" : folder?.id ?? "";
  const wrongData = !isBucket && !folderId && folder?.prefix;
  const objectName = !isBucket ? (folder?.name ?? "") : "Права на бакет";
  const description = !isBucket ? getFolderPrefixWithoutLastSlash(folder?.prefix ?? "") : bucketName;

  return (
    <ModalWindow onClose={resolve}>
      <div className={cn()}>
        <div className={cn("title")}>
          <Text view="secondary" size="l">Назначение прав</Text>
        </div>
        <div className={cn("info")}>
          <div className={cn("info-icon")}>
            {folderId
              ? <IconFolderClosed view="ghost" size="l" />
              : <IconDataNull view="ghost" size="l" />
            }
          </div>
          <div className={cn("info-texts")}>
            <div className={cn("info-name")}>
              <Text view="secondary" size="s">{objectName}</Text>
            </div>
            <div className={cn("info-path")}>
              {description.split(/(\/)/).map((item, index) => {
                return (
                  <Text key={index} view="primary" size="s">
                    {item}
                  </Text>
                );
              })}
            </div>
          </div>
        </div>
        <div className={cn("body")}>
          {!wrongData ? <PermissionTable
            bucketId={bucketId}
            folderId={folderId}
            isActive={true}
            isVerBucket={isVerBucket}
          /> :
            <>Некорретные данные о папке</>
          }
        </div>
      </div>
    </ModalWindow>
  );
};
