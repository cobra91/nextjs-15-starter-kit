import Link from 'next/link';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm lg:flex">
        <p className="fixed top-0 left-0 flex w-full justify-center border-b border-gray-300 bg-gradient-to-b from-zinc-200 pt-8 pb-6 backdrop-blur-2xl lg:static lg:w-auto lg:rounded-xl lg:border lg:bg-gray-200 lg:p-4 dark:border-neutral-800 dark:bg-zinc-800/30 dark:from-inherit lg:dark:bg-zinc-800/30">
          Next.js Starter Kit&nbsp;
          <code className="font-mono font-bold">v1.0.0</code>
        </p>
      </div>

      <div className="before:bg-gradient-radial after:bg-gradient-conic relative z-[-1] place-items-center before:absolute before:h-[300px] before:w-[480px] before:-translate-x-1/2 before:translate-y-[-10px] before:rounded-full before:from-white before:to-transparent before:blur-2xl before:content-[''] after:absolute after:-z-20 after:h-[180px] after:w-[240px] after:translate-x-1/3 after:from-sky-200 after:via-blue-200 after:blur-2xl after:content-[''] before:lg:h-[360px] before:dark:bg-gradient-to-br before:dark:from-transparent before:dark:to-blue-700 before:dark:opacity-10 after:dark:from-sky-900 after:dark:via-[#0141ff] after:dark:opacity-40">
        <h1 className="mb-8 text-center text-6xl font-bold">Modern Web Starter</h1>
        <p className="mb-8 max-w-2xl text-center text-xl text-gray-600">
          A production-ready boilerplate with authentication, database, and modern UI. Perfect for starting your next web project quickly.
        </p>
        <div className="flex gap-4">
          <div className="rounded-xl border border-white/30 bg-white/20 p-6 backdrop-blur-lg">
            <h3 className="mb-2 text-lg font-bold">Next.js 15</h3>
            <p className="text-gray-700">Latest React 19 and App Router</p>
          </div>
          <div className="rounded-xl border border-white/30 bg-white/20 p-6 backdrop-blur-lg">
            <h3 className="mb-2 text-lg font-bold">TypeScript</h3>
            <p className="text-gray-700">Type-safe development</p>
          </div>
        </div>

        <div className="mt-12">
          <Link href="/auth/signin" className="rounded-lg bg-blue-600 px-6 py-3 text-white transition-colors hover:bg-blue-700">
            Get Started
          </Link>
        </div>
      </div>

      <div className="mb-32 grid text-center lg:w-full lg:max-w-5xl lg:grid-cols-4 lg:text-left">
        <div className="group rounded-lg border border-transparent px-5 py-4 transition-colors hover:border-gray-300 hover:bg-gray-100 hover:dark:border-neutral-700 hover:dark:bg-neutral-800/30">
          <h2 className="mb-3 text-2xl font-semibold">Authentication</h2>
          <p className="m-0 max-w-[30ch] text-sm opacity-50">Complete auth system with NextAuth v5</p>
        </div>

        <div className="group rounded-lg border border-transparent px-5 py-4 transition-colors hover:border-gray-300 hover:bg-gray-100 hover:dark:border-neutral-700 hover:dark:bg-neutral-800/30">
          <h2 className="mb-3 text-2xl font-semibold">Database Ready</h2>
          <p className="m-0 max-w-[30ch] text-sm opacity-50">PostgreSQL with Prisma ORM included</p>
        </div>

        <div className="group rounded-lg border border-transparent px-5 py-4 transition-colors hover:border-gray-300 hover:bg-gray-100 hover:dark:border-neutral-700 hover:dark:bg-neutral-800/30">
          <h2 className="mb-3 text-2xl font-semibold">Modern UI</h2>
          <p className="m-0 max-w-[30ch] text-sm opacity-50">Tailwind CSS v4 with Shadcn/UI</p>
        </div>

        <div className="group rounded-lg border border-transparent px-5 py-4 transition-colors hover:border-gray-300 hover:bg-gray-100 hover:dark:border-neutral-700 hover:dark:bg-neutral-800/30">
          <h2 className="mb-3 text-2xl font-semibold">Internationalization</h2>
          <p className="m-0 max-w-[30ch] text-sm opacity-50">Multi-language support ready</p>
        </div>
      </div>
    </main>
  );
}
