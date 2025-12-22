import { CheckSquare } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <CheckSquare className="h-7 w-7 text-primary" />
      <h1 className="font-headline text-xl font-bold tracking-tight text-foreground">
        Smart To-Do
      </h1>
    </div>
  );
}
