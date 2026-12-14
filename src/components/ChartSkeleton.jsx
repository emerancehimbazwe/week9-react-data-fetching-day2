
function ChartSkeleton() {
  return (
    <section
      className="mt-8 animate-pulse rounded-lg bg-white p-6 shadow"
      aria-hidden="true"
    >
      <div className="mb-4 h-6 w-1/3 rounded bg-gray-200" />
      <div className="mb-6 h-4 w-2/3 rounded bg-gray-200" />

      <div className="flex h-48 items-end justify-around gap-4">
        <div className="h-20 w-10 rounded-t bg-gray-200" />
        <div className="h-32 w-10 rounded-t bg-gray-200" />
        <div className="h-24 w-10 rounded-t bg-gray-200" />
        <div className="h-40 w-10 rounded-t bg-gray-200" />
      </div>
    </section>
  )
}

export default ChartSkeleton
