import { useTheme } from "@consta/uikit/Theme";
import { FC, ReactNode, useEffect } from "react";
import { createPortal } from "react-dom";

export const ModalContainer: FC<{ children: ReactNode }> = ({ children }) => {
  const { themeClassNames } = useTheme();
  const modals = document.getElementById("modal-app");

  /* Запись классов темы в контейнер модальных окон */
  useEffect(() => {
    if (!modals) return;

    let classNames: string[] = [];

    /* Запись основных цветов */
    themeClassNames.color.primary
      .split(" ")
      .filter(Boolean)
      .forEach(cl => classNames.push(cl));

    /* Запись прочих свойств */
    Object.values(themeClassNames)
      .forEach(className => {
        if (typeof className === "object") return;

        className.split(" ").forEach(cl => {
          if (classNames.includes(cl)) return;
          classNames.push(cl);
        });
      });

    modals.className = classNames.join(" ");
  }, [modals, themeClassNames]);

  if (!modals) return;

  return createPortal(
    children,
    modals
  );
};