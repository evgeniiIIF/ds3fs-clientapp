import { FC } from "react";

export const HTMLRenderer: FC<{ html: string; className?: string }> = ({ html, className }) => (
  <div
    dangerouslySetInnerHTML={{ __html: html }}
    className={className}
  />
);