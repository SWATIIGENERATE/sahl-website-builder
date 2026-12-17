import React, { ReactNode } from 'react';
import { Navbar, Container, Nav } from 'react-bootstrap';

interface HeaderLayoutProps {
  brand?: ReactNode;
  navigation?: ReactNode;
  actions?: ReactNode;
}

export const HeaderLayout = ({ brand, navigation, actions }: HeaderLayoutProps) => {
  return (
    <Navbar bg="light" expand="lg" className="border-bottom sticky-top">
      <Container fluid>
        <Navbar.Brand href="#">{brand || 'Platform'}</Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            {navigation}
          </Nav>
          <Nav>
            {actions}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};
