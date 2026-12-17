import { navigation } from "./navigation";
import { useEffect, useRef } from "react";
import { Menu } from "lucide-react";
import { useLocation } from "react-router-dom";
import { APP_CONFIG } from "@/config/app";
import { Sidebar, Wordmark } from "./Sidebar";

export function TopNav() {
  const menu = useRef<HTMLDialogElement>(null);
  const { pathname } = useLocation();
  const close = () => menu.current?.close();

  useEffect(() => {
    const page = navigation.find(({ href }) => href === pathname);
    document.title = page
      ? page.title + " | " + APP_CONFIG.name
      : APP_CONFIG.name;
    close();
  }, [pathname]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 821px)");
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);

  return (
    <header className="mobile-bar">
      <button
        type="button"
        aria-label="Open navigation menu"
        aria-haspopup="dialog"
        onClick={() => menu.current?.showModal()}
      >
        <Menu size={21} aria-hidden />
      </button>
      <Wordmark />
      <dialog
        ref={menu}
        aria-label="Navigation"
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <Sidebar onNavigate={close} />
      </dialog>
    </header>
  );
}
