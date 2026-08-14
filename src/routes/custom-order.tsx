import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { createCustomOrder } from "@/lib/custom-orders.functions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Cake, ArrowLeft, CheckCircle } from "lucide-react";

export const Route = createFileRoute("/custom-order")({
  head: () => ({
    meta: [
      { title: "Custom cake order — nglocakes" },
      {
        name: "description",
        content:
          "Tell us about your dream cake. Birthday tiers, wedding cakes, flavour swaps — nglocakes bakes custom orders to your occasion.",
      },
      { property: "og:title", content: "Custom cake order — nglocakes" },
      {
        property: "og:description",
        content:
          "Tell us about your dream cake and we will bake it to your occasion.",
      },
    ],
  }),
  component: CustomOrderPage,
});

function CustomOrderPage() {
  const submitCustomOrder = useServerFn(createCustomOrder);
  const [submitted, setSubmitted] = useState(false);
  const [reference, setReference] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);

    const form = e.currentTarget;
    const formData = new FormData(form);

    try {
      const result = await submitCustomOrder({
        data: {
          customerName: String(formData.get("customerName")),
          phone: String(formData.get("phone")),
          email: String(formData.get("email")),
          occasion: String(formData.get("occasion")),
          description: String(formData.get("description")),
          budget: String(formData.get("budget")),
          deliveryDate: String(formData.get("deliveryDate")),
        },
      });

      setReference(result.reference);
      setSubmitted(true);
      toast.success("Custom order request submitted");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  }


  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-14">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to home
        </Link>

        {submitted ? (
          <div className="mt-10 rounded-[3.5rem] border-[3px] border-cream bg-card p-10 text-center shadow-[0_20px_50px_-12px_color-mix(in_oklab,var(--crust)_20%,transparent)]">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-primary/10">
              <CheckCircle className="h-8 w-8 text-primary" />
            </div>
            <h1 className="mt-6 font-display text-3xl text-crust">We got your idea</h1>
            <p className="mt-3 text-muted-foreground">
              Your custom order reference is{" "}
              <span className="font-display text-lg text-primary">{reference}</span>
              . We will reach out soon to talk flavours, sizing, and delivery.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5 hover:bg-primary/90"
              >
                Browse the shop
                <span aria-hidden>→</span>
              </Link>
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-3 text-sm font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                Back home
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-10">
            <div className="mb-8 text-center">
              <div className="mb-3 flex items-center justify-center">
                <span className="h-px w-8 bg-primary" />
                <Cake className="mx-3 h-5 w-5 text-primary" />
                <span className="h-px w-8 bg-primary" />
              </div>
              <h1 className="font-display text-4xl text-crust">Tell us your dream cake</h1>
              <p className="mt-3 text-muted-foreground">
                Birthdays, weddings, surprises, or a flavour you cannot forget — we will bake it.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="relative rounded-[3.5rem] border-[3px] border-cream bg-card p-6 sm:p-10 shadow-[0_20px_50px_-12px_color-mix(in_oklab,var(--crust)_20%,transparent)]"
            >
              <div className="absolute -inset-1 -z-10 rounded-[4rem] border border-border opacity-40" />

              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="customerName">Your name</Label>
                  <Input
                    id="customerName"
                    name="customerName"
                    required
                    minLength={2}
                    maxLength={120}
                    placeholder="Ada Nwosu"
                    className="h-12 rounded-full border-border bg-background px-4"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone number</Label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    required
                    minLength={7}
                    maxLength={30}
                    placeholder="0803 123 4567"
                    className="h-12 rounded-full border-border bg-background px-4"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    maxLength={160}
                    placeholder="you@example.com"
                    className="h-12 rounded-full border-border bg-background px-4"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="occasion">Occasion</Label>
                  <Input
                    id="occasion"
                    name="occasion"
                    maxLength={80}
                    placeholder="Birthday, wedding, anniversary…"
                    className="h-12 rounded-full border-border bg-background px-4"
                  />
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="deliveryDate">When do you need it?</Label>
                  <Input
                    id="deliveryDate"
                    name="deliveryDate"
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    className="h-12 rounded-full border-border bg-background px-4"
                  />
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="budget">Rough budget (optional)</Label>
                  <Input
                    id="budget"
                    name="budget"
                    maxLength={40}
                    placeholder="e.g. ₦30,000 – ₦50,000"
                    className="h-12 rounded-full border-border bg-background px-4"
                  />
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="description">Describe your cake</Label>
                  <Textarea
                    id="description"
                    name="description"
                    required
                    minLength={10}
                    maxLength={2000}
                    rows={5}
                    placeholder="Size, flavours, colours, decorations, anything you imagine…"
                    className="rounded-3xl border-border bg-background px-4 py-3"
                  />
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted-foreground">
                  We will reply within 24 hours to confirm details and pricing.
                </p>
                <Button
                  type="submit"
                  size="lg"
                  disabled={isSubmitting}
                  className="rounded-full bg-primary px-8 text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5 hover:bg-primary/90 disabled:opacity-50"
                >
                  {isSubmitting ? "Sending…" : "Send request"}
                </Button>
              </div>
            </form>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
