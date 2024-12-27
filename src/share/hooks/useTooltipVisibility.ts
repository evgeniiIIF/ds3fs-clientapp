import { RefObject, useEffect } from "react";

const getStyles = (element: Element) => {
  const style = window.getComputedStyle(element);

  return {
    width: parseInt(style.width),
    paddingLeft: parseInt(style.paddingLeft),
    paddingTop: parseInt(style.paddingTop),
  };
};

export const useTooltipVisibility = (
  sourceRef: RefObject<HTMLDivElement>,
  targetRef: RefObject<HTMLDivElement>
) => {
  useEffect(() => {
    const source = sourceRef.current;
    const target = targetRef.current;

    if (!source || !target) return;

    const handleMouseEnter = () => {
      const sourceRect = source.getBoundingClientRect();
      const sourceChildStyles = getStyles(source.children[0]);
      const targetChildStyles = getStyles(target.children[0]);
      if (sourceChildStyles.width < targetChildStyles.width) {
        target.style.top = `${sourceRect.top}px`;
        target.style.left = `${sourceRect.left}px`;
        target.style.opacity = "1";
      }
    };

    const hideTooltip = () => {
      target.style.opacity = "0";
    };

    const scrollContainer = source.closest(".js-scroll-container");

    source.addEventListener("mouseenter", handleMouseEnter);
    source.addEventListener("mouseleave", hideTooltip);
    scrollContainer?.addEventListener("scroll", hideTooltip);

    return () => {
      source.removeEventListener("mouseenter", handleMouseEnter);
      source.removeEventListener("mouseleave", hideTooltip);
      scrollContainer?.removeEventListener("scroll", hideTooltip);
    };
  }, [targetRef, sourceRef]);
};
