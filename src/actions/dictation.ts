import streamDeck, {
	action,
	type KeyDownEvent,
	type KeyUpEvent,
	SingletonAction,
	type WillDisappearEvent,
} from "@elgato/streamdeck";

import { KEYS, type SendKeys, sendKeys } from "../keyboard";
import { PressTracker } from "./press";

/**
 * Action « Dictée Claude » : appui court = démarre / arrête la dictée (Ctrl+D),
 * appui long = envoie le message (Entrée). La fenêtre Claude doit être au premier plan.
 */
@action({ UUID: "com.zv-claude-streamdeck.dictation" })
export class DictationAction extends SingletonAction {
	private readonly press = new PressTracker(
		(id) => void this.run(id, KEYS.dictation),
		(id) => void this.run(id, KEYS.send),
	);

	constructor(private readonly send: SendKeys = sendKeys) {
		super();
	}

	override onKeyDown(ev: KeyDownEvent): void {
		this.press.down(ev.action.id);
	}

	override onKeyUp(ev: KeyUpEvent): void {
		this.press.up(ev.action.id);
	}

	override onWillDisappear(ev: WillDisappearEvent): void {
		this.press.cancel(ev.action.id);
	}

	private async run(id: string, keys: string): Promise<void> {
		try {
			await this.send(keys);
		} catch (err) {
			streamDeck.logger.error(`Dictée : envoi du raccourci impossible : ${(err as Error).message}`);
			for (const a of this.actions) if (a.id === id && a.isKey()) await a.showAlert();
		}
	}
}
