export async function fetchJson(path, options) {
  const response = await fetch(path, options)
  const responseBody = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw Object.assign(new Error(`Request failed: ${path}`), {
      responseBody,
      status: response.status,
    })
  }

  return responseBody
}
