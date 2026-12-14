function ErrorState({ message, onRetry }) {
  return (
    <div className="rounded-lg bg-red-50 p-6 text-center shadow">
      <h2 className="mb-2 text-xl font-semibold text-red-700">
        Something went wrong
      </h2>

      <p className="mb-4 text-red-600">
        {message || "Unable to load products. Please try again."}
      </p>

      <button
        onClick={onRetry}
        className="rounded bg-red-600 px-5 py-2 text-white hover:bg-red-700"
      >
        Retry
      </button>
    </div>
  )
}

export default ErrorState