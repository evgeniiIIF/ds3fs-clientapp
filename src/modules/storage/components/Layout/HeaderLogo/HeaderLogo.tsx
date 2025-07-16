import { FC } from "react";
import { Link } from "react-router";
import logoSrc from "@assets/images/logo-text.svg";
import whiteLogoSrc from "@assets/images/logo-white-text.svg";
import "./HeaderLogo.scss";

export const HeaderLogo: FC = () => {
  return (
    <Link to="/" className="header-logo">
      <img
        className="header-logo__img header-logo__img--default"
        src={logoSrc}
        alt="logo"
      />
      <img
        className="header-logo__img header-logo__img--white"
        src={whiteLogoSrc}
        alt="logo"
      />
    </Link>
  );
};
