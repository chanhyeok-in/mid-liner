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

                        <Nav.Link href="/" style={{color:"black"}}><p>중간지점을 어디로 잡아야하는지 고민이 된다면?</p>미드라이너</Nav.Link>
                    </Nav>

                </Container>
            </Navbar>
        </>
    )
}
export default Nav_bar;