import { FC } from "react";
import { Link } from "react-router";
import smallLogoSrc from "@assets/images/logo.svg";
import "./SmallHeaderLogo.scss";

export const SmallHeaderLogo: FC = () => {
  return (
    <Link to="/" className="small-header-logo">
      <img
        className="small-header-logo__icon"
        src={smallLogoSrc}
        alt="logo"
      />
    </Link>
  );
};

