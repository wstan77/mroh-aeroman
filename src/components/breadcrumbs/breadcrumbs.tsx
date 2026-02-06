import { Link, useLocation } from 'react-router-dom';

import styles from './breadcrumbs-styles';

import type { BreadcrumbsProps, Path } from './breadcrumbs-types';

const DEFAULT_CUSTOM_PATHS: Path = {};
const HOME = 'Home';

const Breadcrumbs: React.FC<BreadcrumbsProps> = ({
  customPaths = DEFAULT_CUSTOM_PATHS,
  ignoreLastSegment = false,
  manualPaths,
  defaultFormmat,
}) => {
  const location = useLocation();
  const { breadcrumbItem, breadcrumbSpace, container, navbar } = styles({});

  if (manualPaths) {
    return (
      <nav aria-label="breadcrumbs" className={navbar()}>
        <ol className={container()}>
          {manualPaths.map((pathObj, index) => {
            const [path, label] = Object.entries(pathObj)[0];
            const isLast = index === manualPaths.length - 1;

            return (
              <li key={path} className={breadcrumbItem({ isLast, defaultFormmat })}>
                {!isLast ? <Link to={path}>{label}</Link> : label}

                {!isLast && <span className={breadcrumbSpace()}>{'>'}</span>}
              </li>
            );
          })}
        </ol>
      </nav>
    );
  }

  const pathSegments = location.pathname.split('/').filter((segment) => segment && segment.toLowerCase() !== HOME);
  const displaySegments = ignoreLastSegment ? pathSegments.slice(0, -1) : pathSegments;

  const formatFallbackLabel = (segment: string) =>
    segment
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');

  const mergeCustomPaths = (segments: string[], customPaths: Path) => {
    const customSegments = Object.keys(customPaths).map((path) => path.replace(/^\//, '').split('/'));

    for (const customSegment of customSegments) {
      if (!segments.includes(customSegment[0])) {
        segments.push(customSegment[0]);
      }
    }

    return segments;
  };

  const adjustedSegments = mergeCustomPaths(displaySegments, customPaths);

  const generateBreadcrumbs = () => {
    const paths = ['/', ...adjustedSegments.map((_, i) => `/${adjustedSegments.slice(0, i + 1).join('/')}`)];

    return paths.map((path, index) => {
      const isLast = index === paths.length - 1;
      const segment = index === 0 ? HOME : adjustedSegments[index - 1];
      const label = customPaths[path] || formatFallbackLabel(segment);

      return (
        <li key={path} className={breadcrumbItem({ isLast, defaultFormmat })}>
          {!isLast ? <Link to={path}>{label}</Link> : label}

          {!isLast && <span className={breadcrumbSpace()}>{'>'}</span>}
        </li>
      );
    });
  };

  return (
    <nav aria-label="breadcrumbs" className={navbar()}>
      <ol className={container()}>{generateBreadcrumbs()}</ol>
    </nav>
  );
};

export default Breadcrumbs;
