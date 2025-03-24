import { Button } from "@consta/uikit/Button"
import { useRef, useState } from "react";
import { IconWorldStroked } from "@consta/icons/IconWorldStroked";
import { IconCheck } from "@consta/icons/IconCheck";
import { useTranslation } from "react-i18next";
import { TFunction } from "i18next";
import { localStorageService } from "@share/services";
import { UIPopover } from "@UIKit";
import "./LanguageSelect.scss";
import { languageEnum } from "../../../../i18n/i18n";

interface ILanguageItem {
  label: string;
  id: languageEnum;
}

const getlanguageItems = (t: TFunction<"storageNs", undefined>): ILanguageItem[] => {
  return [
    {
      label: t("languages.russian"),
      id: languageEnum.ru,
    },
    {
      label: t("languages.english"),
      id: languageEnum.en,
    },
    {
      label: t("languages.kazakh"),
      id: languageEnum.kk,
    },
    {
      label: t("languages.uighur"),
      id: languageEnum.ug,
    },
  ];
};

export const LanguageSelect = () => {
  const { t, i18n } = useTranslation();

  const languageItems = getlanguageItems(t);
  const ref = useRef<HTMLButtonElement>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleClickLanguage = (language: languageEnum) => {
    i18n.changeLanguage(language);
    localStorageService.setLanguage(language);
  };
  
  return (
    <div className="language-select">
          <Button
            onlyIcon
            ref={ref}
            label={t("iconButtons.settings")}
            view="ghost"
            iconRight={IconWorldStroked}
            size="s"
            form="round"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          />
          {isMenuOpen && (
            <UIPopover
              direction="downStartLeft"
              offset="3xs"
              arrowOffset={0}
              onClickOutside={() => setIsMenuOpen(false)}
              isInteractive={true}
              anchorRef={ref}
              equalAnchorWidth={true}
              className="language-select__popover"
            >
              {languageItems.map(item => {
                return (
                  <div key={item.id} className="language-select__container">
                    {item.id === i18n.language && <IconCheck size="s" className="language-select__icon"/>}
                    <Button 
                      className="language-select__button"
                      label={item.label}
                      view="clear"
                      onClick={() => handleClickLanguage(item.id)}
                    />
                  </div>
                )
              })}
            </UIPopover>
          )}
        </div>
  )
}