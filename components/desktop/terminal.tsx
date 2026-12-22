"use client";

import { useCallback, useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { useTheme } from "next-themes";
import { useLocale, useTranslations } from "next-intl";

import { config, type SkillLevel } from "@/config";
import { setLocale } from "@/i18n/actions";
import { isLocale } from "@/i18n/config";
import { useDesktop } from "./state";

const USER = "fabian";
const HOST = "fk";

/** the commands `help` lists, in its order; the hidden ones (sudo, vim, sl, cowsay and friends) are left for visitors to find */
const listed = ["help", "whoami", "ls", "cd", "cat", "open", "pwd", "echo", "date", "neofetch", "theme", "lang", "contact", "history", "clear", "exit"] as const;
const hidden = ["sudo", "rm", "vim", "vi", "nano", "emacs", "sl", "cowsay", "fortune", "coffee", "brew", "npm", "pnpm", "yarn", "git", "ping", "hello", "hi", "make", "hire-me", "uname", "reboot", "shutdown", "logout", "quit"];
const commands = [...listed, ...hidden].sort();

/** the files in the home folder; `projects` holds one entry per project, each opening its page */
const homeFiles = ["about.txt", "contact.txt", "skills.txt"];
const projectSlugs = config.projects.projectsSlugs;

type Entry = { id: number; content: ReactNode };

/** a path the visitor typed, against the current folder: "~", "~/projects", "~/<file>" or "~/projects/<slug>", or null when there is no such thing */
function resolvePath(cwd: string, input: string): string | null {
    if (input.startsWith("/")) return null;
    const parts = input === "~" || input.startsWith("~/") ? input.slice(1).split("/") : [...cwd.slice(1).split("/"), ...input.split("/")];
    const stack: string[] = [];
    for (const part of parts) {
        if (!part || part === ".") continue;
        if (part === "..") {
            if (!stack.length) return null;
            stack.pop();
        } else stack.push(part);
    }
    const path = ["~", ...stack].join("/");
    return kindOf(path) ? path : null;
}

function kindOf(path: string): "dir" | "file" | "project" | null {
    if (path === "~" || path === "~/projects") return "dir";
    if (path === "~/.secret" || homeFiles.some((file) => path === `~/${file}`)) return "file";
    if (path.startsWith("~/projects/") && projectSlugs.includes(path.slice("~/projects/".length))) return "project";
    return null;
}

function list(dir: string, all: boolean): string[] {
    if (dir === "~/projects") return projectSlugs;
    return [...(all ? [".", "..", ".secret"] : []), ...homeFiles, "projects/"].sort((a, b) => a.replace(/^\./, "").localeCompare(b.replace(/^\./, "")));
}

/** the last part of a path, as `ls` and the prompt show it */
const baseName = (path: string) => path.split("/").pop() ?? path;

/** Terminal: a small zsh-like shell over a made-up home folder, with a few useful commands and some silly ones */
export function Terminal() {
    const t = useTranslations("Desktop.terminal");
    const desktop = useDesktop();
    const locale = useLocale();
    const { resolvedTheme, setTheme } = useTheme();
    const [, startTransition] = useTransition();

    const nextId = useRef(0);
    const [entries, setEntries] = useState<Entry[]>([]);
    const [cwd, setCwd] = useState("~");
    const [input, setInput] = useState("");
    const [history, setHistory] = useState<string[]>([]);
    /** where ArrowUp/ArrowDown are in the history; history.length is the line being typed */
    const [cursor, setCursor] = useState(0);
    const [busy, setBusy] = useState(false);
    const timers = useRef<number[]>([]);
    const startedAt = useRef<number | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    const print = useCallback((...lines: ReactNode[]) => {
        setEntries((current) => [...current, ...lines.map((content) => ({ id: nextId.current++, content }))]);
    }, []);

    /** prints lines one after another, as a slow command would; Ctrl+C stops it */
    const printSlowly = useCallback(
        (lines: ReactNode[], delay: number, done?: () => void) => {
            setBusy(true);
            lines.forEach((line, i) => {
                timers.current.push(window.setTimeout(() => print(line), delay * (i + 1)));
            });
            timers.current.push(
                window.setTimeout(() => {
                    timers.current.length = 0;
                    setBusy(false);
                    done?.();
                }, delay * (lines.length + 1)),
            );
        },
        [print],
    );

    useEffect(() => {
        startedAt.current = Date.now();
        const login = new Intl.DateTimeFormat(locale, { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date());
        print(<span className="text-secondary-label">{t("lastLogin", { date: login })}</span>, t("welcome"), "");
        inputRef.current?.focus();
        const pending = timers.current;
        return () => pending.forEach((timer) => window.clearTimeout(timer));
        // the greeting is printed once, in the language the window opened in
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // keeps the newest line in view
    useEffect(() => {
        const scroller = scrollRef.current;
        if (scroller) scroller.scrollTop = scroller.scrollHeight;
    }, [entries, busy]);

    // the window coming to the front puts the cursor back in the shell
    useEffect(() => {
        if (desktop.active === "terminal") inputRef.current?.focus({ preventScroll: true });
    }, [desktop.active]);

    const prompt = (dir: string) => (
        <span>
            <span className="font-semibold text-system-green">
                {USER}@{HOST}
            </span>{" "}
            <span className="font-semibold text-system-blue">{dir === "~" ? "~" : baseName(dir)}</span> %{" "}
        </span>
    );

    const levelName = (level: SkillLevel) => t(`levels.${level}`);

    const readFile = (path: string): ReactNode[] => {
        if (path === "~/about.txt") return t.raw("files.about") as string[];
        if (path === "~/contact.txt") return t.raw("files.contact") as string[];
        if (path === "~/.secret") return t.raw("files.secret") as string[];
        // skills.txt: the stack from config.ts, the strongest first
        const levels = ([4, 3, 2, 1] as SkillLevel[]).filter((level) => config.techStack.some((tech) => tech.level === level));
        return levels.flatMap((level) => [
            <span key={level} className="font-semibold">
                {levelName(level)}
            </span>,
            `  ${config.techStack
                .filter((tech) => tech.level === level)
                .map((tech) => tech.name)
                .join(", ")}`,
        ]);
    };

    const cowsay = (text: string) => {
        const line = text || t("cowDefault");
        const border = "-".repeat(line.length + 2);
        return [` ${"_".repeat(line.length + 2)}`, `< ${line} >`, ` ${border}`, "        \\   ^__^", "         \\  (oo)\\_______", "            (__)\\       )\\/\\", "                ||----w |", "                ||     ||"].join("\n");
    };

    const neofetch = () => {
        const uptime = Math.max(1, Math.round((Date.now() - (startedAt.current ?? Date.now())) / 60_000));
        const logo = ["  ███████ ██   ██", "  ██      ██  ██ ", "  █████   █████  ", "  ██      ██  ██ ", "  ██      ██   ██", ""];
        const info: [string, string][] = [
            ["OS", "FK OS (Desktop)"],
            ["Host", "fabian-kleine.dev"],
            ["Kernel", "Next.js 16 + React 19"],
            ["Uptime", t("minutes", { count: uptime })],
            ["Shell", "fksh 1.0"],
            ["Resolution", `${window.innerWidth}x${window.innerHeight}`],
            ["Theme", resolvedTheme === "dark" ? t("dark") : t("light")],
            ["Locale", locale],
            ["Projects", String(projectSlugs.length)],
            ["Coffee", t("coffeeLevel")],
        ];
        return (
            <div className="flex flex-wrap gap-x-6 gap-y-2 py-1">
                <div className="text-system-blue">{logo.join("\n")}</div>
                <div>
                    <div className="font-semibold">
                        <span className="text-system-green">{USER}</span>@<span className="text-system-green">{HOST}</span>
                    </div>
                    <div>{"-".repeat(USER.length + HOST.length + 1)}</div>
                    {info.map(([key, value]) => (
                        <div key={key}>
                            <span className="font-semibold text-system-blue">{key}</span>: {value}
                        </div>
                    ))}
                    <div className="mt-1 flex">
                        {["bg-system-red", "bg-system-orange", "bg-system-yellow", "bg-system-green", "bg-system-teal", "bg-system-blue", "bg-system-purple", "bg-system-pink"].map((color) => (
                            <span key={color} className={`inline-block h-[1.2em] w-[2.2ch] ${color}`} />
                        ))}
                    </div>
                </div>
            </div>
        );
    };

    const run = (line: string) => {
        const [name = "", ...args] = line.trim().split(/\s+/);
        const rest = args.join(" ");
        const flags = args.filter((arg) => arg.startsWith("-")).join("");
        const paths = args.filter((arg) => !arg.startsWith("-"));
        const error = (text: string) => <span className="text-system-red">{text}</span>;

        switch (name) {
            case "":
                return;
            case "help": {
                const width = Math.max(...listed.map((command) => command.length)) + 3;
                print(t("helpIntro"), ...listed.map((command) => <span key={command}><span className="font-semibold">{command.padEnd(width)}</span>{t(`help.${command}`)}</span>), "", <span className="text-secondary-label">{t("helpHidden")}</span>);
                return;
            }
            case "clear":
                setEntries([]);
                return;
            case "whoami":
                print(USER, <span className="text-secondary-label">{t("whoami")}</span>);
                return;
            case "pwd":
                print(cwd.replace("~", `/Users/${USER}`));
                return;
            case "ls": {
                const target = paths[0] ? resolvePath(cwd, paths[0]) : cwd;
                if (!target) return print(error(t("notFound", { command: "ls", path: paths[0] })));
                if (kindOf(target) !== "dir") return print(baseName(target));
                const items = list(target, flags.includes("a"));
                const long = flags.includes("l");
                print(
                    <span className={long ? "flex flex-col" : "flex flex-wrap gap-x-6"}>
                        {items.map((item) => (
                            <span key={item} className={item.endsWith("/") || item === "." || item === ".." ? "font-semibold text-system-blue" : target === "~/projects" ? "text-system-green" : undefined}>
                                {long ? `${item.endsWith("/") ? "drwxr-xr-x" : "-rw-r--r--"}  ${USER}  staff  ` : ""}
                                {item}
                            </span>
                        ))}
                    </span>,
                );
                return;
            }
            case "cd": {
                if (!paths[0] || paths[0] === "~") return setCwd("~");
                const target = resolvePath(cwd, paths[0]);
                if (!target) return print(error(paths[0].startsWith("/") || paths[0].startsWith("..") ? t("outsideHome") : t("notFound", { command: "cd", path: paths[0] })));
                if (kindOf(target) === "project") return print(t("cdProject", { name: baseName(target) }));
                if (kindOf(target) !== "dir") return print(error(t("notDirectory", { command: "cd", path: paths[0] })));
                setCwd(target);
                return;
            }
            case "cat": {
                if (!paths.length) return print(t("catUsage"));
                for (const arg of paths) {
                    const target = resolvePath(cwd, arg);
                    if (!target) print(error(t("notFound", { command: "cat", path: arg })));
                    else if (kindOf(target) === "dir") print(error(t("isDirectory", { path: arg })));
                    else if (kindOf(target) === "project") print(t("catProject", { name: baseName(target) }));
                    else print(...readFile(target));
                }
                return;
            }
            case "open": {
                const arg = paths[0];
                if (!arg) return print(t("openUsage"));
                // a page of this site, or a project by its name from anywhere
                if (arg.startsWith("/")) {
                    print(t("opening", { path: arg }));
                    return desktop.openInBrowser(arg);
                }
                const target = resolvePath(cwd, arg) ?? (projectSlugs.includes(arg) ? `~/projects/${arg}` : null);
                if (!target) return print(error(t("notFound", { command: "open", path: arg })));
                const kind = kindOf(target);
                if (kind === "file") return print(t("openFile", { name: baseName(target) }));
                const path = kind === "project" ? `/projects/${baseName(target)}` : target === "~/projects" ? "/projects" : "/";
                print(t("opening", { path }));
                desktop.openInBrowser(path);
                return;
            }
            case "echo":
                print(rest);
                return;
            case "date":
                print(new Intl.DateTimeFormat(locale, { dateStyle: "full", timeStyle: "long" }).format(new Date()));
                return;
            case "history":
                print(...[...history, line].map((command, i) => `${String(i + 1).padStart(4)}  ${command}`));
                return;
            case "neofetch":
                print(neofetch());
                return;
            case "theme": {
                const mode = args[0];
                if (mode !== "light" && mode !== "dark" && mode !== "auto") return print(t("themeUsage", { current: resolvedTheme === "dark" ? "dark" : "light" }));
                setTheme(mode === "auto" ? "system" : mode);
                print(t("themeSet", { mode }));
                return;
            }
            case "lang": {
                const next = args[0];
                if (!isLocale(next)) return print(t("langUsage", { current: locale }));
                if (next === locale) return print(t("langSame"));
                print(t("langSet"));
                // as in System Settings: the cookie's server action refreshes this page, and the browser reloads its own
                startTransition(async () => {
                    await setLocale(next);
                    desktop.reloadBrowser();
                });
                return;
            }
            case "contact":
            case "hire-me":
                print(name === "hire-me" ? t("hireMe") : t("contact"));
                desktop.openInBrowser("/#contact");
                return;
            case "exit":
            case "logout":
            case "quit":
                desktop.closeApp("terminal");
                return;
            case "uname":
                print(flags.includes("a") ? "FK OS fk 16.0.0 fksh-1.0 Next.js React-19 web" : "FK OS");
                return;

            // the hidden ones
            case "sudo":
                if (rest === "make me a sandwich") return print(t("sandwichSudo"));
                if (!rest) return print(t("sudoUsage"));
                printSlowly([t("sudoPassword", { user: USER }), error(t("sudoDenied", { user: USER }))], 600);
                return;
            case "make":
                print(rest === "me a sandwich" ? t("sandwich") : t("make"));
                return;
            case "rm":
                if (flags.includes("r") && flags.includes("f") && paths.some((path) => path === "/" || path === "*" || path === "~" || path === "/*")) {
                    printSlowly([...(t.raw("rmSteps") as string[]), <span key="done" className="text-system-green">{t("rmDone")}</span>], 450);
                    return;
                }
                print(error(t("rmDenied")));
                return;
            case "vim":
            case "vi":
            case "nano":
            case "emacs":
                print(t(name === "emacs" ? "emacs" : name === "nano" ? "nano" : "vim"));
                return;
            case "sl":
                printSlowly(
                    [
                        "      ====        ________                ___________",
                        "  _D _|  |_______/        \\__I_I_____===__|_________|",
                        "   |(_)---  |   H\\________/ |   |        =|___ ___|  ",
                        "   /     |  |   H  |  |     |   |         ||_| |_||  ",
                        "  |      |  |   H  |__--------------------| [___] |  ",
                        "  | ________|___H__/__|_____/[][]~\\_______|       |  ",
                        "  |/ |   |-----------I_____I [][] []  D   |=======|__",
                        "__/ =| o |=-~~\\  /~~\\  /~~\\  /~~\\ ____Y___________|__",
                        " |/-=|___|=    ||    ||    ||    |_____/~\\___/        ",
                        "  \\_/      \\O=====O=====O=====O_/      \\_/            ",
                        "",
                        t("sl"),
                    ],
                    70,
                );
                return;
            case "cowsay":
                print(cowsay(rest));
                return;
            case "fortune": {
                const fortunes = t.raw("fortunes") as string[];
                print(fortunes[Math.floor(Math.random() * fortunes.length)]);
                return;
            }
            case "coffee":
                print(error(t("teapot")));
                return;
            case "brew":
                print(args.some((arg) => /coffee|tea/i.test(arg)) ? error(t("teapot")) : t("brew"));
                return;
            case "npm":
            case "pnpm":
            case "yarn":
                if (["install", "i", "add"].includes(args[0] ?? "") || (name === "yarn" && !args.length)) {
                    printSlowly(t.raw("npmSteps") as string[], 500);
                    return;
                }
                print(t("npmUsage", { name }));
                return;
            case "git":
                if (args[0] === "blame") return print(t("gitBlame"));
                if (args[0] === "push" && (args.includes("--force") || args.includes("-f"))) return print(error(t("gitForce")));
                if (args[0] === "commit") return print(t("gitCommit"));
                print(t("gitStatus"));
                return;
            case "ping": {
                const host = paths[0];
                if (!host) return print("pong");
                printSlowly(
                    [1, 2, 3].map((seq) => `64 bytes from ${host}: icmp_seq=${seq} ttl=64 time=${(Math.random() * 20 + 4).toFixed(1)} ms`),
                    700,
                    () => print(t("ping")),
                );
                return;
            }
            case "hello":
            case "hi":
                print(t("hello"));
                return;
            case "reboot":
            case "shutdown":
                print(t("shutdown"));
                return;
            default:
                print(error(t("notCommand", { name })));
        }
    };

    /** completes the command, or the path being typed against the current folder */
    const complete = () => {
        const words = input.split(" ");
        const last = words[words.length - 1];
        let options: string[];
        if (words.length === 1) options = commands.filter((command) => command.startsWith(last));
        else {
            const slash = last.lastIndexOf("/");
            const dirPart = slash >= 0 ? last.slice(0, slash + 1) : "";
            const dir = dirPart ? resolvePath(cwd, dirPart) : cwd;
            if (!dir || kindOf(dir) !== "dir") return;
            options = list(dir, last.slice(slash + 1).startsWith("."))
                .filter((item) => item !== "." && item !== ".." && item.startsWith(last.slice(slash + 1)))
                .map((item) => dirPart + item);
        }
        if (options.length === 1) {
            // a folder waits for more of its path, anything else for the next word
            words[words.length - 1] = options[0] + (options[0].endsWith("/") ? "" : " ");
            setInput(words.join(" "));
        } else if (options.length > 1) {
            print(
                <span>
                    {prompt(cwd)}
                    {input}
                </span>,
                options.map((option) => baseName(option.replace(/\/$/, "")) + (option.endsWith("/") ? "/" : "")).join("  "),
            );
        }
    };

    const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.ctrlKey && event.key.toLowerCase() === "c") {
            if (busy) {
                timers.current.forEach((timer) => window.clearTimeout(timer));
                timers.current.length = 0;
                setBusy(false);
            }
            print(
                <span>
                    {prompt(cwd)}
                    {input}^C
                </span>,
            );
            setInput("");
            return;
        }
        if (event.ctrlKey && event.key.toLowerCase() === "l") {
            event.preventDefault();
            setEntries([]);
            return;
        }
        if (busy) return;
        if (event.key === "Enter") {
            print(
                <span>
                    {prompt(cwd)}
                    {input}
                </span>,
            );
            run(input);
            if (input.trim()) setHistory((current) => [...current, input]);
            setCursor(history.length + (input.trim() ? 1 : 0));
            setInput("");
        } else if (event.key === "Tab") {
            event.preventDefault();
            complete();
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            const next = Math.max(0, cursor - 1);
            if (history[next] !== undefined) {
                setCursor(next);
                setInput(history[next]);
            }
        } else if (event.key === "ArrowDown") {
            event.preventDefault();
            const next = Math.min(history.length, cursor + 1);
            setCursor(next);
            setInput(history[next] ?? "");
        }
    };

    return (
        <div className="flex min-h-0 flex-1 flex-col bg-content">
            <div data-drag-region className="flex h-12 shrink-0 items-center justify-center border-b border-separator px-24">
                <h2 className="truncate text-body font-semibold text-secondary-label">
                    {USER}@{HOST}: {cwd}
                </h2>
            </div>
            <div
                ref={scrollRef}
                className="min-h-0 flex-1 cursor-text overflow-y-auto px-3 py-2 font-mono text-body break-words whitespace-pre-wrap text-label"
                onClick={() => {
                    // clicking the shell types into it, unless text is being selected for copying
                    if (!window.getSelection()?.toString()) inputRef.current?.focus({ preventScroll: true });
                }}
            >
                <div role="log" aria-live="polite">
                    {entries.map((entry) => (
                        <div key={entry.id} className="min-h-[1lh]">
                            {entry.content}
                        </div>
                    ))}
                </div>
                <label className={busy ? "sr-only" : "flex"}>
                    <span className="sr-only">{t("input")}</span>
                    <span aria-hidden className="shrink-0">
                        {prompt(cwd)}
                    </span>
                    <input
                        ref={inputRef}
                        value={input}
                        onChange={(event) => setInput(event.target.value)}
                        onKeyDown={onKeyDown}
                        autoComplete="off"
                        autoCapitalize="off"
                        autoCorrect="off"
                        spellCheck={false}
                        className="min-w-0 flex-1 bg-transparent p-0 outline-none"
                    />
                </label>
            </div>
        </div>
    );
}
