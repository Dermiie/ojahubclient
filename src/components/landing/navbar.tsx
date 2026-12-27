import { useEffect, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Menu } from "lucide-react";
import { Link, useLocation } from "react-router"; // LINKS
import logo from "@/assets/logo/Logo-forgot password.svg";
import { buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "cn";
import {
  LINKS,
  NAV_LINKS,
  scrollToSection,
} from "../../features/landing/content";

function getActiveSection() {
  const atBottom =
    window.innerHeight + window.scrollY >=
    document.documentElement.scrollHeight - 2;
  // A section counts once its top passes this line.
  // At the page bottom, use the whole screen so a short last section still activates.
  const line = window.innerHeight * (atBottom ? 1 : 0.35);

  let activeId: string | null = null;
  let closestTop = -Infinity;

  for (const { id } of NAV_LINKS) {
    const top = document.getElementById(id)?.getBoundingClientRect().top;
    if (top !== undefined && top <= line && top > closestTop) {
      activeId = id;
      closestTop = top;
    }
  }

  return activeId;
}

// LINKS: returns a page path for About us and Contact, nothing for section links
const getPagePath = (label: string) => {
  const name = label.toLowerCase();
  if (name.startsWith("about")) return "/about";
  if (name.startsWith("contact")) return "/contact";
  return null;
};

export default function Navbar() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  // LINKS: on the About or Contact page, that link is the active one
  const { pathname } = useLocation();
  const currentId =
    NAV_LINKS.find((link) => getPagePath(link.label) === pathname)?.id ??
    activeId;
  const isActive = (id: string) => currentId === id;

  useMotionValueEvent(scrollY, "change", (y) => {
    setScrolled(y > 24);
    setActiveId(getActiveSection());
  });

  // set the correct link on first load (e.g. after a refresh mid-page)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setActiveId(getActiveSection()));
    return () => cancelAnimationFrame(frame);
  }, []);

  const goTo = (id: string) => {
    setMenuOpen(false);
    // wait for the sheet to start closing so the scroll is not interrupted
    window.setTimeout(() => scrollToSection(id), 120);
  };

  return (
    <motion.header
      initial={{ y: -28, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "sticky top-0 z-40 transition-[background-color,box-shadow,backdrop-filter] duration-300",
        scrolled
          ? "bg-background-main/80 shadow-[0_1px_0_var(--color-border-subtle)] backdrop-blur-md"
          : "bg-transparent",
      )}
    >
      <div className="mx-auto md:mx-3 flex h-19 w-full items-center justify-between px-4.5 md:h-24.25 lg:px-29.25 ">
        <Link to={LINKS.home} aria-label="OjaHub home" className="shrink-0">
          <img src={logo} alt="OjaHub" className="h-10 w-auto lg:h-[46.3px] " />
        </Link>

        {/* desktop pill menu */}
        <nav
          aria-label="Main"
          className="hidden items-center rounded-full bg-background-card p-1 lg:flex"
          onMouseLeave={() => setHovered(null)}
        >
          {NAV_LINKS.map((link) => {
            const path = getPagePath(link.label); // LINKS

            // LINKS: shared by the link and button versions
            const itemProps = {
              onMouseEnter: () => setHovered(link.id),
              onFocus: () => setHovered(link.id),
              onBlur: () => setHovered(null),
              className: cn(
                "relative px-5 py-3 text-b2-medium text-text-secondary transition-colors hover:text-text-primary hover:font-semibold focus:text-text-primary focus:font-semibold ",
                isActive(link.id) && "font-semibold text-text-primary",
              ),
            };

            const content = (
              <>
                {(hovered ?? currentId) === link.id && ( // LINKS
                  <motion.span
                    layoutId="nav-highlight"
                    className="absolute inset-1 rounded-[14px] bg-[#FFFFFF] px-2.5 py-1.75"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative">{link.label}</span>
              </>
            );

            // LINKS: About us and Contact go to their pages
            return path ? (
              <Link
                key={link.id}
                to={path}
                aria-current={isActive(link.id) ? "page" : undefined}
                {...itemProps}
              >
                {content}
              </Link>
            ) : (
              <button
                key={link.id}
                type="button"
                onClick={() => scrollToSection(link.id)}
                aria-current={isActive(link.id) ? "location" : undefined}
                {...itemProps}
              >
                {content}
              </button>
            );
          })}
        </nav>

        {/* desktop buttons */}
        <div className="hidden items-center gap-2 lg:flex">
          <Link
            to={LINKS.signIn}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-11 border-text-tertiary rounded-[60px] px-4 py-3 text-b2-medium font-bold text-text-primary hover:bg-background-card",
            )}
          >
            Sign in
          </Link>
          <Link
            to={LINKS.startTrial}
            className={cn(
              buttonVariants(),
              "h-11 bg-primary-base px-4 py-3 text-b2-medium rounded-[60px] font-bold text-text-inverse hover:bg-primary-hover",
            )}
          >
            Start free trial
          </Link>
        </div>

        {/* mobile + tablet menu button and sheet */}
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          {/* Menu closed */}
          <SheetTrigger
            aria-label="Open menu"
            className="flex size-11.5 items-center justify-center rounded-full bg-background-card text-text-primary transition-colors lg:hidden"
          >
            <Menu className="size-5.5 " />
          </SheetTrigger>

          {/* Menu Open */}
          <SheetContent>
            <SheetTitle>Menu</SheetTitle>
            <img src={logo} alt="OjaHub" className="h-10 w-auto self-start" />
            <nav aria-label="Mobile" className="mt-10 flex flex-col gap-1">
              {NAV_LINKS.map((link, index) => {
                const path = getPagePath(link.label); // LINKS
                const itemClass =
                  "shadow-xs rounded-2xl px-4 py-3.5 text-left text-h5-medium text-text-primary transition-colors";

                return (
                  <motion.div
                    key={link.id}
                    initial={{ opacity: 0, x: 24 }}
                    animate={
                      menuOpen ? { opacity: 1, x: 0 } : { opacity: 0, x: 24 }
                    }
                    transition={{ delay: 0.08 + index * 0.05, duration: 0.35 }}
                    className="flex flex-col"
                  >
                    {path ? (
                      // LINKS: go to the page and close the menu
                      <Link
                        to={path}
                        onClick={() => setMenuOpen(false)}
                        className={itemClass}
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => goTo(link.id)}
                        className={itemClass}
                      >
                        {link.label}
                      </button>
                    )}
                  </motion.div>
                );
              })}
            </nav>

            {/*  Signin + trial links */}
            <div className="mt-auto flex flex-col gap-3 ">
              <Link
                to={LINKS.startTrial}
                className={cn(
                  buttonVariants(),
                  "h-11.75 border border-primary-base bg-primary-base text-b1-medium font-bold text-text-inverse hover:bg-primary-hover",
                )}
              >
                Start free trial
              </Link>

              <Link
                to={LINKS.signIn}
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-11.75 border-text-tertiary text-b1-medium font-bold text-text-primary",
                )}
              >
                Sign in
              </Link>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </motion.header>
  );
}