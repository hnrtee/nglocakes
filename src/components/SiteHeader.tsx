import { Link } from "@tanstack/react-router";
import { ShoppingBasket } from "lucide-react";
import { useCart } from "@/lib/cart";

export function SiteHeader() {
  const { count } = useCart();

  return (
    <header className="border-b border-border bg-cream/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link to="/" className="font-display text-xl tracking-tight text-crust">
          nglo<span className="text-primary">cakes</span>
        </Link>
        <nav className="flex items-center gap-6 text-sm">
          <Link to="/shop" className="transition-colors hover:text-primary">
            Shop
          </Link>
          <Link to="/cart" className="flex items-center gap-2 transition-colors hover:text-primary">
            <ShoppingBasket className="size-4" aria-hidden />
            <span>Basket{count > 0 ? ` (${count})` : ""}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
