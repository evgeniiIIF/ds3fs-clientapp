import React, { ReactNode } from "react";

// Типы для провайдеров
interface ProviderConfig {
  provider?: React.ComponentType<any>;
  props?: Record<string, any>;
}

interface GlobalProviderProps {
  providers: ProviderConfig[];
  children: ReactNode;
}

// Компонент GlobalProvider
const GlobalProvider: React.FC<GlobalProviderProps> = ({ providers, children }) => {
  // Рекурсивно оборачиваем children в провайдеры
  const wrapWithProviders = (element: ReactNode, providerConfigs: ProviderConfig[]): ReactNode => {
    if (providerConfigs.length === 0) {
      return element;
    }

    const [currentProvider, ...remainingProviders] = providerConfigs;
    const { provider: ProviderComponent, props = {} } = currentProvider;

    if (!ProviderComponent) {
      return wrapWithProviders(element, remainingProviders);
    }

    return (
      <ProviderComponent {...props}>
        {wrapWithProviders(element, remainingProviders)}
      </ProviderComponent>
    );
  };

  return wrapWithProviders(children, providers);
};

export default GlobalProvider;