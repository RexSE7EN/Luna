/** Redacts a percentage of a string by masking its center with asterisks. */
export function redactString(value: string, percentage: number = 60): string {
	const characters = Array.from(value);
	if (characters.length === 0) return value;
  if (percentage <= 0) return value;
  if (percentage >= 100) return "[REDACTED]";

	const amount = Number.isFinite(percentage)
		? Math.ceil(characters.length * Math.min(100, Math.max(0, percentage)) / 100)
		: 0;
	const start = Math.floor((characters.length - amount) / 2);

	for (let index = start; index < start + amount; index += 1) {
		characters[index] = '*';
	}

	return characters.join('');
}
