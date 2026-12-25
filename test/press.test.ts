import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { LONG_PRESS_MS, PressTracker } from "../src/actions/press";

function setup() {
	const calls: string[] = [];
	const press = new PressTracker(
		(id) => calls.push(`court ${id}`),
		(id) => calls.push(`long ${id}`),
	);
	return { calls, press };
}

describe("appui court / appui long", () => {
	test("relâché avant le seuil : court", (t) => {
		t.mock.timers.enable({ apis: ["setTimeout"] });
		const { calls, press } = setup();
		press.down("a");
		t.mock.timers.tick(LONG_PRESS_MS - 1);
		press.up("a");
		t.mock.timers.tick(LONG_PRESS_MS);
		assert.deepEqual(calls, ["court a"]);
	});

	test("maintenu : long, sans court au relâchement", (t) => {
		t.mock.timers.enable({ apis: ["setTimeout"] });
		const { calls, press } = setup();
		press.down("a");
		t.mock.timers.tick(LONG_PRESS_MS);
		press.up("a");
		assert.deepEqual(calls, ["long a"]);
	});

	test("touche retirée pendant l'appui : rien", (t) => {
		t.mock.timers.enable({ apis: ["setTimeout"] });
		const { calls, press } = setup();
		press.down("a");
		press.cancel("a");
		t.mock.timers.tick(LONG_PRESS_MS);
		assert.deepEqual(calls, []);
	});
});
