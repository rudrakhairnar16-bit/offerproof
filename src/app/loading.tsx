export default function Loading() {
  return (
    <div className="min-h-screen bg-[#f5efe6] text-stone-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-6">
        <div className="h-6 w-36 rounded-full bg-[#ede4d8] animate-pulse" />
        <div className="h-12 w-2/3 rounded-2xl bg-[#ede4d8] animate-pulse" />
        <div className="grid md:grid-cols-2 gap-6">
          <div className="h-56 rounded-2xl bg-[#faf6f0] border border-[#d8cbb8] animate-pulse" />
          <div className="h-56 rounded-2xl bg-[#faf6f0] border border-[#d8cbb8] animate-pulse" />
        </div>
      </div>
    </div>
  );
}
