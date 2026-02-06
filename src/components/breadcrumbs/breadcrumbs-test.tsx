import { screen } from '@testing-library/react';

import { renderWithRouter } from '../../tests/utils';

import Breadcrumbs from './breadcrumbs';

describe('Breadcrumbs Component', () => {
  it('renders breadcrumbs correctly for root path', () => {
    renderWithRouter(<Breadcrumbs />, { route: '/' });

    expect(screen.getByText('Home')).toBeInTheDocument();
  });

  it('renders breadcrumbs for nested paths', () => {
    renderWithRouter(<Breadcrumbs />, { route: '/products/electronics' });

    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Products')).toBeInTheDocument();
    expect(screen.getByText('Electronics')).toBeInTheDocument();
  });

  it('does not render "home" if the path includes "home"', () => {
    renderWithRouter(<Breadcrumbs />, { route: '/home/products' });

    expect(screen.queryByText('home')).not.toBeInTheDocument();

    expect(screen.getByText('Products')).toBeInTheDocument();
  });

  it('uses custom labels from customPaths', () => {
    const customPaths = {
      '/products': 'products',
      '/products/electronics': 'electronics',
    };

    renderWithRouter(<Breadcrumbs customPaths={customPaths} />, {
      route: '/products/electronics',
    });

    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('products')).toBeInTheDocument();
    expect(screen.getByText('electronics')).toBeInTheDocument();
  });

  it('renders separators between breadcrumbs', () => {
    renderWithRouter(<Breadcrumbs />, { route: '/products/electronics' });

    const separators = screen.getAllByText('>', { selector: 'span' });

    expect(separators).toHaveLength(2); // "Home > products > electronics"

    for (const separator of separators) {
      expect(separator).toHaveTextContent('>');
    }
  });

  it('does not render links for the last breadcrumb', () => {
    renderWithRouter(<Breadcrumbs />, { route: '/products/electronics' });

    const lastBreadcrumb = screen.getByText('Electronics');

    expect(lastBreadcrumb.tagName).toBe('LI');
  });
});
