import { ArrowsVerticalIcon, DevicesIcon, EyeIcon, GameControllerIcon, LifebuoyIcon, ListChecksIcon, MoonIcon, PlugsConnectedIcon, ShieldCheckIcon, TerminalWindowIcon, TimerIcon } from "@phosphor-icons/react/ssr";
import type { AppFeatureIcon as IconName } from "@/types";

/** the Phosphor icons an app's feature tiles can name in their MDX (`AppFeatureIcon` in types/index.ts) */
const icons = {
    "game-controller": GameControllerIcon,
    eye: EyeIcon,
    timer: TimerIcon,
    "shield-check": ShieldCheckIcon,
    "list-checks": ListChecksIcon,
    lifebuoy: LifebuoyIcon,
    devices: DevicesIcon,
    "arrows-vertical": ArrowsVerticalIcon,
    "plugs-connected": PlugsConnectedIcon,
    moon: MoonIcon,
    "terminal-window": TerminalWindowIcon,
} satisfies Record<IconName, unknown>;

export function AppFeatureIcon({ name, className }: { name: IconName; className?: string }) {
    const Icon = icons[name];
    return <Icon aria-hidden className={className} />;
}
