import { FC, useMemo, useState } from "react";
// import {
//   columns,
//   data,
//   PermissionTableColType,
// } from "../PermissionModal.constants";
import { UIButton, UICheckbox, UITable, UIText } from "@UIKit";
import { primaryTextProps } from "@share/textProps";
import "./PermissionTable.scss";
import { IconAdd } from "@consta/icons/IconAdd";
import {
  defaultData,
  DefaultDataItem,
  PermissionTableColType,
} from "../PermissionModal.constants";
// import { PermissionTableRow } from "./PermissionTableRow/PermissionTableRow";
// import { PermissionTableRowGroup } from "./PermissionTableRowGroup/PermissionTableRowGroup";
import { ColumnDef } from "@tanstack/react-table";
import { PermissionTableRowItemName } from "./PermissionTableRow/PermissionTableRowItemName/PermissionTableRowItemName";
import { PermissionTableDatepicker } from "./PermissionTableDatepicker/PermissionTableDatepicker";

interface PermissionTableProps {
  isActive: boolean;
  openAddPanel: () => void;
}

export enum PermissionTableTabs {
  USERS = "users",
  GROUPS = "groups",
}

const permissions = [
  {
    id: "download",
    heder: "Скачивание",
  },
  {
    id: "view",
    heder: "Просмотр",
  },
  {
    id: "edit",
    heder: "Редактирование",
  },
  {
    id: "delete",
    heder: "Удаление",
  },
  {
    id: "view-versions",
    heder: "Просмотр версий",
  },
  {
    id: "assign-rights",
    heder: "Назначение прав",
  },
];

export const PermissionTable: FC<PermissionTableProps> = ({
  isActive,
  openAddPanel,
}) => {
  const [currentTab, setCurrentTab] = useState<PermissionTableTabs>(
    PermissionTableTabs.USERS
  );

  const setCurrentTab1 = (str: any) => {
    setCurrentTab(str);
    console.log(str);
  };

  const tableData = useMemo<DefaultDataItem[]>(() => {
    return defaultData.items;
  }, [defaultData]);

  const changeActions = (id: DefaultDataItem["id"]) => {
    console.log(id);
  };

  const columns = useMemo<ColumnDef<DefaultDataItem>[]>(() => {
    const booleanColumns = permissions.map(
      (item): ColumnDef<DefaultDataItem> => {
        return {
          accessorKey: "actions",
          id: item.id,
          header: () => <UIText {...primaryTextProps}>{item.heder}</UIText>,
          cell: ({ row }) => (
            <div className="cell">
              <UICheckbox
                checked={row.original.actions.includes(item.heder)}
                onChange={(e) => changeActions(row.original.id)}
              />
            </div>
          ),
          meta: { type: PermissionTableColType.BOOLEAN },
        };
      }
    );

    return [
      {
        accessorKey: "principalName",
        header: () => (
          <UIText {...primaryTextProps}>
            {currentTab === PermissionTableTabs.USERS ? "ФИО" : "Наименование"}
          </UIText>
        ),
        cell: ({ row }) => (
          <PermissionTableRowItemName
            isActive={true}
            text={row.original.principalName}
          />
        ),
        meta: { type: PermissionTableColType.INFO },
        // enableResizing: false,
      },
      ...booleanColumns,
      {
        accessorKey: "validityPeriod",
        header: () => <UIText {...primaryTextProps}>Дата</UIText>,
        cell: ({ getValue }) => {
          const value = getValue<string | null>();
          return <PermissionTableDatepicker value={value} />;
        },
        meta: { type: PermissionTableColType.DATE },
      },
    ];
  }, [currentTab]);

  return (
    <div className="permission-table">
      <div className="permission-table__controls">
        <div className="permission-table__tabs">
          <div
            className={`permission-table__tab ${currentTab === PermissionTableTabs.USERS ? "permission-table__tab--active" : ""}`}
            onClick={() => setCurrentTab1(PermissionTableTabs.USERS)}
          >
            <UIText {...primaryTextProps} view="primary">
              Пользователи
            </UIText>
          </div>
          <div
            className={`permission-table__tab ${currentTab === PermissionTableTabs.GROUPS ? "permission-table__tab--active" : ""}`}
            onClick={() => setCurrentTab1(PermissionTableTabs.GROUPS)}
          >
            <UIText {...primaryTextProps} view="primary">
              Группы
            </UIText>
          </div>
        </div>
        <div className="permission-table__controls-checkbox">
          <UICheckbox
            checked={false}
            label="Показать права на вышестоящие элементы"
            onChange={() => {}}
            size="xs"
          />
        </div>
        <div className="permission-table__controls-button">
          <UIButton
            label={"Добавить"}
            iconLeft={IconAdd}
            onClick={openAddPanel}
            view="primary"
          />
        </div>
      </div>
      <div className="permission-table__table">
        <UITable rows={tableData} columns={columns} />
      </div>
    </div>
  );
};
