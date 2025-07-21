/* eslint-disable no-console */
import { FC, useCallback, useEffect, useRef, useState } from "react";
import { Table, TableColumn } from "@consta/uikit/Table";
import { Text } from "@consta/uikit/Text";
import { UIButton, UILoader } from "@UIKit";
import { IconUser } from "@consta/icons/IconUser";
import { IconTeam } from "@consta/icons/IconTeam";
import { Pagination } from "@consta/uikit/Pagination";
import { createClassName } from "@share/helpers/styles.helper";
import { ModalWindow } from "@share/services/modals/components/modalWindow/ModalWindow";
import { SearchInput } from "./SearchInput/SearchInput";
import { IAddParticipantsDialogProps } from "../../../../modals/policyDialogTypes";
import { accessRightsService } from "../../../../accessRights.service";
import { IGroupItem, IUserItem, PrincipalType } from "../../../../../models/policy.model";
import { CustomHeader } from "./components/CustomHeader";
import "./PermissionAddPanel.scss";

interface SelectableItem {
  isSelected: boolean;
}
interface ItemRow extends IUserItem, SelectableItem { }

interface GroupRow extends IGroupItem, SelectableItem { }

type Row = ItemRow | GroupRow;

const cssRootName = "permission-add-panel";
const cn = (el: string = "", mod: string = "") => {
  return createClassName(cssRootName, el, mod);
};

export const PermissionAddPanel: FC<IAddParticipantsDialogProps> = ({
  bucketId,
  folderId,
  principalType,
  resolve
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [searchValue, setSearchValue] = useState<string>("");
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [rows, setRows] = useState<(Row)[]>([]);
  const [isRequestRunning, setIsRequestRunning] = useState<boolean>(false);
  const [dataLoading, setDataLoading] = useState<boolean>(false);
  const [dataError, setDataError] = useState<boolean>(false);

  const onSearch = useCallback(async (): Promise<void> => {
    setDataLoading(true);

    const response = await accessRightsService.searchPrincipals(
      principalType,
      searchValue,
      currentPage
    );
    setDataError(!response.success);

    setRows(response.data?.items.map(t => {
      const item: Row = {
        ...t,
        isSelected: selectedMembers.some(s => s === t.id)
      };
      return item;
    }) ?? []);
    setTotalPages(response.data?.totalPages ?? 0);

    setDataLoading(false);
  }, [currentPage, principalType, searchValue, selectedMembers]);

  const searchFunc = useRef(onSearch);
  useEffect(() => {
    searchFunc.current = onSearch;
  }, [onSearch]);  

  useEffect(() => {
    searchFunc.current();
  }, [currentPage]);

  const handleSelectParticipantsClick = async (id: string) => {    
    if (selectedMembers.includes(id)) {
      setSelectedMembers(selectedMembers.filter(item => item !== id));
    } else {
      setSelectedMembers([...selectedMembers, id]);
    }

    const row = rows.find(t => t.id === id);
    if (row) {
      row.isSelected = !(selectedMembers.includes(id));
      setRows([...rows]);
    }
  };

  const handleApply = async () => {
    setIsRequestRunning(true);
    const hasMembers = selectedMembers.length > 0;
    if (hasMembers) {
      try {
        await accessRightsService.addingMembersToGrantAccessRights(selectedMembers, principalType, bucketId, folderId);
      } catch (err) {
        console.error("Error while assigning rights:", err);
      } finally {
        setIsRequestRunning(false);
      }
    }
    resolve({ needReload: hasMembers });
  };

  const CustomFirstColumnCell: FC<{ value: string; row: SelectableItem }> = ({
    value,
    row,
  }) => {
    const IconPrincipal = principalType === PrincipalType.User ? IconUser : IconTeam;

    return (
      <div className="first-column-cell">
        <span className="first-column-cell__icon">
          <IconPrincipal size="s" view={!row.isSelected ? "disabled" : "success"} />
        </span>
        <span className="first-column-cell__value">{value}</span>
      </div>
    );
  };

  const groupColumns: TableColumn<GroupRow>[] = [
    {
      title: null,
      accessor: "name",
      control: () => (
        <CustomHeader
          title={"Наименование группы"}
        />
      ),
      renderCell: (row: GroupRow) => <CustomFirstColumnCell value={row.name} row={row} />,
    },
  ];

  const userColumns: TableColumn<ItemRow>[] = [
    {
      title: null,
      accessor: "name",
      control: () => (
        <CustomHeader
          title={"Логин"}
        />
      ),
      renderCell: (row: ItemRow) => <CustomFirstColumnCell value={row.name} row={row} />,
    },
    {
      title: null,
      accessor: "lastName",
      control: () => (
        <CustomHeader
          title={"Фамилия"}
        />
      ),
    },
    {
      title: null,
      accessor: "firstName",
      control: () => (
        <CustomHeader
          title={"Имя"}
        />
      ),
    },
    {
      title: null,
      accessor: "email",
      control: () => (
        <CustomHeader
          title={"email"}
        />
      ),
    },
  ];

  const customPlaceHolder = () => {
    return (
      dataError ? (
        <Text view="alert">Ошибка получения данных</Text>
      ) : (
        <Text view="secondary">Нет данных</Text>
      )
    );
  };

  const createTableByPrincipal = (type: PrincipalType) => {
    return <>
      {(type === PrincipalType.User) && <Table
        rows={rows as ItemRow[]}
        columns={userColumns}
        stickyHeader
        isResizable
        size="m"
        onRowClick={(item) => handleSelectParticipantsClick(item.id)}
        emptyRowsPlaceholder={customPlaceHolder()}
        className=""
      />}
      {(type === PrincipalType.Group) && <Table
        rows={rows as GroupRow[]}
        columns={groupColumns}
        stickyHeader
        isResizable
        size="m"
        onRowClick={(item) => handleSelectParticipantsClick(item.id)}
        emptyRowsPlaceholder={customPlaceHolder()}
      />}
    </>;
  };

  return (
    <>
      <ModalWindow onClose={resolve}>
        <div className={cn()}>
          <div className={cn("title")}>
            <Text view="secondary" size="l">{principalType === PrincipalType.User ? "Пользователи" : "Группы"}</Text>
          </div>
          <div className={cn("controls")}>
            <div className={cn("controls-search-input")}>
              <SearchInput searchValue={searchValue} setSearchValue={setSearchValue} onSearch={onSearch} />
            </div>
            <div className={cn("controls-button")}>
              {!isRequestRunning ? (
                <UIButton
                  disabled={selectedMembers.length === 0}
                  customVariant="green"
                  label="Применить"
                  onClick={handleApply}
                />
              ) : (
                <div className={cn("apply-spinner")}>
                  <UILoader />
                </div>
              )}
            </div>
          </div>
            <div className={cn("table")}>
              <Text view="primary" size="xs" style={{ marginBottom: "0.5rem" }}>Выбрано пользователей: {selectedMembers.length}</Text>
              {dataLoading ? (
                <div className={cn("table-spinner")}>
                  <UILoader />
                </div>
              ) : (
                <>
                  {createTableByPrincipal(principalType)}
                </>
              )}
            </div>
            <div className={cn("pagination")}>
              <Pagination
                value={currentPage}
                onChange={setCurrentPage}
                items={totalPages}
                visibleCount={5}
                arrows={[true, true]}
                outerMostArrows={[currentPage > 1, currentPage < 5]}
                size="s"
              />
            </div>          
        </div>
      </ModalWindow>
    </>
  );
};
