import { FC } from "react";
import { Link } from "react-router-dom";

type UINavProps = object;

export const UINav: FC<UINavProps> = () => {
  const navItems = [
    { name: "Posts", link: "/" },
    { name: "About", link: "/about" },
  ];

  return (
    <ul className="nav">
      {navItems.map((item) => {
        return (
          <li className="nav__item" key={item.name}>
            <Link to={item.link}>{item.name}</Link>
          </li>
        );
      })}
    </ul>
  );
};
