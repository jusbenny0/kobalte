import { installPointerEvent } from "@kobalte/tests";
import { fireEvent, render } from "@solidjs/testing-library";
import type { ComponentProps } from "@solidjs/web";
import { flush } from "solid-js";
import { vi } from "vitest";

import * as Drawer from ".";

let originalResizeObserverDescriptor: PropertyDescriptor | undefined;

beforeAll(() => {
	originalResizeObserverDescriptor = Object.getOwnPropertyDescriptor(
		globalThis,
		"ResizeObserver",
	);
	Object.defineProperty(globalThis, "ResizeObserver", {
		configurable: true,
		enumerable: true,
		writable: true,
		value: class ResizeObserver {
			observe() {}
			unobserve() {}
			disconnect() {}
		},
	});
});

afterAll(() => {
	if (originalResizeObserverDescriptor) {
		Object.defineProperty(
			globalThis,
			"ResizeObserver",
			originalResizeObserverDescriptor,
		);
	} else {
		Reflect.deleteProperty(globalThis, "ResizeObserver");
	}
});

const DrawerExample = (props: ComponentProps<typeof Drawer.Root>) => (
	<Drawer.Root {...props}>
		<Drawer.Trigger data-testid="trigger">Open</Drawer.Trigger>
		<Drawer.Content data-testid="content">
			<Drawer.Title>Drawer</Drawer.Title>
			<Drawer.CloseButton data-testid="close">Close</Drawer.CloseButton>
		</Drawer.Content>
	</Drawer.Root>
);

describe("Drawer", () => {
	installPointerEvent();

	it("does not log STRICT_READ_UNTRACKED for function-spread props", () => {
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

		try {
			const extra = () => ({ "data-extra": "" });

			const { baseElement: container } = render(() => (
				<Drawer.Root defaultOpen {...extra}>
					<Drawer.Trigger {...extra}>trigger</Drawer.Trigger>
					<Drawer.Portal {...extra}>
						<Drawer.Overlay {...extra} />
						<Drawer.Content {...extra}>
							<Drawer.Title {...extra}>title</Drawer.Title>
							<Drawer.Description {...extra}>description</Drawer.Description>
							<Drawer.CloseButton {...extra}>close</Drawer.CloseButton>
						</Drawer.Content>
					</Drawer.Portal>
				</Drawer.Root>
			));

			flush();

			expect(container.querySelectorAll("[data-extra]")).toHaveLength(6);

			const strict = warn.mock.calls
				.map((c) => c.join(" "))
				.filter((m) => m.includes("STRICT_READ_UNTRACKED"));

			expect(strict).toEqual([]);
		} finally {
			warn.mockRestore();
		}
	});

	it("does not render content when closed", () => {
		const { queryByTestId } = render(() => <DrawerExample />);
		expect(queryByTestId("content")).toBeNull();
	});

	it("renders content when open", () => {
		const { getByTestId } = render(() => <DrawerExample open />);
		expect(getByTestId("content")).toBeInTheDocument();
	});

	it("opens when trigger is clicked", async () => {
		const { getByTestId, queryByTestId } = render(() => <DrawerExample />);
		expect(queryByTestId("content")).toBeNull();

		fireEvent.click(getByTestId("trigger"));
		await Promise.resolve();

		expect(getByTestId("content")).toBeInTheDocument();
	});

	it("fires onOpenChange(true) when trigger opens the drawer", async () => {
		const onOpenChange = vi.fn();
		const { getByTestId } = render(() => (
			<DrawerExample onOpenChange={onOpenChange} />
		));

		fireEvent.click(getByTestId("trigger"));
		await Promise.resolve();

		expect(onOpenChange).toHaveBeenCalledWith(true);
	});

	it("fires onOpenChange(false) when close button is clicked", async () => {
		const onOpenChange = vi.fn();
		const { getByTestId } = render(() => (
			<DrawerExample defaultOpen onOpenChange={onOpenChange} />
		));

		fireEvent.click(getByTestId("close"));
		await Promise.resolve();

		expect(onOpenChange).toHaveBeenCalledWith(false);
	});

	it("fires onOpenChange(false) when Escape is pressed", async () => {
		const onOpenChange = vi.fn();
		const { getByTestId } = render(() => (
			<DrawerExample defaultOpen onOpenChange={onOpenChange} />
		));

		fireEvent.keyDown(getByTestId("content"), { key: "Escape" });
		await Promise.resolve();

		expect(onOpenChange).toHaveBeenCalledWith(false);
	});

	it.each([
		{ side: "top", dir: "ltr", edge: 200, oppositeEdge: 0 },
		{ side: "bottom", dir: "ltr", edge: 0, oppositeEdge: 200 },
		{ side: "left", dir: "ltr", edge: 200, oppositeEdge: 0 },
		{ side: "right", dir: "ltr", edge: 0, oppositeEdge: 200 },
		{ side: "left", dir: "rtl", edge: 0, oppositeEdge: -200 },
		{ side: "right", dir: "rtl", edge: -200, oppositeEdge: 0 },
		{
			side: "bottom",
			dir: "ltr",
			flexDirection: "column-reverse",
			edge: -200,
			oppositeEdge: 0,
		},
		{
			side: "right",
			dir: "rtl",
			flexDirection: "row-reverse",
			edge: 0,
			oppositeEdge: 200,
		},
	] as const)(
		"only drags the $side drawer at scroll offset $edge in $dir",
		({ side, dir, edge, oppositeEdge, ...rest }) => {
			const scrollerStyle = {
				overflow: "auto",
				direction: dir,
				...("flexDirection" in rest && {
					display: "flex",
					"flex-direction": rest.flexDirection,
				}),
			} as const;
			const horizontal = side === "left" || side === "right";
			const delta = side === "left" || side === "top" ? -20 : 20;
			const offset = horizontal ? "scrollLeft" : "scrollTop";
			const { getByTestId } = render(() => (
				<Drawer.Root open side={side}>
					<Drawer.Content data-testid="content">
						<Drawer.Title>Drawer</Drawer.Title>
						<div data-testid="outer" style={scrollerStyle}>
							<div data-testid="inner" style={scrollerStyle}>
								<span data-testid="target">Scrollable content</span>
							</div>
						</div>
					</Drawer.Content>
				</Drawer.Root>
			));
			flush();

			const content = getByTestId("content");
			const outer = getByTestId("outer");
			const inner = getByTestId("inner");
			const target = getByTestId("target");
			for (const scroller of [outer, inner]) {
				Object.defineProperties(scroller, {
					[horizontal ? "scrollWidth" : "scrollHeight"]: { value: 300 },
					[horizontal ? "clientWidth" : "clientHeight"]: { value: 100 },
				});
			}

			const drag = (innerOffset: number, outerOffset: number) => {
				inner[offset] = innerOffset;
				outer[offset] = outerOffset;
				fireEvent.pointerDown(target, {
					button: 0,
					pointerType: "mouse",
					clientX: 100,
					clientY: 100,
				});
				fireEvent.pointerMove(target, {
					pointerType: "mouse",
					clientX: horizontal ? 100 + delta : 100,
					clientY: horizontal ? 100 : 100 + delta,
				});
				flush();
				const dragging = content.style.transitionDuration === "0ms";
				fireEvent.pointerUp(target, { pointerType: "mouse" });
				flush();
				return dragging;
			};

			expect(drag(oppositeEdge, edge)).toBe(false);
			expect(drag(edge, oppositeEdge)).toBe(false);
			expect(drag(edge, edge)).toBe(true);
		},
	);

	describe("dismissing after being opened with the trigger", () => {
		const openWithTrigger = async (onOpenChange: (open: boolean) => void) => {
			const result = render(() => (
				<Drawer.Root onOpenChange={onOpenChange}>
					<Drawer.Trigger data-testid="trigger">Open</Drawer.Trigger>
					<Drawer.Portal>
						<Drawer.Overlay />
						<Drawer.Content data-testid="content">
							<Drawer.Title>Drawer</Drawer.Title>
						</Drawer.Content>
					</Drawer.Portal>
				</Drawer.Root>
			));

			const trigger = result.getByTestId("trigger");
			fireEvent.pointerDown(trigger, { pointerType: "mouse", button: 0 });
			fireEvent.pointerUp(trigger, { pointerType: "mouse", button: 0 });
			fireEvent.click(trigger);
			await new Promise((resolve) => setTimeout(resolve, 100));
			flush();

			return result;
		};

		// The layer must register even though the content mounts after the root
		// (the drawer opens through a state machine), otherwise it ignores dismissal.
		it("closes on Escape", async () => {
			const onOpenChange = vi.fn();
			const { getByTestId } = await openWithTrigger(onOpenChange);
			expect(onOpenChange).toHaveBeenLastCalledWith(true);

			fireEvent.keyDown(getByTestId("trigger"), { key: "Escape" });
			await Promise.resolve();

			expect(onOpenChange).toHaveBeenLastCalledWith(false);
		});

		it("closes on a pointer press outside", async () => {
			const onOpenChange = vi.fn();
			await openWithTrigger(onOpenChange);
			expect(onOpenChange).toHaveBeenLastCalledWith(true);

			fireEvent.pointerDown(document.body, { pointerType: "mouse", button: 0 });
			fireEvent.pointerUp(document.body, { pointerType: "mouse", button: 0 });
			fireEvent.click(document.body);
			await Promise.resolve();

			expect(onOpenChange).toHaveBeenLastCalledWith(false);
		});
	});

	it("content has role='dialog'", () => {
		const { getByRole } = render(() => <DrawerExample open />);
		expect(getByRole("dialog")).toBeInTheDocument();
	});

	it("content is labelled by its title", () => {
		const { getByRole, getByText } = render(() => <DrawerExample open />);
		const dialog = getByRole("dialog");
		const title = getByText("Drawer");
		expect(dialog).toHaveAttribute("aria-labelledby", title.id);
	});

	it("trigger has aria-expanded=false when closed", () => {
		const { getByTestId } = render(() => <DrawerExample />);
		expect(getByTestId("trigger")).toHaveAttribute("aria-expanded", "false");
	});

	it("trigger has aria-expanded=true when open", async () => {
		const { getByTestId } = render(() => <DrawerExample />);
		fireEvent.click(getByTestId("trigger"));
		await Promise.resolve();
		expect(getByTestId("trigger")).toHaveAttribute("aria-expanded", "true");
	});

	it("keeps touch drags active across pointercancel until touchend and cleans up listeners", () => {
		const addSpy = vi.spyOn(document, "addEventListener");
		const removeSpy = vi.spyOn(document, "removeEventListener");
		try {
			const { getByTestId } = render(() => (
				<DrawerExample open side="bottom" />
			));
			flush();

			const content = getByTestId("content");
			addSpy.mockClear();
			removeSpy.mockClear();

			// Pointerdown attaches drag listeners lazily.
			fireEvent.pointerDown(content, {
				button: 0,
				clientX: 100,
				clientY: 100,
				pointerType: "touch",
			});
			const touchMoveAdds = addSpy.mock.calls.filter(
				([type]) => type === "touchmove",
			);
			expect(touchMoveAdds).toHaveLength(1);
			const touchMoveListener = touchMoveAdds[0]![1];
			fireEvent.touchStart(content, {
				touches: [{ clientX: 100, clientY: 100 }],
			});
			fireEvent.touchMove(content, {
				touches: [{ clientX: 100, clientY: 140 }],
			});
			flush();

			expect(content.style.transitionDuration).toBe("0ms");

			// Browser panning fires pointercancel for touch; drag must remain active.
			fireEvent(
				content,
				new PointerEvent("pointercancel", {
					bubbles: true,
					pointerType: "touch",
				}),
			);
			flush();
			expect(content.style.transitionDuration).toBe("0ms");
			expect(
				removeSpy.mock.calls.filter(
					([type, listener]) =>
						type === "touchmove" && listener === touchMoveListener,
				),
			).toHaveLength(0);

			fireEvent.touchMove(content, {
				touches: [{ clientX: 100, clientY: 180 }],
			});
			flush();
			expect(content.style.transitionDuration).toBe("0ms");

			// Ending touch finishes the drag and removes listeners. Other code (e.g.
			// createPreventScroll when the drawer closes) may also remove its own
			// touchmove listener, so match the drawer's handler specifically.
			fireEvent.touchEnd(content, { touches: [] });
			flush();
			expect(content.style.transitionDuration).toBe("");
			expect(
				removeSpy.mock.calls.filter(
					([type, listener]) =>
						type === "touchmove" && listener === touchMoveListener,
				),
			).toHaveLength(1);
		} finally {
			addSpy.mockRestore();
			removeSpy.mockRestore();
		}
	});
});
