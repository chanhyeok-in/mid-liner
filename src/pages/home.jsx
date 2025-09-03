import React, { Component, useState } from 'react';
import { Nav_bar } from '../components/Nav_bar';
import Homebody from "../components/homebody";
import ad1 from '../images/ad-mextlx.png';
import ad2 from '../images/ad-mextlx2.png';
import { Routes, Route, Link } from 'react-router-dom'
import Login from './login';

export function Home(props) {
    const adLink = "https://app.metalx.com/dex?referrer=inch12";
    return(
        <div>
            <Nav_bar></Nav_bar>

            <Homebody></Homebody>
            <div style={{display:"flex"}}>

                <a href={adLink} target="_blank" rel="noopener noreferrer" style={{width:'50%'}}>
                    <img src={ad1} alt="Advertisement" style={{ width: '100%', display: 'block' }} />
                </a>
                <a href={adLink} target="_blank" rel="noopener noreferrer" style={{width:'50%'}}>
                    <img src={ad2} alt="Advertisement" style={{ width: '100%', display: 'block' }} />
                </a>
            </div>
        </div>)
}
export default Home;