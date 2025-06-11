import { FC, useEffect, useState } from "react";
import { ModalWindow } from "@common/dialogs/modalWindow/ModalWindow";
import { UIButton, UICheckbox } from "@UIKit";
import { IAddParticipantsDialogProps } from "../../policyDialogTypes";
import { AccessRightsTableTabs } from "../accessRightsDialog/AccessRightsDialog";
import "./AddParticipantsDialog.scss";
import { accessRightsService } from "../../../accessRights.service";
import { IUserItem } from "modules/policy/models/policy.model";

enum TableColumnsEnum {
  login = "name",
  firstName = "firstName",
  lastName = "lastName",
  email = "email",
}

const tableColumns = [
  TableColumnsEnum.login,
  TableColumnsEnum.firstName,
  TableColumnsEnum.lastName,
  TableColumnsEnum.email,
];

//ToDo удалить, это просто для примера пагинации и скорее всего она будет сделанна виртуальным поиском
const totalPageCount = [
  1, 2, 3, 4, 5, 6, 7, 8
];

 const VISIBLE_ITEMS = 5;

export const AddParticipantsDialog: FC<IAddParticipantsDialogProps> = ({ bucketId, folderId, membersWithAccessRights, membersType, resolve }) => {
  const [membersTableData, setMembersTableData] = useState<IUserItem[]>();
  const [searchValue, setSearchValue] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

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

  const handleSelectParticipantsClick = async (id: string) => {
    if (selectedMembers.includes(id)) {
      setSelectedMembers(selectedMembers.filter(item => item !== id));
    } else {
      setSelectedMembers([...selectedMembers, id]);
    }
  };

  const onSearch = async (): Promise<void> => {
    const response = await accessRightsService.getMembers(
      membersType,
      searchValue, 
      currentPage,
      VISIBLE_ITEMS
    );
    if (response) {
      setTotalPages(response.totalPages);
      setMembersTableData(response.items);
    }

  };

  useEffect(() => {
    onSearch();
  }, []);

  useEffect(() => {
    onSearch();
  }, [currentPage]);

 const handleSearchValue = (value: string) => {
    setSearchValue(value);
  };

  const handleOnSearch = () => {

  };

  const renderPageNumbers = () => {
    const pages = [];
    let startPage, endPage;

    if (totalPages <= 5) {
      // Если страниц меньше 5, показываем все
      startPage = 1;
      endPage = totalPages;
    } else {
      // Если страниц больше 5, вычисляем диапазон
      if (currentPage <= 3) {
        startPage = 1;
        endPage = 5;
      } else if (currentPage + 2 >= totalPages) {
        startPage = totalPages - 4;
        endPage = totalPages;
      } else {
        startPage = currentPage - 2;
        endPage = currentPage + 2;
      }
    }

    // Создаем кнопки страниц
    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => setCurrentPage(i)}
          className={`px-3 py-1 mx-1 rounded ${
            currentPage === i
              ? "bg-blue-500 text-white" // Активная страница
              : "bg-white text-gray-700 hover:bg-gray-100" // Неактивная страница
          }`}
        >
          {i}
        </button>
      );
    }

    return pages;
  };

  return (
    <ModalWindow
      onClose={resolve}
    >
      <div className="add-participants-dialog">
        <span className="add-participants-dialog__title">{
          `Добавление ${membersType === AccessRightsTableTabs.USERS ? "Пользователя" : "Группы"}`
        }</span>
        <div className="add-participants-dialog__actions">
          <div className="add-participants-dialog__search">
            <input
              placeholder={"Поиск"}
              type="text"
              value={searchValue}
              onChange={(e) => handleSearchValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  onSearch();
                }
              }}
            />
          </div>
          <UIButton 
            label={"Применить"}
            onClick={handleOnAplly}
          />
        </div>
        <div className="add-participants-dialog__table">
          <div className="add-participants-dialog__table__header">
            {tableColumns.map(col => {
              return (
                <div key={col}>{col}</div>
              );
            })}
          </div>
          <div className="add-participants-dialog__table__body">
            {membersTableData?.map((item) => {
              return (
                <div key={item.id} className={`add-participants-dialog__table__row ${membersWithAccessRights.includes(item.id) ? "disabled" : ""}`} onClick={() => handleSelectParticipantsClick(item.id)}>
                  <div>
                    <UICheckbox 
                      checked={selectedMembers.includes(item.id)}
                    />
                    {item.name}
                  </div>
                  <div>{item.firstName}</div>
                  <div>{item.lastName}</div>
                  <div>{item.email}</div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="add-participants-dialog__pagination">
          {renderPageNumbers()}
        </div>
      </div>
    </ModalWindow>
  );
};