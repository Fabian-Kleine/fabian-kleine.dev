import { BatteryFullIcon, CellSignalFullIcon, WifiHighIcon } from "@phosphor-icons/react/ssr";
import { LocalTime } from "@/components/home/local-time";
import { cn } from "@/lib/utils";

/**
 * a phone's status bar in screen-width units, for the drawn app screens: the time and icons at its ends, or with `island`
 * each centered beside the iPhone's Dynamic Island (which spans the middle 31% of the screen), like iOS; the time is the
 * current time in Germany
 */
export function StatusBar({ island, className }: { island?: boolean; className?: string }) {
    const time = <LocalTime clock />;
    const icons = (
        <span className="flex items-center gap-[1.5cqi]">
            <CellSignalFullIcon weight="fill" className="size-[5.5cqi]" />
            <WifiHighIcon weight="bold" className="size-[5.5cqi]" />
            <BatteryFullIcon weight="fill" className="size-[7cqi]" />
        </span>
    );

    return (
        <span className={cn("flex shrink-0 items-center text-[5.5cqi] font-semibold", !island && "justify-between", className)}>
            {island ? (
                <>
                    <span className="flex flex-1 justify-center">{time}</span>
                    <span className="w-[31cqi] shrink-0" />
                    <span className="flex flex-1 justify-center">{icons}</span>
                </>
            ) : (
                <>
                    {time}
                    {icons}
                </>
            )}
        </span>
    );
}
