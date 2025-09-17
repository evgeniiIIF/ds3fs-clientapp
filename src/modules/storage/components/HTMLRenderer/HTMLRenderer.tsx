import { FC } from "react";
import { Link } from "react-router";

export const HTMLRenderer: FC<{
  html: string;
  className?: string;
  linkClassName?: string;
  to?: string;
  linkState?: object;
}> = ({
  html,
  className,
  linkClassName,
  to,
  linkState,
}) => {
    const match = html.match(/<a href="([^"]*)">([^<]*)<\/a>/);

    if (!match) return <div className={className} dangerouslySetInnerHTML={{ __html: html }}></div>;

    const [fullMatch, matchUrl, text] = match;
    // Заменяем placeholder #url# на фактический URL, если необходимо
    const resolvedUrl = to ? to : matchUrl === "#url#" ? undefined : matchUrl;

    // Разделяем строку на части: до ссылки и после
    const parts = html.split(fullMatch);

    return (
      <div className={className}>
        {parts[0]}
        {resolvedUrl
          ? <Link className={linkClassName} to={resolvedUrl ?? ""} state={linkState}>{text}</Link>
          : text
        }
        {parts[1]}
      </div >
    );
  };