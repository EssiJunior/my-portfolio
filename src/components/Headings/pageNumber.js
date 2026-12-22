import { navlinks } from "@/utils";

// The number a page has in the header menu (Home is 01, then navlinks in order), e.g. "02".
export const pageNumber = (path) => {
    const i = navlinks((k) => k).findIndex((l) => l.path === path);
    return i < 0 ? undefined : String(i + 2).padStart(2, "0");
};
