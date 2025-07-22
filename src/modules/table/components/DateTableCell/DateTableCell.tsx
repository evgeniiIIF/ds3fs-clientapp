import { UIText } from "@UIKit";
import i18next from "i18next";
import { FC } from "react";

interface DateTableCellProps {
  value: Date | null
}

const getDateDisplayFormat = (date: Date) => {
  if (!date) {
    return " - ";
  }

  return new Date(date).toLocaleString(i18next.language, {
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