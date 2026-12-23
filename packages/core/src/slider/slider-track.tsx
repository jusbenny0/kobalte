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

	let startPosition = 0;
	// The active drag. A second pointer takes it over, the first one is then
	// ignored even though it still holds its own pointer capture.
	let slide: { pointerId: number; index: number } | undefined;

	const endSlide = (pointerId: number) => {
		if (slide?.pointerId !== pointerId) return;

		const { index } = slide;
		slide = undefined;
		setRect(undefined);
		context.onSlideEnd?.(index);
	};

	// A removed element doesn't receive the end of its drag.
	onCleanup(() => {
		if (slide) context.state.cancelThumbDragging(slide.index);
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
		if (slide) endSlide(slide.pointerId);
		target.setPointerCapture(e.pointerId);

		e.preventDefault();
		const value = getValueFromPointer(
			context.state.orientation() === "horizontal" ? e.clientX : e.clientY,
		);
		startPosition =
			context.state.orientation() === "horizontal" ? e.clientX : e.clientY;
		const index = getClosestValueIndex(context.state.values(), value);
		slide = { pointerId: e.pointerId, index };
		context.onSlideStart?.(index, value);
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

		if (
			slide?.pointerId === e.pointerId &&
			target.hasPointerCapture(e.pointerId)
		) {
			context.onSlideMove?.(
				{
					deltaX: e.clientX - startPosition,
					deltaY: e.clientY - startPosition,
				},
				slide.index,
			);
			startPosition =
				context.state.orientation() === "horizontal" ? e.clientX : e.clientY;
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

	// Every drag ends by losing the pointer capture, but only some of them with a
	// `pointerup`: a scroll cancels the pointer, and Chromium's context menu just
	// releases the capture.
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
