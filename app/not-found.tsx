import { ButtonLink } from "@/components/ui/Button";
import { copy } from "@/lib/copy";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <p className="font-condensed text-8xl text-accent-1">404</p>
      <h1 className="font-condensed text-5xl">{copy.notFound.title}</h1>
      <p className="mt-2 text-muted">{copy.notFound.body}</p>
      <ButtonLink href="/shop" size="lg" className="mt-6">{copy.notFound.cta}</ButtonLink>
    </div>
  );
}
