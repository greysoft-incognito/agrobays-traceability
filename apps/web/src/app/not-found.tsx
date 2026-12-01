import { buttonClasses } from '@agrobays/ui/web';
import { SearchX } from 'lucide-react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-[60dvh] flex-1 items-center justify-center p-6">
      <div className="card flex max-w-md flex-col items-center gap-4 p-10 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-lime-soft text-forest-soft">
          <SearchX aria-hidden="true" size={26} />
        </span>
        <h1 className="m-0 text-2xl font-extrabold tracking-[-0.02em]">Nothing here</h1>
        <p className="m-0 text-sm text-muted">
          We could not find that page or record. Check the code and try again.
        </p>
        <Link href="/" className={buttonClasses('primary')}>
          Back to the command center
        </Link>
      </div>
    </div>
  );
}
