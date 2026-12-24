import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
try {
	for (const version of ["base", "fixed"]) {
		const page = await browser.newPage();
		await page.goto(pathToFileURL(resolve(process.env.RUNNER_TEMP, version, "index.html")).href);
		const middle = page.getByRole("menuitem", { name: "Middle", exact: true });
		assert(await middle.isDisabled());
		for (const [start, key, destination] of [
			["First", "ArrowRight", "Last"],
			["Last", "ArrowLeft", "First"],
		]) {
			await page.getByRole("menuitem", { name: start, exact: true }).click();
			await page.getByRole("menuitem", { name: `${start} item` }).waitFor();
			await page.keyboard.press(key);
			const opened = version === "base" ? "Middle" : destination;
			await page.getByRole("menuitem", { name: `${opened} item` }).waitFor();
			assert.equal(await middle.getAttribute("aria-expanded"), String(version === "base"));
			console.log(`${version}: ${start} + ${key} -> ${opened}`);
			await page.reload();
		}
		await page.close();
	}
} finally {
	await browser.close();
}
