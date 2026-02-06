import { Link as ReactRouterLink, useNavigate } from 'react-router-dom';

import LinkStyles from './link-styles';

import type { LinkProps } from './link-types';

function Link(props: LinkProps) {
  const { children, className, size, variant, loading, startAdornment, endAdornment, onClick, to, ...restOfProps } = props;

  const navigate = useNavigate();

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);

    if (event.defaultPrevented) {
      return;
    }

    event.preventDefault();
    navigate(to as string);
  };

  return (
    <ReactRouterLink
      {...restOfProps}
      to={to}
      className={LinkStyles({ loading, size, variant, className })}
      onClick={handleClick}>
      {startAdornment}

      {children}

      {endAdornment}
    </ReactRouterLink>
  );
}

export default Link;
