export const createClassName = (cssRootClassName: string, el: string = "", mod: string = "") => {
  if (!el) {
    return cssRootClassName;
  }
  return `${cssRootClassName}__${el}` + (mod ? `--${mod}` : "");
};