/** Durée à partir de laquelle un appui est « long ». */
export const LONG_PRESS_MS = 500;

/**
 * Distingue appui court et appui long, touche par touche.
 * L'appui long part dès le seuil atteint, sans attendre le relâchement.
 */
export class PressTracker {
	private readonly timers = new Map<string, NodeJS.Timeout>();

	constructor(
		private readonly onShort: (id: string) => void,
		private readonly onLong: (id: string) => void,
		private readonly delay = LONG_PRESS_MS,
	) {}

	down(id: string): void {
		this.cancel(id);
		this.timers.set(
			id,
			setTimeout(() => {
				this.timers.delete(id);
				this.onLong(id);
			}, this.delay),
		);
	}

	up(id: string): void {
		if (!this.timers.has(id)) return; // appui long déjà traité
		this.cancel(id);
		this.onShort(id);
	}

	cancel(id: string): void {
		clearTimeout(this.timers.get(id));
		this.timers.delete(id);
	}
}
