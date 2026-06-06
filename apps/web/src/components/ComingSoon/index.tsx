import { Orbit } from 'lucide-react';

export default function ComingSoon() {
  return (
    <div className="h-svh bg-[#0a0e27] text-white">
      <div className="m-auto flex h-full w-full flex-col items-center justify-center gap-2">
        <Orbit size={72} />
        <h1 className="text-4xl leading-tight font-bold">Bientôt disponible 👀</h1>
        <p className="text-muted-foreground text-center">
          Cette page n&apos;est pas encore disponible. <br />
          Restez à l&apos;écoute !
        </p>
      </div>
    </div>
  );
}
