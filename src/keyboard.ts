import { execFile } from "node:child_process";

/** Raccourcis au format System.Windows.Forms.SendKeys. */
export const KEYS = { dictation: "^d", send: "{ENTER}" } as const;

export type SendKeys = (keys: string) => Promise<void>;

/**
 * Envoie un raccourci à la fenêtre active (Windows uniquement).
 * Le SDK Stream Deck ne sait pas simuler le clavier : on passe par PowerShell, fenêtre masquée.
 */
export const sendKeys: SendKeys = (keys) =>
	new Promise((resolve, reject) => {
		const script = `Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('${keys}')`;
		execFile(
			"powershell.exe",
			["-NoProfile", "-NonInteractive", "-Command", script],
			{ windowsHide: true, timeout: 5000 },
			(err) => (err ? reject(err) : resolve()),
		);
	});
