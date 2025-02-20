import { useEffect, useState } from "react";

interface MediaQueries {
  isMobile: boolean,
  isTablet: boolean,
  isDesktop: boolean
}
export const useMediaQueries = (): MediaQueries => {
  const mediaQueries = {
    mobile: "(max-width: 767px)",
    tablet: "(min-width: 768px) and (max-width: 1024px)",
    desktop: "(min-width: 1025px)",
  };

  const [mediaStatus, setMediaStatus] = useState({
    isMobile: window.matchMedia(mediaQueries.mobile).matches,
    isTablet: window.matchMedia(mediaQueries.tablet).matches,
    isDesktop: window.matchMedia(mediaQueries.desktop).matches,
  });

  useEffect(() => {
    const handleResize = () => {
      setMediaStatus({
        isMobile: window.matchMedia(mediaQueries.mobile).matches,
        isTablet: window.matchMedia(mediaQueries.tablet).matches,
        isDesktop: window.matchMedia(mediaQueries.desktop).matches,
      });
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [mediaQueries]);

  return mediaStatus;
};

// // Пример использования хука в компоненте
// const App = () => {
//   const { isMobile, isTablet, isDesktop } = useMediaQueries();

//   return (
//     <div>
//       {isMobile && <p>Вы используете мобильное устройство.</p>}
//       {isTablet && <p>Вы используете планшет.</p>}
//       {isDesktop && <p>Вы используете десктоп.</p>}
//     </div>
//   );
// };

// export default App;
