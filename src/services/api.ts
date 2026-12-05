/** Same-origin API client for Netlify Functions. */
export async function postFunction<TResponse>(
  functionName: string,
  body: unknown,
): Promise<TResponse> {
  const response = await fetch(`/api/${functionName}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    throw new Error('The request could not be completed. Please try again.')
  }

  return (await response.json()) as TResponse
}
