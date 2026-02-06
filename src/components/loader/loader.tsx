import type { ForwardedRef } from 'react';

import { withMemoization } from 'utils';

import LoaderStyles from './loader-styles';

import type { LoaderProps } from './loader-types';

const { root, span, circular, svg } = LoaderStyles();

const radius = 10;
const placement = 12;
const fontSizeDivider = 3.2;
const circumference = 2 * Math.PI * radius;
const initialPosition = 75;
const baseProps = { cx: placement, cy: placement, r: radius };

const keyframes = `
@keyframes f5a9 {
  to {
    transform: rotate(360deg);
  }
}
@keyframes a7c1 {
  0% {
    stroke-dasharray: 0 100;
    stroke-dashoffset: 0;
  }
  47.5% {
    stroke-dasharray: 47.12 100;
    stroke-dashoffset: -15.7;
  }
  95%, to {
    stroke-dasharray: 47.12 100;
    stroke-dashoffset: -62.2;
  }
}`;

function Component(props: LoaderProps, ref: ForwardedRef<HTMLDivElement>) {
  const {
    absolute,
    blurBackdrop,
    className,
    fullSize,
    layout,
    maxValue = 100,
    size = 24,
    suffix,
    title,
    value,
    variant,
    ...restOfProps
  } = props;

  const position = (((value ?? initialPosition) * circumference) / maxValue).toFixed(2);

  const hasValue = value !== undefined;

  return (
    <div className={root({ className, absolute, layout, fullSize, blurBackdrop })} ref={ref}>
      <style scoped>{keyframes}</style>

      {hasValue ? (
        <span className={span()} style={{ fontSize: size / fontSizeDivider }}>
          {value}

          {suffix}
        </span>
      ) : undefined}

      <svg
        viewBox="0 0 24 24"
        strokeWidth="3"
        fill="none"
        role="img"
        aria-label={title}
        className={svg({ blurBackdrop })}
        style={{ width: size, height: size }}
        {...restOfProps}>
        {variant === 'circular' || hasValue ? (
          <>
            <circle {...baseProps} className={circular()} />

            <circle
              {...baseProps}
              strokeDasharray={`${position} 100`}
              strokeLinecap={hasValue ? undefined : 'round'}
              style={{
                rotate: '-90deg',
                transformOrigin: 'center',
                animation: hasValue ? undefined : 'f5a9 1.5s linear infinite',
              }}
            />
          </>
        ) : (
          <g
            strokeLinecap="round"
            style={{
              rotate: '-90deg',
              transformOrigin: 'center',
              animation: 'f5a9 1.5s linear infinite',
            }}>
            <circle
              {...baseProps}
              strokeDasharray={`${position} 100`}
              style={{ animation: 'a7c1 1.5s ease-in-out infinite' }}
            />
          </g>
        )}
      </svg>
    </div>
  );
}

const Loader = withMemoization({ Component, watchedProps: ['value'] });

export default Loader;
