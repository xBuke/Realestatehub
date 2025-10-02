export default function Roadmap() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Roadmap</h1>
        <p className="mt-1 text-sm text-gray-500">
          Track upcoming features and development progress
        </p>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 text-gray-400">
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
            </div>
            <h3 className="mt-2 text-sm font-medium text-gray-900">Roadmap coming soon</h3>
            <p className="mt-1 text-sm text-gray-500">
              Development roadmap and feature timeline will be displayed here.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
