import React, { Component, useState } from 'react';
import { Routes, Route, Link } from 'react-router-dom'

export function Homebody(props) {
    return (
        <div className='home_container'>
            <div className='intro'>
                <div className='intro2'>
                    <div className='title'>어디로 가야하오</div>
                    <p>협곡을 떠나 놀러가려는데,</p>
                    <p>어디로 가야할 지 모르겠다면?</p>
                </div>
                {/* <img src={Main} max-width="500px" /> */}

                <div className='home-btn'>
                    <Link to="/start" className='home_d2'>
                        너와 나의 중간 거리 이건 우리 중간 거리
                        <span>지금 바로 시작하기 >></span>
                    </Link>
                </div>

            </div>

        </div>
    )
}
export default Homebody;