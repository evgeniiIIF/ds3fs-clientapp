import { Text } from "@consta/uikit/Text";

export interface ICustomHeaderProps {
  title: React.ReactNode;
}

export const CustomHeader = (props: ICustomHeaderProps) => {
  return (
    <div className="custom-header">
      <span className="custom-header__title">
        <Text view="primary" weight="regular">{props.title}</Text>
      </span> 
    </div>
  );
};