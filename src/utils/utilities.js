export function timeAgo(dateString) {
  if (!dateString) return "some time ago";
  const diff = Date.now() - new Date(dateString).getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return `${seconds}s ago`;
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;

  return new Date(dateString).toLocaleDateString();
}


export async function getAddressFromCoords(lat, lng) {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`
    );

    if (!response.ok) throw new Error("Failed to fetch address");
    const data = await response.json();

    // If display_name is available, return it directly
    if (data?.display_name) {
      // Return a cleaner trimmed version
      return data.display_name.replace(/,\s*$/, "").trim();
    }

    // Fallback using components if available
    if (data?.address) {
      const {
        house_number,
        road,
        neighbourhood,
        suburb,
        city,
        town,
        village,
        state,
        country,
      } = data.address;

      const parts = [
        house_number && road ? `${house_number} ${road}` : road,
        neighbourhood || suburb,
        city || town || village,
        state,
        country,
      ].filter(Boolean);

      if (parts.length > 0) return parts.join(", ");
    }

    return "Unknown location";
  } catch (err) {
    console.error("Error fetching address:", err);
    return "Unknown location";
  }
}