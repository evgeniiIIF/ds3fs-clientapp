import { primaryTextProps, secondaryH3TextProps, secondaryTextProps } from "@share/textProps";
import { UIButton, UIModal, UIText } from "@UIKit";
import { FC, ReactNode, useMemo } from "react";
import "./DeleteModal.scss"

interface DeleteModalProps {
  isOpen: boolean;
  isLoading: boolean;
  folders?: string[];
  files?: string[];
  onClose: () => void;
  onDelete: () => Promise<void>;
}

const getWord = (count: number, words: string[]): string => {
  const remainder10 = count % 10;
  const remainder100 = count % 100;
  if (remainder10 === 1 && remainder100 !== 11) {
    return words[0]; // Единственное число: 1 папка, 1 файл
  }
  if (
    remainder10 >= 2 &&
    remainder10 <= 4 &&
    !(remainder100 >= 12 && remainder100 <= 14)
  ) {
    return words[1]; // Множественное число (2-4): 2 папки, 3 файла
  }
  return words[2]; // Множественное число (5-20): 5 папок, 11 файлов
};

export const DeleteModal:FC<DeleteModalProps> = ({ isOpen, isLoading, folders, files, onClose, onDelete }) => {
  const foldersCount = folders?.length || 0
  const filesCount = files?.length || 0
  const totalCount = foldersCount || filesCount ? foldersCount + filesCount : 0
  
  const folderWord = getWord(foldersCount, ["папку", "папки", "папок"]);
  const fileWord = getWord(filesCount, ["файл", "файла", "файлов"]);
  const singleWord = foldersCount ? "папку" : "файл";

  const singleName = useMemo<string>(() => {
    if (totalCount === 1) {
      if (files?.length) {
        return files[0];
      }
      if (folders?.length) {
        return folders[0];
      }
    }
    return "";
  }, [files, folders, totalCount]);

  const text = useMemo<ReactNode>(() => {
    if (singleName) {
      return (
        <UIText {...primaryTextProps} display="inline">{`${singleWord} `}<UIText {...secondaryTextProps} display="inline">{singleName}</UIText></UIText>
      );
    }
    if (foldersCount && filesCount) {
      return (
        <UIText {...secondaryTextProps} display="inline">{`${foldersCount} ${folderWord} `}<UIText {...primaryTextProps} display="inline">и</UIText>{` ${filesCount} ${fileWord}`}</UIText>
      );
    }
    if (foldersCount) {
      return (
        <UIText {...secondaryTextProps} display="inline">{`${foldersCount} ${folderWord}`}</UIText>
      );
    }
    if (filesCount) {
      return (
        <UIText {...secondaryTextProps} display="inline">{`${filesCount} ${fileWord}`}</UIText>
      );
    }
  },[foldersCount, filesCount])

  return (
    <UIModal isOpen={isOpen} onClose={onClose}>
      <div className='confirm-delete-card'>
        <div className='confirm-delete-card__title'>
          <UIText {...secondaryH3TextProps}>Удалить</UIText>
        </div>
        <div className='confirm-delete-card__text'>
          <UIText {...primaryTextProps}>Вы действительно хотите удалить {text} из хранилища?</UIText>
        </div>
        <ul className='confirm-delete-card__buttons'>
          <li className='confirm-delete-card__button'>
            <UIButton width='full' label='Да' customVariant='green' onClick={onDelete} loading={isLoading} />
          </li>
          <li className='confirm-delete-card__button'>
            <UIButton width='full' label='Нет' customVariant='gray' onClick={onClose} />
          </li>
        </ul>
      </div>
    </UIModal>
  );
}