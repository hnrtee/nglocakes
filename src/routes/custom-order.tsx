import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ArrowRight, Cake, Heart, MessageCircle, Sparkles } from "lucide-react";
import { CustomCakeOrderForm } from "@/components/CustomCakeOrderForm";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { cakeImage } from "@/lib/cake-images";
import { customGalleryQueryOptions } from "@/lib/cakes";

export const Route = createFileRoute("/custom-order")({
  head: () => ({
    meta: [
      { title: "Design your dream custom cake — nglocakes" },
      {
        name: "description",
        content:
          "Design a one-of-a-kind custom or theme cake for your celebration and tell us every detail online.",
      },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(customGalleryQueryOptions()),
  component: CustomOrderPage,
});

function CakeGallery() {
  const { data: gallery } = useSuspenseQuery(customGalleryQueryOptions());
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    if (!api) return;
    const update = () => setSelected(api.selectedScrollSnap());
    update();
    api.on("select", update);
    api.on("reInit", update);
    return () => {
      api.off("select", update);
      api.off("reInit", update);
    };
  }, [api]);

  return (
    <Carousel
      setApi={setApi}
      opts={{ loop: gallery.length > 1 }}
      className="mx-auto w-full max-w-6xl"
      aria-label="Custom cake inspiration"
    >
      <CarouselContent>
        {gallery.map((slide, index) => (
          <CarouselItem
            key={`${slide.image}-${index}`}
            className="basis-full sm:basis-1/2 lg:basis-1/3"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] border-[4px] border-cream bg-muted shadow-2xl sm:aspect-[4/5] lg:aspect-[3/4]">
              <img
                src={cakeImage(slide.image)}
                alt={slide.alt}
                width={1400}
                height={900}
                className="size-full object-cover motion-safe:transition-transform motion-safe:duration-700"
              />
              <div
                className="absolute inset-0 bg-linear-to-t from-crust/35 via-transparent to-transparent"
                aria-hidden
              />
              <p className="absolute bottom-4 left-4 right-4 rounded-full bg-cream/90 px-4 py-2 text-center text-xs text-crust backdrop-blur sm:text-sm">
                Designed for your celebration. Finished by hand.
              </p>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      {gallery.length > 1 && (
        <>
          <CarouselPrevious className="left-4 size-11 border-0 bg-cream/90 text-crust shadow-lg hover:bg-cream sm:left-6" />
          <CarouselNext className="right-4 size-11 border-0 bg-cream/90 text-crust shadow-lg hover:bg-cream sm:right-6" />
          <div className="mt-5 flex justify-center gap-2" aria-label="Choose a gallery slide">
            {gallery.map((slide, index) => (
              <button
                key={`${slide.image}-dot`}
                type="button"
                onClick={() => api?.scrollTo(index)}
                aria-label={`Show cake ${index + 1}`}
                aria-current={selected === index ? "true" : undefined}
                className={`h-2.5 rounded-full transition-all motion-reduce:transition-none ${selected === index ? "w-8 bg-primary" : "w-2.5 bg-border hover:bg-primary/50"}`}
              />
            ))}
          </div>
        </>
      )}
    </Carousel>
  );
}

function CustomOrderPage() {
  const steps = [
    {
      icon: MessageCircle,
      title: "Share the full vision",
      copy: "Tell us about the event, size, flavours, finish, theme and all the personal details.",
    },
    {
      icon: Sparkles,
      title: "Review it together",
      copy: "We review the brief and continue the conversation with you by email or WhatsApp.",
    },
    {
      icon: Heart,
      title: "Confirm your date",
      copy: "When the design is accepted, payment confirms the order and reserves your date.",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="overflow-hidden bg-secondary/45 px-5 pb-16 pt-14 sm:pb-24 sm:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">
              Custom design & theme cakes
            </p>
            <h1 className="mt-5 font-display text-5xl leading-[1.02] text-crust sm:text-7xl">
              Design your dream cake
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Choose your theme, flowers, flavours and personal details. Our custom cakes use 2D
              toppers and unique non-edible props to create a one-of-a-kind centrepiece.
            </p>
            <a
              href="#design-form"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3 font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:-translate-y-0.5"
            >
              Complete the order form <ArrowRight className="size-4" />
            </a>
          </div>
          <div className="mx-auto mt-12 max-w-6xl">
            <CakeGallery />
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
          <div className="text-center">
            <p className="text-xs uppercase tracking-[0.25em] text-primary">
              How custom ordering works
            </p>
            <h2 className="mt-3 font-display text-4xl text-crust">
              From your vision to our kitchen
            </h2>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {steps.map(({ icon: StepIcon, title, copy }, index) => (
              <article key={title} className="rounded-[2rem] border border-border bg-card p-7">
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-full bg-primary/10 text-primary">
                    <StepIcon className="size-5" />
                  </span>
                  <span className="font-display text-3xl text-border">0{index + 1}</span>
                </div>
                <h3 className="mt-6 font-display text-2xl text-crust">{title}</h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">{copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-16 sm:pb-20">
          <div className="relative overflow-hidden rounded-[3rem] bg-crust px-7 py-12 text-cream sm:px-14 lg:grid lg:grid-cols-[1fr_auto] lg:items-center lg:gap-12">
            <div
              className="absolute -right-16 -top-20 size-64 rounded-full bg-primary/25 blur-3xl"
              aria-hidden
            />
            <div className="relative">
              <p className="text-xs uppercase tracking-[0.25em] text-cream/60">
                Choose flavours with confidence
              </p>
              <h2 className="mt-3 font-display text-4xl">Try every flavour in one Taster Box</h2>
              <p className="mt-4 max-w-2xl leading-relaxed text-cream/75">
                Taste the collection side by side before choosing the flavour for your custom cake.
              </p>
            </div>
            <Link
              to="/shop/$slug"
              params={{ slug: "taster-box" }}
              className="relative mt-7 inline-flex items-center gap-2 rounded-full bg-cream px-6 py-3 font-semibold text-crust transition hover:-translate-y-0.5 lg:mt-0"
            >
              Try the Taster Box <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>

        <section
          id="design-form"
          className="scroll-mt-24 border-t border-border bg-secondary/30 px-5 py-16 sm:py-24"
        >
          <div className="mx-auto max-w-4xl">
            <div className="mb-9 text-center">
              <div className="flex items-center justify-center">
                <span className="h-px w-8 bg-primary" />
                <Cake className="mx-3 size-5 text-primary" />
                <span className="h-px w-8 bg-primary" />
              </div>
              <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
                The more detail you share, the better we can understand the cake you are imagining.
              </p>
            </div>
            <CustomCakeOrderForm />
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
