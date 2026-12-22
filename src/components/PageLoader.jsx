// HOOKS
import { useTheme } from "styled-components";

// ASSETS
import { logoOnDark, logoOnLight } from "@/assets/logo";

const PageLoader = () => {
  const theme = useTheme();

  return (
    <div
      className="h-dvh md:h-screen w-full flex items-center justify-center"
      style={{
        backgroundColor: `${theme.colors.bg}`,
        color: `${theme.colors.text}`,
      }}
    >
      <img
        src={theme.tag === "light" ? logoOnLight : logoOnDark}
        alt="Essi Junior"
        loading="eager"
        width={144}
        height={40}
        className="animate-pulse"
      />
    </div>
  );
};

export default PageLoader;
