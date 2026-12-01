import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { CheckCircle, ImagePlus, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createCustomOrder } from "@/lib/custom-orders.functions";

const flavours = [
  "Vanilla cake",
  "Strawberry",
  "Fruit cake",
  "Funfetti",
  "Coconut",
  "Marble",
  "Chocolate cake",
  "Red velvet",
  "Cookies and cream",
  "Carrot cake",
];

const fillings = [
  "Vanilla buttercream",
  "Whipped caramel",
  "Dark chocolate",
  "White chocolate",
  "Cookies & cream",
  "Cream cheese",
];

const addOns = [
  "Decorative fans & balls",
  "Flowers & decorative fan",
  "Faux flowers",
  "Fresh florals",
  "Hand-crafted sugar florals",
  "Decorative balls",
  "Personalised topper / name tag",
  "Fondant teddy bears",
  "Other accessories (sprinkles, butterflies, gold flecks, etc.)",
  "Add a theme (sports, movies, artist, etc.)",
  "Geode design",
];

export function CustomCakeOrderForm() {
  const submitCustomOrder = useServerFn(createCustomOrder);
  const [submitted, setSubmitted] = useState(false);
  const [reference, setReference] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [inspirationImage, setInspirationImage] = useState("");

  async function handleImage(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      setInspirationImage("");
      return;
    }
    if (!(["image/jpeg", "image/png", "image/webp"] as string[]).includes(file.type)) {
      toast.error("Please use a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Please choose an image smaller than 2 MB.");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setInspirationImage(String(reader.result ?? ""));
    reader.readAsDataURL(file);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const selectedFlavours = formData.getAll("cakeFlavours").map(String);
    if (selectedFlavours.length === 0) {
      toast.error("Choose at least one cake flavour.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitCustomOrder({
        data: {
          customerName: String(formData.get("customerName") ?? ""),
          phone: String(formData.get("phone") ?? ""),
          email: String(formData.get("email") ?? ""),
          occasion: String(formData.get("occasion") ?? ""),
          description: String(formData.get("description") ?? ""),
          budget: String(formData.get("budget") ?? ""),
          deliveryDate: String(formData.get("deliveryDate") ?? ""),
          details: {
            city: String(formData.get("city") ?? ""),
            stateProvince: String(formData.get("stateProvince") ?? ""),
            postalCode: String(formData.get("postalCode") ?? ""),
            guestCount: String(formData.get("guestCount") ?? ""),
            venueAddress: String(formData.get("venueAddress") ?? ""),
            deliveryTime: String(formData.get("deliveryTime") ?? ""),
            fulfilment: String(formData.get("fulfilment")) as "pickup" | "delivery",
            eventStyle: String(formData.get("eventStyle")) as
              "modern" | "traditional" | "garden-outdoor" | "other",
            otherStyle: String(formData.get("otherStyle") ?? ""),
            cakeCovering: String(formData.get("cakeCovering")) as
              "swiss-meringue-buttercream" | "ganache" | "fondant",
            cakeTier: String(formData.get("cakeTier")) as "1" | "2" | "3" | "4",
            cakeFlavours: selectedFlavours,
            fillings: formData.getAll("fillings").map(String),
            designAddOns: formData.getAll("designAddOns").map(String),
            cakeCategory: String(formData.get("cakeCategory")) as
              "custom-design" | "theme-cake" | "wedding-custom",
            matchingCupcakes: String(formData.get("matchingCupcakes")) as
              "none" | "6" | "12" | "24" | "40",
            inspirationImage,
            policiesAccepted: true,
          },
        },
      });
      setReference(result.reference);
      setSubmitted(true);
      toast.success("Custom cake request submitted");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-[3rem] border-[3px] border-cream bg-card p-10 text-center shadow-xl">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-primary/10">
          <CheckCircle className="size-8 text-primary" />
        </div>
        <h2 className="mt-6 font-display text-4xl text-crust">We have your dream cake</h2>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
          Your request reference is{" "}
          <strong className="font-display text-xl text-primary">{reference}</strong>. We will review
          everything and contact you by email or WhatsApp within 24–48 hours.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/shop"
            className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground"
          >
            Browse the shop
          </Link>
          <Link
            to="/"
            className="rounded-full border border-border px-6 py-3 text-sm font-semibold"
          >
            Back home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[3rem] border-[3px] border-cream bg-card p-6 shadow-xl sm:p-10"
    >
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">
          Design your dream
        </p>
        <h2 className="mt-3 font-display text-4xl text-crust sm:text-5xl">
          Start your custom cake order
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
          Complete the form below. We will review your details, discuss them by email or WhatsApp,
          and confirm your order upon payment.
        </p>
      </div>

      <FormSection title="Personal details" intro="Tell us who we should contact about your cake.">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField id="customerName" label="Name" required />
          <TextField id="email" label="Email address" type="email" required />
          <TextField id="phone" label="Phone" type="tel" />
          <TextField id="city" label="City" />
          <TextField id="stateProvince" label="State / Province" />
          <TextField id="postalCode" label="ZIP / Postal code" />
        </div>
      </FormSection>

      <FormSection
        title="Event details"
        intro="Tell us about the celebration and where the cake needs to be."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            id="deliveryDate"
            label="Event date"
            type="date"
            required
            min={new Date().toISOString().split("T")[0] ?? ""}
          />
          <TextField
            id="occasion"
            label="Event"
            placeholder="Birthday, wedding, graduation…"
            required
          />
          <TextField id="guestCount" label="Number of guests" type="number" min="1" required />
          <TextField id="deliveryTime" label="Delivery time" type="time" />
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="venueAddress">Venue / delivery address *</Label>
            <Textarea id="venueAddress" name="venueAddress" required minLength={5} rows={3} />
          </div>
          <TextField id="budget" label="What is your budget?" placeholder="$150 minimum" />
        </div>
        <ChoiceGrid
          legend="Pickup or delivery?"
          name="fulfilment"
          required
          options={[
            ["pickup", "Pickup — Dunwoody"],
            ["delivery", "Delivery — starts at $20 depending on miles"],
          ]}
        />
      </FormSection>

      <FormSection
        title="Your event style"
        intro="Choose the atmosphere that feels closest to your celebration."
      >
        <ChoiceGrid
          legend="How would you describe your event style?"
          name="eventStyle"
          required
          options={[
            ["modern", "Modern"],
            ["traditional", "Traditional"],
            ["garden-outdoor", "Garden / outdoor"],
            ["other", "Other"],
          ]}
        />
        <div className="mt-4 space-y-2">
          <Label htmlFor="otherStyle">Describe another style</Label>
          <Input id="otherStyle" name="otherStyle" placeholder="Colours, mood, references…" />
        </div>
      </FormSection>

      <FormSection
        title="Cake details"
        intro="Choose the structure and finish. We will confirm what works best for your design."
      >
        <ChoiceGrid
          legend="Cake covering"
          name="cakeCovering"
          required
          options={[
            ["swiss-meringue-buttercream", "Swiss meringue buttercream"],
            ["ganache", "Ganache"],
            ["fondant", "Fondant"],
          ]}
        />
        <ChoiceGrid
          legend="Cake tier"
          name="cakeTier"
          required
          options={[
            ["1", "1 tier"],
            ["2", "2 tiers"],
            ["3", "3 tiers"],
            ["4", "4 tiers"],
          ]}
        />
        <CheckGrid
          legend="Cake flavours — select all that apply"
          name="cakeFlavours"
          options={flavours}
        />
        <CheckGrid legend="Fillings" name="fillings" options={fillings} />
        <CheckGrid legend="Add-on design options" name="designAddOns" options={addOns} />
      </FormSection>

      <FormSection title="Design collection" intro="Choose the kind of order you are planning.">
        <div className="grid gap-4 md:grid-cols-3">
          <PriceChoice
            name="cakeCategory"
            value="custom-design"
            title="Custom design cake"
            price="Starting at $150"
            description="Inspiration, colours and flavours guide our decorators, with room for their creative touch."
          />
          <PriceChoice
            name="cakeCategory"
            value="theme-cake"
            title="Theme cake"
            price="Starting at $150"
            description="Graduation, characters, sports and other themes translated into a unique cake."
          />
          <PriceChoice
            name="cakeCategory"
            value="wedding-custom"
            title="Wedding custom design"
            price="Starting at $500"
            description="Any listed flavour or colour, with a curated selection of wedding designs."
          />
        </div>
        <ChoiceGrid
          legend="Add matching cupcakes ($45–$150)"
          name="matchingCupcakes"
          required
          options={[
            ["none", "No cupcakes"],
            ["6", "6 count"],
            ["12", "12 count"],
            ["24", "24 count"],
            ["40", "40 count"],
          ]}
        />
      </FormSection>

      <FormSection
        title="Bring the idea to life"
        intro="Names, ages, colours, messages and references all help us understand the feeling you want."
      >
        <div className="space-y-2">
          <Label htmlFor="description">Describe your dream cake *</Label>
          <Textarea
            id="description"
            name="description"
            required
            minLength={10}
            maxLength={2000}
            rows={6}
            placeholder="Include the name, age, colours, special message and anything else we should know 😊"
          />
        </div>
        <div className="mt-5 space-y-2">
          <Label htmlFor="inspirationImage">Upload a sample photo</Label>
          <label
            htmlFor="inspirationImage"
            className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-border bg-background p-5 text-sm text-muted-foreground hover:border-primary"
          >
            <ImagePlus className="size-5 text-primary" />
            <span>
              {inspirationImage ? "Photo ready — choose another" : "JPG, PNG or WebP, up to 2 MB"}
            </span>
          </label>
          <Input
            id="inspirationImage"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImage}
            className="sr-only"
          />
          {inspirationImage && (
            <img
              src={inspirationImage}
              alt="Your cake inspiration preview"
              className="mt-3 max-h-72 rounded-2xl object-contain"
            />
          )}
        </div>
      </FormSection>

      <Policies />

      <label className="mt-8 flex items-start gap-3 rounded-2xl border-2 border-primary/30 bg-primary/5 p-5">
        <input
          type="checkbox"
          name="policiesAccepted"
          required
          className="mt-1 size-4 accent-primary"
        />
        <span>
          <strong className="text-crust">
            I have thoroughly reviewed and agree to the policies above.
          </strong>
          <span className="mt-1 block text-sm text-muted-foreground">
            Required before submitting your custom cake request.
          </span>
        </span>
      </label>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          If accepted, your invoice arrives within 24–48 hours.
        </p>
        <Button type="submit" size="lg" disabled={isSubmitting} className="rounded-full px-9">
          {isSubmitting ? "Sending your design…" : "Submit custom cake request"}
        </Button>
      </div>
    </form>
  );
}

function FormSection({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-10 border-t border-dashed border-border pt-9">
      <h3 className="font-display text-3xl text-crust">{title}</h3>
      <p className="mb-6 mt-2 text-sm leading-relaxed text-muted-foreground">{intro}</p>
      {children}
    </section>
  );
}

function TextField({
  id,
  label,
  type = "text",
  required = false,
  ...props
}: {
  id: string;
  label: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  min?: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>
        {label}
        {required ? " *" : ""}
      </Label>
      <Input
        id={id}
        name={id}
        type={type}
        required={required}
        className="h-12 rounded-full"
        {...props}
      />
    </div>
  );
}

function ChoiceGrid({
  legend,
  name,
  options,
  required = false,
}: {
  legend: string;
  name: string;
  options: string[][];
  required?: boolean;
}) {
  return (
    <fieldset className="mt-7">
      <legend className="text-sm font-semibold text-crust">{legend}</legend>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {options.map(([value, label]) => (
          <label
            key={value}
            className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 text-sm hover:border-primary"
          >
            <input
              type="radio"
              name={name}
              value={value}
              required={required}
              className="accent-primary"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function CheckGrid({ legend, name, options }: { legend: string; name: string; options: string[] }) {
  return (
    <fieldset className="mt-7">
      <legend className="text-sm font-semibold text-crust">{legend}</legend>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {options.map((option) => (
          <label
            key={option}
            className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 text-sm hover:border-primary"
          >
            <input type="checkbox" name={name} value={option} className="accent-primary" />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function PriceChoice({
  name,
  value,
  title,
  price,
  description,
}: {
  name: string;
  value: string;
  title: string;
  price: string;
  description: string;
}) {
  return (
    <label className="cursor-pointer rounded-2xl border border-border bg-background p-5 hover:border-primary">
      <span className="flex items-start gap-3">
        <input type="radio" name={name} value={value} required className="mt-1 accent-primary" />
        <span>
          <strong className="block font-display text-xl text-crust">{title}</strong>
          <span className="mt-1 block font-semibold text-primary">{price}</span>
          <span className="mt-3 block text-sm leading-relaxed text-muted-foreground">
            {description}
          </span>
        </span>
      </span>
    </label>
  );
}

function Policies() {
  return (
    <section className="mt-10 border-t border-dashed border-border pt-9">
      <div className="flex items-center gap-3">
        <ShieldCheck className="size-6 text-primary" />
        <h3 className="font-display text-3xl text-crust">Size, care and order policies</h3>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        Please review these details carefully before submitting.
      </p>
      <div className="mt-6 space-y-3">
        <Policy title="Cake size guide">
          <p>
            <strong>Single tier:</strong> 5&quot;, 6&quot;, 7&quot;, 8&quot; and 10&quot;, excluding
            vintage cakes, small celebration cakes and cake/cupcake sets.
          </p>
          <p>
            <strong>Two tiers:</strong> available combinations use 12&quot;, 10&quot; or 8&quot;
            bases with 9&quot;, 7&quot;, 6&quot; or 5&quot; top tiers.
          </p>
          <p>
            <strong>Three tiers:</strong> available combinations use 12&quot;, 10&quot; or 8&quot;
            bases, 10&quot;, 8&quot;, 7&quot; or 6&quot; middles, and 6&quot;, 5&quot; or 4&quot;
            top tiers.
          </p>
        </Policy>
        <Policy title="Design agreement">
          <p>
            Sample and past photos are inspiration, not templates. Every cake is individually
            crafted and will have unique variations. We do not duplicate another artist&apos;s work
            exactly; our decorators add a personal touch to create an exclusive design.
          </p>
        </Policy>
        <Policy title="Transportation and cutting">
          <ul>
            <li>
              Keep the cake level on the car floor or another flat, stable surface—never on a seat.
            </li>
            <li>Run the AC high, drive gently and do not leave the cake in the car.</li>
            <li>Carry level with two hands from the bottom.</li>
            <li>Cut with a warm, dry knife and wipe it between slices.</li>
          </ul>
        </Policy>
        <Policy title="Storage">
          <ul>
            <li>
              <strong>Buttercream:</strong> keep cool; refrigerate if not serving within four hours,
              then remove one to two hours before serving.
            </li>
            <li>
              <strong>Ganache:</strong> keep below 72°F; refrigerate overnight and sit 30–45 minutes
              before cutting.
            </li>
            <li>
              <strong>Fondant:</strong> do not refrigerate; keep in a cool, dry room with AC in
              humid weather.
            </li>
            <li>Remove all inedible decorations, props and support dowels before serving.</li>
          </ul>
        </Policy>
        <Policy title="Allergies">
          <p>
            Contains wheat, dairy, eggs and soy. May contain traces of tree nuts and peanuts from
            shared equipment. Cakes are baked in a home kitchen that processes common allergens. We
            cannot accommodate allergy requests or guarantee allergen-free cakes.
          </p>
        </Policy>
        <Policy title="Important ordering terms">
          <ul>
            <li>
              Allow at least one week for single-tier cakes and two weeks for two tiers or more.
              Otherwise, a $25 rush fee applies.
            </li>
            <li>
              If accepted, an invoice is sent within 24–48 hours. A 70% payment confirms the date,
              with the remaining 30% due 48 hours before pickup or delivery. Payment must be sent
              within 48 hours to reserve the date.
            </li>
            <li>Payments may be made through the invoice, Zelle, Apple Pay or Cash App.</li>
            <li>
              Only listed décor and flavours are offered. Cakes are traditional round or square
              shapes.
            </li>
            <li>
              No refunds after ordering. Eligible cancellations made before production may receive
              credit for another cake within two months.
            </li>
            <li>
              We are not responsible for damage after pickup. Pickup has a strict one-hour window.
            </li>
          </ul>
        </Policy>
      </div>
    </section>
  );
}

function Policy({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="group rounded-2xl border border-border bg-background p-5">
      <summary className="cursor-pointer font-semibold text-crust">{title}</summary>
      <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
        {children}
      </div>
    </details>
  );
}
