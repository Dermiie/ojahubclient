import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ChevronLeft, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { helpArticles, helpTopics } from "./helpContent";

type Vote = "yes" | "no" | null;

/* "Was this helpful?" section –has its own component so the vote resets whenever
   the article changes (i passed the key={article.slug} below). */
function ArticleFeedback() {
  const [vote, setVote] = useState<Vote>(null);

  const submit = (value: Exclude<Vote, null>) => {
    setVote(value);
    // TODO (backend): POST /help/feedback { articleSlug, helpful: value === 'yes' }
  };

  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-background-card px-4 py-3">
      <p className="text-b2-medium text-text-primary">
        {vote ? "Thanks for your feedback." : "Was this helpful?"}
      </p>

      {!vote && (
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="lg"
            onClick={() => submit("yes")}
            className="h-10 rounded-full px-5"
          >
            Yes
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => submit("no")}
            className="h-10 rounded-full px-5"
          >
            No
          </Button>
        </div>
      )}
    </div>
  );
}

export default function helpLayout() {
  const navigate = useNavigate();
  const { slug } = useParams<{ slug: string }>();

  const article = slug ? helpArticles[slug] : undefined;
  const topic = helpTopics.find((t) => t.slug === slug);

  return (
    <div className="flex w-full flex-col gap-6">
      {/* Header */}
      <header className="flex items-center gap-6">
        <Button
          variant="ghost"
          onClick={() => navigate("/support")}
          aria-label="Back to help and support"
          className="size-10 rounded-full bg-background-card md:size-12 md:border md:border-border-default md:bg-background-main"
        >
          <ChevronLeft className="size-5" />
        </Button>

        <div className="flex flex-col gap-2">
          <Link
            to="/support"
            className="hidden text-b2-regular text-text-secondary hover:underline md:block"
          >
            Help and support
          </Link>
          <h1 className="text-h4-bold text-text-primary md:text-h3-bold">
            <span className="md:hidden">Help</span>
            <span className="hidden md:inline">Help article</span>
          </h1>
        </div>
      </header>

      {/* Article not written yet / bad URL */}
      {!article ? (
        <div className="rounded-2xl bg-background-card px-5 py-8 text-center">
          <p className="text-b1-medium text-text-primary">
            {topic ? `“${topic.title}” is coming soon` : "Article not found"}
          </p>
          <p className="mt-1 text-b2-regular text-text-secondary">
            {topic
              ? "We are still writing this guide. Talk to a person on the help page in the meantime."
              : "This article may have been moved. Go back to help and support to find it."}
          </p>
          <Link
            to="/support"
            className="mt-4 inline-block text-b2-medium text-primary-active hover:underline"
          >
            Back to help and support
          </Link>
        </div>
      ) : (
        <article className="flex flex-col gap-5">
          {/* Topic chip: shadcn "secondary" = primary-subtle bg + primary-active text */}
          <Badge
            variant="secondary"
            className="h-7 px-3 text-b3-medium text-primary-active"
          >
            {article.topic}
          </Badge>

          <h2 className="text-h4-bold text-text-primary">{article.title}</h2>

          <p className="text-base leading-relaxed text-text-secondary">
            {article.intro}
          </p>

          {/* Numbered steps */}
          {article.steps && (
            <ol className="flex flex-col gap-3">
              {article.steps.map((step, i) => (
                <li key={step} className="flex items-start gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-text-primary text-b2-medium text-text-inverse">
                    {i + 1}
                  </span>
                  <span className="pt-1 text-base leading-snug text-text-secondary">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          )}

          {/* Warning callout (same beige/brown as the Yearly Plan card in sidebar.tsx) */}
          {article.warning && (
            <div
              role="note"
              className="flex items-start gap-3 rounded-2xl bg-[#F8F1E8] px-4 py-4 text-b2-regular text-[#8A5A33]"
            >
              <TriangleAlert size={20} className="mt-0.5 shrink-0" />
              <p>
                <strong className="font-semibold text-[#5C3A1E]">
                  {article.warning.title}
                </strong>{" "}
                {article.warning.body}
              </p>
            </div>
          )}

          <ArticleFeedback key={article.slug} />
        </article>
      )}
    </div>
  );
}
