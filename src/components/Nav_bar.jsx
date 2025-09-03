import React, { Component, useState } from 'react';
import Img from '../images/mid-liner-logo.png';

import { Navbar, Container, Nav } from 'react-bootstrap';

export function Nav_bar(props) {
    return (
        <>
            <Navbar bg="#392AE0" variant="dark"> {/* Changed background and variant */}
                <Container>
                    <Navbar.Brand href="/"><img src={Img} width="30px" /></Navbar.Brand>
                    <Nav className="me-auto">
                        <Nav.Link href="/">Home</Nav.Link>
                    </Nav>

                </Container>
            </Navbar>
        </>
    )
}
export default Nav_bar;