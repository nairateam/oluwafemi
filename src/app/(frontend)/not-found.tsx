import { Button, Mono } from "@/components/ui";

export default function NotFound() {
  return (
    <main id="main" className="wrap flex flex-1 flex-col items-start justify-center gap-6 py-32">
      <Mono className="text-ink-2">404</Mono>
      <h1 className="max-w-[14ch] text-[44px] leading-none font-bold tracking-[-0.045em] lg:text-[80px]">This page isn’t here.</h1>
      <p className="text-[17px] text-ink-2">It may have moved, or the link was mistyped.</p>
      <div className="flex gap-3">
        <Button href="/" icon="arrow-right">
          Home
        </Button>
        <Button href="/work" variant="outline">
          See the work
        </Button>
      </div>
    </main>
  );
}
