import { HeroSearch } from "@/components/home/hero-search";
import { Message } from "@/components/layout/message";

/**
 * The first thing on the page: one line of what this is, and one search field. The studio chooser follows
 * straight away, so a first visit has one thing to read, one thing to type into and one thing to pick.
 */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-8 md:pt-12">
      <div className="flex flex-col gap-3">
        <h1 id="hero-title" className="max-w-4xl text-3xl leading-[1.1] font-medium sm:text-4xl md:text-5xl">
          <Message id="home.hero.title" />{" "}
          <span className="text-muted-foreground">
            <Message id="home.hero.accent" />
          </span>
        </h1>
        <p className="max-w-xl text-base text-muted-foreground">
          <Message id="home.tagline" />
        </p>
      </div>
      <HeroSearch />
    </section>
  );
}
