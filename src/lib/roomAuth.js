export async function requestRoomToken(endpoint, room, { fetchImpl = fetch, timeoutMs = 60000 } = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(endpoint, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ room }),
      signal: controller.signal,
    });
    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        throw new Error("Room access was denied. Sign in again or ask the room owner for access.");
      }
      throw new Error(`The room service is unavailable (HTTP ${response.status}). Please try again shortly.`);
    }
    const data = await response.json();
    if (typeof data?.token !== "string" || !data.token) {
      throw new Error("The room service returned an invalid authorization response.");
    }
    return { token: data.token };
  } catch (error) {
    if (controller.signal.aborted) {
      throw new Error("The room service took too long to respond. Please try again.");
    }
    if (error instanceof TypeError) {
      throw new Error("Cannot reach the room service. Check your connection or contact the site administrator.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
