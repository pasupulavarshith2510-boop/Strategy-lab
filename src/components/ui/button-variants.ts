import { cva } from "class-variance-authority";

export const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*="size-"])]:size-4',
  {
    variants: {
      variant: {
        default:
          'bg-blue-600 text-white hover:bg-blue-500 focus-visible:ring-blue-500/50',
        outline:
          'border border-zinc-800 bg-zinc-950 text-zinc-100 hover:bg-zinc-900 hover:text-white',
        secondary:
          'bg-zinc-800 text-zinc-100 hover:bg-zinc-700',
        ghost:
          'bg-transparent text-zinc-100 hover:bg-zinc-900 hover:text-white',
        destructive:
          'bg-red-600 text-white hover:bg-red-500 focus-visible:ring-red-500/50',
        link: 'text-blue-500 underline-offset-4 hover:text-blue-400',
      },
      size: {
        default: 'h-10 px-4',
        sm: 'h-9 rounded-lg px-3 text-xs',
        lg: 'h-11 rounded-xl px-6',
        icon: 'h-10 w-10 rounded-full p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);
