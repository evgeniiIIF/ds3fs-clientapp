import { UIText } from "@UIKit";
import { FC } from "react";

interface DateTableCellProps {
  value: Date | null
}

const getDateDisplayFormat = (date: Date) => {
  if (!date) {
    return " - ";
  }

  //ToDo - "ru-RU" брать из настроек.
  return new Date(date).toLocaleString("ru-RU", {
    day: "numeric",
    month: "numeric",
    year: "numeric"
  });
};

export const DateTableCell: FC<DateTableCellProps> = ({
  value
}) => {

  return (
    <UIText view="primary" size="xs">
      {value ? getDateDisplayFormat(value) : ""}
    </UIText>
  );
};