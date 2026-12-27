export const ErrorMessage = ({text}: {text: string}) => (
  <div role="alert" className="rounded border border-red-500 bg-red-950 text-red-300 px-3 py-2">
    {text}
  </div>
)
