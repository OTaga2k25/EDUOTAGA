import { LifeBuoy } from "lucide-react";
import type { Metadata } from "next";
import { canonical } from '@/lib/seo';

export const metadata: Metadata = {
  title: "Help & Support",
  description:
    "Get help using the EDUOTAGA virtual laboratory — running simulations, saving experiments, and troubleshooting the Android app.",
  ...canonical('/help'),
};

export default function HelpPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center text-center px-4 animate-in fade-in duration-500">
      <div className="rounded-full bg-primary/10 p-6 mb-6">
        <LifeBuoy className="h-12 w-12 text-primary" />
      </div>
      <h1 className="text-4xl font-bold tracking-tight mb-4">Help Center</h1>
      <p className="text-muted-foreground max-w-md text-lg">
        Need help with a simulation, or want to report a scientific, technical, privacy or copyright concern? Contact OTAGA. Children should ask a parent, guardian or teacher for help. Please do not include student personal details.
      </p>
      <a className="mt-5 font-bold underline" href="mailto:otaga2k25@gmail.com">otaga2k25@gmail.com</a>
    </div>
  );
}
