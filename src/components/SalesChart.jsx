
function SalesChart() {
  return (
    <section className="mt-8 rounded-lg bg-white p-6 shadow">
      <h2 className="mb-2 text-xl font-semibold">
        Sales Overview
      </h2>

      <p className="mb-6 text-sm text-gray-500">
        Sample chart demonstrating a lazy-loaded component.
      </p>

      <div className="flex h-48 items-end justify-around gap-4 border-b border-gray-200 px-4">
        <div className="flex h-full flex-col items-center justify-end gap-2">
          <div className="w-10 rounded-t bg-blue-500" style={{ height: "45%" }} />
          <span className="text-sm text-gray-600">Jan</span>
        </div>

        <div className="flex h-full flex-col items-center justify-end gap-2">
          <div className="w-10 rounded-t bg-blue-500" style={{ height: "70%" }} />
          <span className="text-sm text-gray-600">Feb</span>
        </div>

        <div className="flex h-full flex-col items-center justify-end gap-2">
          <div className="w-10 rounded-t bg-blue-500" style={{ height: "55%" }} />
          <span className="text-sm text-gray-600">Mar</span>
        </div>

        <div className="flex h-full flex-col items-center justify-end gap-2">
          <div className="w-10 rounded-t bg-blue-500" style={{ height: "90%" }} />
          <span className="text-sm text-gray-600">Apr</span>
        </div>
      </div>
    </section>
  )
}

export default SalesChart
