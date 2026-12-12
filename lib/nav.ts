/** `key` is the label's message key in the `Nav` namespace */
export const NAV_ITEMS = [
    { href: "/", key: "home" },
    { href: "/projects", key: "projects" },
    // a flyout listing the apps in the desktop nav (components/nav-flyout.tsx)
    { href: "/apps", key: "apps" },
    { href: "/#about", key: "about" },
    { href: "/#expertise", key: "expertise" },
] as const;

export const GITHUB_URL = "https://github.com/Fabian-Kleine";
