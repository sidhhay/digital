import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen p-8">
      <div className="mx-auto max-w-6xl space-y-10">
        <section className="rounded-[2rem] border border-slate-200 bg-white/90 px-8 py-12 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex rounded-full bg-blue-100 px-4 py-1 text-sm font-semibold text-blue-700">
                Diabetes Risk Management
              </span>
              <h1 className="mt-6 text-5xl font-semibold tracking-tight text-slate-900">
                Digital Twin Healthcare Dashboard
              </h1>
              <p className="mt-4 text-lg leading-8 text-slate-600">
                A polished patient and doctor portal with integrated Oracle data workflows, risk assessment tracking, and clinician actions.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Link href="/patient" className="inline-flex items-center justify-center rounded-3xl bg-slate-900 px-8 py-4 text-center text-sm font-semibold text-white shadow-lg shadow-slate-900/5 transition hover:bg-slate-800">
                Open Patient Portal
              </Link>
              <Link href="/doctor" className="inline-flex items-center justify-center rounded-3xl border border-slate-200 bg-white px-8 py-4 text-center text-sm font-semibold text-slate-900 shadow-sm transition hover:border-slate-300 hover:bg-slate-50">
                Open Doctor Portal
              </Link>
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
            <h2 className="text-xl font-semibold text-slate-900">Streamlined workflow</h2>
            <p className="mt-3 text-slate-600">Register patients, log glucose readings, identify critical cases, and manage clinician relationships from one interface.</p>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
            <h2 className="text-xl font-semibold text-slate-900">Oracle-ready backend</h2>
            <p className="mt-3 text-slate-600">Your app is configured to talk to Oracle XE with schema setup, seeding, and normalized API responses.</p>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
            <h2 className="text-xl font-semibold text-slate-900">Risk-first care</h2>
            <p className="mt-3 text-slate-600">Critical patients are surfaced immediately, and clinicians can link patients to doctors for coordinated follow-up.</p>
          </div>
        </section>

        <section className="rounded-3xl bg-slate-900/95 p-8 text-white shadow-xl border border-slate-800">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold">Ready to launch</h2>
              <p className="mt-2 text-slate-300">Run the database setup once and use the patient or doctor portals to interact with your Oracle backend.</p>
            </div>
            <Link href="/api/setup" target="_blank" className="inline-flex items-center justify-center rounded-3xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400">
              Run Database Setup
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
