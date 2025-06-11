/* eslint-disable react/prop-types */
import { FC, useEffect, useState } from "react";
import { Table, TableColumn, SortByProps } from "@consta/uikit/Table";
import { getUsers } from "../PermissionModal.constants";
import "./PermissionAddPanel.scss";
import { UIButton, UICheckbox, UIText } from "@UIKit";
import { primaryTextProps, secondaryH3TextProps } from "@share/textProps";
import { IconSelectOpen } from "@consta/icons/IconSelectOpen";
import { IconSelect } from "@consta/icons/IconSelect";
import { IconUser } from "@consta/icons/IconUser";
import { Pagination } from "@consta/uikit/Pagination";
import { SearchInput } from "./SearchInput/SearchInput";

interface PermissionAddPanelProps {
  some?: any;
}

type Row = {
  id: string;
  name: string;
  lastName: string;
  firstName: string;
  email: string;
  isChecked: boolean;
};

type ColumnSortType = "asc" | "desc" | undefined;

interface UIColumnSortButtonProps {
  sortOrder?: ColumnSortType;
}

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

export const PermissionAddPanel: FC<PermissionAddPanelProps> = ({ some }) => {
  const [sortSetting, setSortSetting] = useState<SortByProps<Row> | null>(null);
  const [page, setPage] = useState(1);

  const rows = getUsers;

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

  const columns: TableColumn<Row>[] = [
    {
      title: (
        <UICheckbox
          checked={false}
          onChange={() => {}}
          size="xs"
        />
      ),
      accessor: "isChecked",
      width: 40,
      align: "center",
      renderCell: (row) => (
        <UICheckbox
          checked={row.isChecked}
          onChange={() => {}}
          size="xs"
        />
      ),
    },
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
    <div className="permission-add-panel">
      <div className="permission-add-panel__title">
        <UIText {...secondaryH3TextProps}>Добавление пользователя</UIText>
      </div>
      <div className="permission-add-panel__controls">
        <div className="permission-add-panel__controls-search-input">
          <SearchInput />
        </div>
        <div className="permission-add-panel__controls-button">
          <UIButton customVariant="green" label="Применить" />
        </div>
      </div>
      <div className="permission-add-panel__table">
        <Table
          rows={rows}
          columns={columns}
          onSortBy={setSortSetting} // Оставляем для внутренней логики таблицы
          stickyHeader
          isResizable
          size="m"
        />
      </div>
      <div className="permission-add-panel__pagination">
        <Pagination
          value={page}
          onChange={setPage}
          items={5}
          visibleCount={5}
          arrows={[true, true]}
          outerMostArrows={[page > 1, page < 5]}
        />
      </div>
    </div>
  );
};
