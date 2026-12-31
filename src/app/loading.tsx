import { SplashLoader } from "@/components/ui/loading";

export default function RootLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white p-6">
      <SplashLoader />
    </div>
  );
}
