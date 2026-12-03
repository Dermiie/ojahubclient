import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Search,
  Smartphone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { helpTopics, SUPPORT_CONTACT, whatsappUrl } from "./helpContent";

// Shared focus style for the two contact cards (they are links, not shadcn buttons)
const contactCard =
  "flex min-h-[72px] items-center gap-3 rounded-[28px] px-5 py-3 outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/30";

export default function index() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  // Client-side filter on title + description
  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return helpTopics;
    return helpTopics.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <div className="flex w-full flex-col gap-6">
      {/* Header: back button on mobile, breadcrumb on desktop */}
      <header className="flex items-center gap-3">
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="size-10 rounded-full bg-background-card md:hidden"
        >
          <ChevronLeft className="size-5" />
        </Button>

        <div>
          <p className="hidden text-b2-regular text-text-secondary md:block">
            OjaHub
          </p>
          <h1 className="text-h4-bold text-text-primary md:text-h3-bold">
            Help and support
          </h1>
        </div>
      </header>

      {/* Search */}
      <div className="relative">
        <Search
          size={18}
          className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-icon-grey"
        />
        <Input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search help"
          aria-label="Search help topics"
          className="h-11 rounded-xl border-0 bg-background-card pl-11 text-b2-regular"
        />
      </div>

      {/* Help topics */}
      <section aria-labelledby="help-topics">
        <h2
          id="help-topics"
          className="mb-2 text-b2-regular text-text-secondary"
        >
          Help topics
        </h2>

        {filteredTopics.length === 0 ? (
          <p className="rounded-xl bg-background-card px-4 py-6 text-center text-b2-regular text-text-secondary">
            No help topics match “{query}”. Try another word, or talk to a
            person below.
          </p>
        ) : (
          <ul>
            {filteredTopics.map((topic) => {
              const Icon = topic.icon;
              return (
                <li
                  key={topic.slug}
                  className="border-b border-border-subtle last:border-b-0"
                >
                  <Link
                    to={`/support/${topic.slug}`}
                    className="-mx-2 flex items-center gap-4 rounded-xl px-2 py-4 outline-none transition-colors hover:bg-background-card focus-visible:ring-3 focus-visible:ring-ring/30"
                  >
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-subtle text-primary-base">
                      <Icon size={20} strokeWidth={1.8} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-b2-medium text-text-primary">
                        {topic.title}
                      </p>
                      <p className="text-b3-regular text-text-secondary">
                        {topic.description}
                      </p>
                    </div>

                    <ChevronRight
                      size={18}
                      className="shrink-0 text-icon-grey"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Talk to a person */}
      <section aria-labelledby="talk-to-person" className="flex flex-col gap-3">
        <h2 id="talk-to-person" className="text-b3-medium text-text-secondary">
          Still stuck? Talk to a person
        </h2>

        <div className="grid grid-cols-2 gap-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${contactCard} bg-primary-active text-text-inverse hover:bg-primary-hover`}
          >
            <MessageCircle size={18} className="shrink-0" />
            <div className="min-w-0">
              <p className="text-b1-medium">Chat on WhatsApp</p>
              <p className="truncate text-b4-medium sm:text-b3-regular text-text-secondary-inverse">
                {SUPPORT_CONTACT.supportHours}
              </p>
            </div>
          </a>

          <a
            href={SUPPORT_CONTACT.phoneHref}
            className={`${contactCard} bg-background-card text-text-primary hover:bg-background-muted`}
          >
            <Smartphone size={18} className="shrink-0" />
            <div className="min-w-0">
              <p className="text-b1-medium">Call us</p>
              <p className="truncate text-b4-medium sm:text-b3-regular text-text-secondary">
                {SUPPORT_CONTACT.phoneDisplay}
              </p>
            </div>
          </a>
        </div>
      </section>

      {/* Legal links */}
      <footer className="flex gap-5 text-b2-medium text-primary-active">
        <Link to={SUPPORT_CONTACT.termsPath} className="hover:underline">
          Terms of service
        </Link>
        <Link to={SUPPORT_CONTACT.privacyPath} className="hover:underline">
          Privacy policy
        </Link>
      </footer>
    </div>
  );
}
