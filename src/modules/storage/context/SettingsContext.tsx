import { settingsService, UITheme } from "@share/services";
import { FC, createContext, useContext, useState, useEffect } from "react";

interface SettingsContextProps {
  theme: UITheme;
  setTheme: (theme: UITheme) => void;
}

const SettingsContext = createContext<SettingsContextProps | undefined>(
  undefined
);

interface SettingsContextProviderProps {
  children: React.ReactNode;
}

export const SettingsContextProvider: FC<SettingsContextProviderProps> = ({
  children,
}) => {
  const [theme, setTheme] = useState<UITheme>(settingsService.getTheme());

  useEffect(() => {
    const handleStorageChange = () => {
      setTheme(settingsService.getTheme());
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  return (
    <SettingsContext.Provider value={{ theme, setTheme }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);

  if (context === undefined) {
    throw new Error("useSettings must be used with SettingsContextProvider");
  }

  return context;
};
