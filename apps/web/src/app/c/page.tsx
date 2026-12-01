import type { Metadata } from 'next';
import { CrateCodeForm } from '@/components/public/CrateCodeForm';
import { PublicShell } from '@/components/public/PublicShell';

export const metadata: Metadata = { title: 'Trace a crate' };

export default function CrateSearchPage() {
  return (
    <PublicShell
      hero={
        <div className="flex flex-col gap-2 pt-2">
          <h1 className="m-0 text-[30px] font-extrabold tracking-[-0.02em]">Where did your eggs come from?</h1>
          <p className="m-0 text-sm text-sage">
            Type the code printed on the crate label, or scan its QR code with your camera.
          </p>
        </div>
      }
    >
      <section className="card p-5">
        <CrateCodeForm />
      </section>
    </PublicShell>
  );
}
