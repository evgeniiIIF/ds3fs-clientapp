import { Button } from "@consta/uikit/Button"
import { useRef, useState } from "react";
import { IconWorldStroked } from "@consta/icons/IconWorldStroked";
import { IconCheck } from "@consta/icons/IconCheck";
import { useTranslation } from "react-i18next";
import { UIPopover } from "@UIKit";
import "./LanguageSelect.scss";
import { languageEnum } from "../../../../i18n/i18n";

interface ILanguageItem {
  label: string;
  id: languageEnum
}

export const LanguageSelect = () => {
  const { t, i18n } = useTranslation();

  const languageItems = [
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
  ]
  
  const ref = useRef<HTMLButtonElement>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState(languageItems.find(value => value.id === i18n.language))

  const handleClickLanguage = (item: ILanguageItem) => {
    setCurrentLanguage(item)
    i18n.changeLanguage(item.id)
    localStorage.setItem("language", item.id)
  }
  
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
              style={{ width: "200px" }}
            >
              {languageItems.map(item => {
                return (
                  <div key={item.id} className="language-select__container">
                    {item.id === currentLanguage?.id && <IconCheck size="s" className="language-select__icon"/>}
                    <Button 
                      style={{ width: "100%" }}
                      label={item.label}
                      view="clear"
                      onClick={() => handleClickLanguage(item)}
                    />
                  </div>
                )
              })}
            </UIPopover>
          )}
        </div>
  )
}