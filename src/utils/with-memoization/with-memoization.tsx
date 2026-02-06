import { forwardRef, memo } from 'react';
import type { JSX } from 'react';

import { isEqual } from '../is-equal';
import { omit } from '../omit';

import type { MemoizationProps, WithMemoizationProps } from './with-memoization-types';

/**
 * Higher-order component that adds memoization to a functional component.
 *
 * @template P - The type of the component's props.
 * @template R - The type of the component's ref.
 * @param {WithMemoizationProps<P, R>} props - The props object containing the component and memoization options.
 * @param props.Component - The component to memoize.
 * @param props.shouldReRender - This function or boolean value helps to determine if the component should be re-rendered.
 * @param props.watchedProps - The props to listen to for re-rendering the component.
 */
function withMemoization<P, R>(props: WithMemoizationProps<P, R>) {
  return memo(
    forwardRef<R, MemoizationProps<P, R>>((args, ref) => {
      return props?.Component(omit(args, ['shouldReRender', 'watchedProps']) as P, ref);
    }),
    (prevProps, nextProps) => {
      const prev = prevProps as MemoizationProps<P, R>;
      const next = nextProps as MemoizationProps<P, R>;

      const shouldReRender = next?.shouldReRender || props?.shouldReRender;
      const watchedProps = next?.watchedProps || props?.watchedProps;

      if (typeof shouldReRender === 'function') {
        return !shouldReRender(prev, next);
      }

      if (shouldReRender === undefined) {
        return Array.isArray(watchedProps) && watchedProps.length > 0
          ? !watchedProps.some((prop) => !isEqual(prev?.[prop], next?.[prop]))
          : true;
      }

      return !shouldReRender;
    },
  ) as (props: MemoizationProps<P, R>) => JSX.Element;
}

export default withMemoization;
