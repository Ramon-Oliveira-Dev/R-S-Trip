function parseTime(timeStr: string) {
  if (!timeStr || typeof timeStr !== 'string') return null;
  const match = timeStr.match(/(\d+)[:h](\d+)?\s*(AM|PM)?/i);
  if (!match) return null;
  let hours = parseInt(match[1], 10);
  const mins = match[2] || '00';
  const ampm = match[3] ? match[3].toUpperCase() : null;
  if (ampm === 'PM' && hours < 12) hours += 12;
  if (ampm === 'AM' && hours === 12) hours = 0;
  return `${hours.toString().padStart(2, '0')}:${mins.padStart(2, '0')}:00`;
}
console.log(parseTime("14:00"));
console.log(parseTime("09:00"));
console.log(parseTime("Morning"));
console.log(parseTime("Tarde"));
