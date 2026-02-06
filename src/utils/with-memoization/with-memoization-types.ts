import type { ForwardedRef, ForwardRefRenderFunction } from 'react';

export type WithMemoizationProps<P, R> = {
  /**
   * @description The component to memoize.
   */
  Component: ForwardRefRenderFunction<R, P>;
  /**
   * @description This function or boolean value helps to determine if the component should be re-rendered.
   * - Can be a boolean value or a function that returns a boolean value.
   * - The function has two parameters: `prevProps` and `nextProps` to handle a custom comparison.
   * - If the function returns `true` or the boolean is `true`, the component will be re-rendered.
   * - If the function returns `false` or the boolean is `false`, the component will not be re-rendered.
   * - If the function is not provided or is `undefined`, the component will be re-rendered only if the `value` prop changes.
   * @param {P} prevProps - The previous props.
   * @param {P} nextProps - The next props.
   * @default undefined
   */
  shouldReRender?: boolean | ((prevProps: P, nextProps: P) => boolean);
  /**
   * @description The props to listen to for re-rendering the component.
   * - If the array is provided, the component will be re-rendered only if the props in the array change.
   * - If the array is not provided or is `undefined`, the component will be re-rendered only if the default setted value prop changes.
   * - If the array is not provided or is `undefined` and the component not has a default setted value prop, the component will be re-rendered on any prop change.
   * - If the property shouldReRender is provided, the watchedProps will be ignored.
   */
  watchedProps?: (keyof P)[];
};

export type MemoizationProps<P, R> = P & {
  /**
   * The ref to the root element.
   */
  ref?: ForwardedRef<R>;
} & Omit<WithMemoizationProps<P, R>, 'Component'>;
