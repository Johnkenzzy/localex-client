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
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
    );
    const data = await response.json();

    if (!data?.address) return "Unknown location";

    const { city, town, village, state, country } = data.address;

    // Prefer smaller locality over larger regions
    const locality = city || town || village || state;
    if (locality && country) return `${locality}, ${country}`;
    if (locality) return locality;
    if (country) return country;

    return data.display_name.split(",").slice(0, 2).join(", ");
  } catch {
    return "Unknown location";
  }
}