/* eslint-disable react/prop-types */
import { FC, useEffect, useState } from "react";
import { Table, TableColumn, SortByProps } from "@consta/uikit/Table";
import { getUsers } from "../PermissionModal.constants";
import "./PermissionAddPanel.scss";
import { UIButton, UIText } from "@UIKit";
import { primaryTextProps, secondaryH3TextProps } from "@share/textProps";
import { IconSelectOpen } from "@consta/icons/IconSelectOpen";
import { IconSelect } from "@consta/icons/IconSelect";
import { IconUser } from "@consta/icons/IconUser";
import { Pagination } from "@consta/uikit/Pagination";
import { SearchInput } from "./SearchInput/SearchInput";
import { AccessRightsTableTabs } from "../../accessRightsDialog/AccessRightsDialog";
import { ModalWindow } from "@common/dialogs/modalWindow/ModalWindow";
import { IAddParticipantsDialogProps } from "../../../policyDialogTypes";
import { accessRightsService } from "../../../../accessRights.service";
import { IUserItem } from "../../../../../models/policy.model";

interface PermissionAddPanelProps {
  membersType: AccessRightsTableTabs;
  some?: any;
}

type Row = {
  id: string;
  name: string;
  lastName: string;
  firstName: string;
  email: string;
};

type ColumnSortType = "asc" | "desc" | undefined;

interface UIColumnSortButtonProps {
  sortOrder?: ColumnSortType;
}

const VISIBLE_ITEMS = 10;

const UIColumnSortButton: FC<UIColumnSortButtonProps> = ({ sortOrder }) => {
  return (
    <div className="ui-column-sort-button">
      <IconSelectOpen
        size="xs"
        view={sortOrder === "asc" ? "secondary" : "disabled"}
      />
      <IconSelect
        size="xs"
        view={sortOrder === "desc" ? "secondary" : "disabled"}
      />
    </div>
  );
};

const CustomHeader: FC<{
  title: React.ReactNode;
  accessor: keyof Row;
  sortable?: boolean;
  sortSetting: SortByProps<Row> | null;
  onSort: (accessor: keyof Row) => void;
}> = ({ title, accessor, sortable, sortSetting, onSort }) => {
  const isActive = sortSetting?.sortingBy === accessor;
  const sortOrder = isActive ? sortSetting?.sortOrder : undefined;

  return (
    <div
      className="custom-header"
      onClick={() => sortable && onSort(accessor)}
      style={{ cursor: sortable ? "pointer" : "default" }}
    >
      {sortable && (
        <span className="custom-header__sort-button">
          <UIColumnSortButton sortOrder={sortOrder} />
        </span>
      )}
      <span className="custom-header__title">
        <UIText {...primaryTextProps}>{title}</UIText>
      </span>
    </div>
  );
};

export const PermissionAddPanel: FC<IAddParticipantsDialogProps> = ({ 
  bucketId,
  folderId,
  membersType,
  resolve
}) => {
  const [sortSetting, setSortSetting] = useState<SortByProps<Row> | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [searchValue, setSearchValue] = useState<string>("");
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  //ToDO переделать, потому что может быть ещё groupItem
  const [rows, setRows] = useState<IUserItem[]>([]);

  const onSearch = async (): Promise<void> => {
    const response = await accessRightsService.getMembers(
      membersType,
      searchValue, 
      currentPage,
      VISIBLE_ITEMS
    );
    if (response) {
      setRows(response.items);
      setTotalPages(response.totalPages);
    }

  };

  useEffect(() => {
    onSearch();
  }, []);

  useEffect(() => {
    onSearch();
  }, [currentPage]);

  // const rows = getUsers;

  const handleSort = (accessor: keyof Row) => {
    setSortSetting((prev) => {
      if (prev?.sortingBy === accessor) {
        if (prev.sortOrder === "asc") {
          return {
            sortingBy: accessor,
            sortOrder: "desc",
          };
        }
        return null;
      }
      return {
        sortingBy: accessor,
        sortOrder: "asc",
      };
    });
  };

  const handleSelectParticipantsClick = async (id: string) => {
    if (selectedMembers.includes(id)) {
      setSelectedMembers(selectedMembers.filter(item => item !== id));
    } else {
      setSelectedMembers([...selectedMembers, id]);
    }
  };

  const handleOnAplly = async () => {
    if (selectedMembers.length > 0) {
      try {
        await accessRightsService.addingMembersToGrantAccessRights(selectedMembers, membersType, bucketId, folderId);
      } catch (err) {
        console.error("Error while assigning rights:", err);
      }
    }
    resolve();
  };

  const CustomFirstColumnCell: FC<{ value: string; row: Row }> = ({
    value,
    row,
  }) => {
    return (
      <div className="first-column-cell">
        <span className="first-column-cell__icon">
          <IconUser
            size="s"
            view="ghost"
            onClick={() => console.log("Row clicked:", row)}
          />
        </span>
        <span className="first-column-cell__value">{value}</span>
      </div>
    );
  };

  const groupColumns: TableColumn<Row>[] = [
    {
      title: null,
      accessor: "name",
      control: ({ column }) => (
        <CustomHeader
          title={"Название"}
          accessor="name"
          sortable={true}
          sortSetting={sortSetting}
          onSort={handleSort}
        />
      ),
      renderCell: (row) => <CustomFirstColumnCell value={row.name} row={row} />,
    },
  ];

  const userColumns: TableColumn<Row>[] = [
    {
      title: null,
      accessor: "name",
      control: ({ column }) => (
        <CustomHeader
          title={"Логин"}
          accessor="name"
          sortable={true}
          sortSetting={sortSetting}
          onSort={handleSort}
        />
      ),
      renderCell: (row) => <CustomFirstColumnCell value={row.name} row={row} />,
    },
    {
      title: null,
      accessor: "lastName",
      control: ({ column }) => (
        <CustomHeader
          title={"Фамилия"}
          accessor="lastName"
          sortable={true}
          sortSetting={sortSetting}
          onSort={handleSort}
        />
      ),
    },
    {
      title: null,
      accessor: "firstName",
      control: ({ column }) => (
        <CustomHeader
          title={"Имя"}
          accessor="firstName"
          sortable={true}
          sortSetting={sortSetting}
          onSort={handleSort}
        />
      ),
    },
    {
      title: null,
      accessor: "email",
      width: 150,
      control: ({ column }) => (
        <CustomHeader
          title={"email"}
          accessor="email"
          sortable={true}
          sortSetting={sortSetting}
          onSort={handleSort}
        />
      ),
    },
  ];

  useEffect(() => {
    console.log("sortSetting", sortSetting);
  }, [sortSetting]);

  return (
    <ModalWindow onClose={resolve}>
      <div className="permission-add-panel">
        <div className="permission-add-panel__title">
          <UIText {...secondaryH3TextProps}>{membersType === AccessRightsTableTabs.USERS ? "Добавление пользователей" : "Добавление групп"}</UIText>
        </div>
        <div className="permission-add-panel__controls">
          <div className="permission-add-panel__controls-search-input">
            <SearchInput searchValue={searchValue} setSearchValue={setSearchValue} onSearch={onSearch}/>
          </div>
          <div className="permission-add-panel__controls-button">
            <UIButton customVariant="green" label="Применить" onClick={handleOnAplly} />
          </div>
        </div>
        <div className="permission-add-panel__table">
          <Table
            rows={rows}
            columns={membersType === AccessRightsTableTabs.USERS ? userColumns : groupColumns}
            onSortBy={setSortSetting} // Оставляем для внутренней логики таблицы
            stickyHeader
            isResizable
            size="m"
            onRowClick={(item) => handleSelectParticipantsClick(item.id)}
          />
        </div>
        <div className="permission-add-panel__pagination">
          <Pagination
            value={currentPage}
            onChange={setCurrentPage}
            items={totalPages}
            visibleCount={5}
            arrows={[true, true]}
            outerMostArrows={[currentPage > 1, currentPage < 5]}
          />
        </div>
      </div>
    </ModalWindow>
  );
};
