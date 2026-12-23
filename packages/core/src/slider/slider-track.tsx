import { callHandler } from "@kobalte/utils";
import type { JSX, ValidComponent } from "@solidjs/web";
import { createSignal, omit, onCleanup, untrack } from "solid-js";

import { useFormControlContext } from "../form-control/index.ts";
import {
	type ElementOf,
	Polymorphic,
	type PolymorphicProps,
} from "../polymorphic/index.tsx";
import { type SliderDataSet, useSliderContext } from "./slider-context.tsx";
import { getClosestValueIndex, linearScale } from "./utils.ts";

export interface SliderTrackOptions {}

export interface SliderTrackCommonProps<T extends HTMLElement = HTMLElement> {
	onPointerDown: JSX.EventHandlerUnion<T, PointerEvent>;
	onPointerMove: JSX.EventHandlerUnion<T, PointerEvent>;
	onPointerUp: JSX.EventHandlerUnion<T, PointerEvent>;
	onLostPointerCapture: JSX.EventHandlerUnion<T, PointerEvent>;
}

export interface SliderTrackRenderProps
	extends SliderTrackCommonProps,
		SliderDataSet {}

export type SliderTrackProps<
	T extends ValidComponent | HTMLElement = HTMLElement,
> = SliderTrackOptions & Partial<SliderTrackCommonProps<ElementOf<T>>>;

/**
 * The component that visually represents the slider track.
 * Act as a container for `Slider.Fill`.
 */
export function SliderTrack<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, SliderTrackProps<T>>,
) {
	const context = useSliderContext();
	const formControlContext = useFormControlContext();

	const others = omit(
		props as SliderTrackProps,
		"onPointerDown",
		"onPointerMove",
		"onPointerUp",
		"onLostPointerCapture",
	);

	const [sRect, setRect] = createSignal<DOMRect>();

	function getValueFromPointer(pointerPosition: number) {
		const rect = sRect() || context.trackRef()!.getBoundingClientRect();

		const input: [number, number] = [
			0,
			context.state.orientation() === "vertical" ? rect.height : rect.width,
		];

		let output: [number, number] = context.isSlidingFromLeft()
			? [context.minValue()!, context.maxValue()!]
			: [context.maxValue!(), context.minValue()!];

		if (context.state.orientation() === "vertical") {
			output = context.isSlidingFromBottom()
				? [context.maxValue!(), context.minValue()!]
				: [context.minValue()!, context.maxValue()!];
		}

		const value = linearScale(input, output);

		setRect(rect);

		return value(
			pointerPosition -
				(context.state.orientation() === "vertical" ? rect.top : rect.left),
		);
	}

	// The last position of each pointer that was pressed on the track.
	const startPositions = new Map<number, number>();

	const endSlide = (pointerId: number) => {
		if (!startPositions.delete(pointerId)) return;

		setRect(undefined);
		context.onSlideEnd?.(pointerId);
	};

	// A removed element doesn't receive the end of its drag.
	onCleanup(() => {
		context.cancelSlides((_, pointerId) => startPositions.has(pointerId));
	});

	const onPointerDown: JSX.EventHandlerUnion<HTMLElement, PointerEvent> = (
		e,
	) => {
		callHandler(
			e,
			props.onPointerDown as
				| JSX.EventHandlerUnion<HTMLElement, PointerEvent>
				| undefined,
		);

		if (formControlContext.isReadOnly()) return;

		const target = e.target as HTMLElement;
		target.setPointerCapture(e.pointerId);

		e.preventDefault();
		const value = getValueFromPointer(
			context.state.orientation() === "horizontal" ? e.clientX : e.clientY,
		);
		startPositions.set(
			e.pointerId,
			context.state.orientation() === "horizontal" ? e.clientX : e.clientY,
		);
		const index = getClosestValueIndex(context.state.values(), value);
		context.onSlideStart?.(index, value, e.pointerId);
	};

	const onPointerMove: JSX.EventHandlerUnion<HTMLElement, PointerEvent> = (
		e,
	) => {
		callHandler(
			e,
			props.onPointerMove as
				| JSX.EventHandlerUnion<HTMLElement, PointerEvent>
				| undefined,
		);

		const target = e.target as HTMLElement;

		const startPosition = startPositions.get(e.pointerId);

		if (startPosition !== undefined && target.hasPointerCapture(e.pointerId)) {
			context.onSlideMove?.(
				{
					deltaX: e.clientX - startPosition,
					deltaY: e.clientY - startPosition,
				},
				e.pointerId,
			);
			startPositions.set(
				e.pointerId,
				context.state.orientation() === "horizontal" ? e.clientX : e.clientY,
			);
		}
	};

	const onPointerUp: JSX.EventHandlerUnion<HTMLElement, PointerEvent> = (e) => {
		callHandler(
			e,
			props.onPointerUp as
				| JSX.EventHandlerUnion<HTMLElement, PointerEvent>
				| undefined,
		);

		const target = e.target as HTMLElement;

		if (target.hasPointerCapture(e.pointerId)) {
			target.releasePointerCapture(e.pointerId);
			endSlide(e.pointerId);
		}
	};

	// Every drag ends by losing the pointer capture, but not always with a
	// `pointerup`, for example when a scroll cancels the pointer.
	const onLostPointerCapture: JSX.EventHandlerUnion<
		HTMLElement,
		PointerEvent
	> = (e) => {
		callHandler(
			e,
			props.onLostPointerCapture as
				| JSX.EventHandlerUnion<HTMLElement, PointerEvent>
				| undefined,
		);

		endSlide(e.pointerId);
	};

	return (
		<Polymorphic<SliderTrackRenderProps>
			as="div"
			ref={[context.registerTrack, untrack(() => props.ref)]}
			onPointerDown={onPointerDown}
			onPointerMove={onPointerMove}
			onPointerUp={onPointerUp}
			onLostPointerCapture={onLostPointerCapture}
			{...context.dataset()}
			{...others}
		/>
	);
}
