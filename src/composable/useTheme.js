"use client";
import { useEffect, useState } from "react";
export function useTheme() {
    // Keep first render deterministic for SSR hydration.
    const [theme, setTheme] = useState("light");
    useEffect(() => {
        const saved = localStorage.getItem("theme");
        const nextTheme =
            saved === "light" || saved === "dark"
                ? saved
                : window.matchMedia("(prefers-color-scheme: dark)").matches
                    ? "dark"
                    : "light";
        queueMicrotask(() => {
            setTheme(nextTheme);
        });
    }, [setTheme]);
    useEffect(() => {
        const root = window.document.documentElement;
        if (theme === "dark") {
            root.classList.add("dark");
        } else {
            root.classList.remove("dark");
        }
        localStorage.setItem("theme", theme);
    }, [theme]);
    const toggleTheme = () => {
        setTheme((prev) => (prev === "dark" ? "light" : "dark"));
    };
    return { theme, toggleTheme, setTheme };
}