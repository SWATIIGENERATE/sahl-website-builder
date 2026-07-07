import React from 'react';
import { Breadcrumb } from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom';

interface Crumb {
  label: string;
  path: string;
}

interface BreadcrumbSystemProps {
  items?: Crumb[];
}

export const BreadcrumbSystem = ({ items = [] }: BreadcrumbSystemProps) => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter(x => x);

  // If explicit items provided, use them, otherwise auto-generate from URL
  const crumbs = items.length > 0 ? items : pathnames.map((value, index) => {
    const to = `/${pathnames.slice(0, index + 1).join('/')}`;
    return { label: value.charAt(0).toUpperCase() + value.slice(1), path: to };
  });

  return (
    <Breadcrumb className="mt-3">
      <Breadcrumb.Item linkAs={Link} linkProps={{ to: '/' }}>Home</Breadcrumb.Item>
      {crumbs.map((crumb, index) => {
        const isLast = index === crumbs.length - 1;
        return isLast ? (
          <Breadcrumb.Item active key={crumb.path}>{crumb.label}</Breadcrumb.Item>
        ) : (
          <Breadcrumb.Item linkAs={Link} linkProps={{ to: crumb.path }} key={crumb.path}>
            {crumb.label}
          </Breadcrumb.Item>
        );
      })}
    </Breadcrumb>
  );
};
