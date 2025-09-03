import axios from 'axios';
import React, { useEffect, useState } from 'react'
import { useMap, Polyline, MapMarker } from 'react-kakao-maps-sdk';
import STA from './sta.json';
import SEOUL from './seoul.json';

export function ClickAdd({ searchPlace, lat, lng, name, addLatlng, addName, setAddLatlng, setAddName, start, midpoints, setMidpoints, subwayStations, setSubwayStations, hoveredStation, setHoveredStation, hotPlace, setHotPlace }) {
    const map = useMap();
    let [location, setLocation] = useState([]);       // 입력된 주소
    let [addLoc, setAddLoc] = useState([]);           // 추가된 주소
    let [latlng, setLatlng] = useState([]);           // 입력 좌표
    let [Name, setNameClickAdd] = useState([]);               // 입력된 출발지 이름

    useEffect(() => {
        if (lat && lng) {
            const coords = new window.kakao.maps.LatLng(lat, lng);
            map.setCenter(coords);

            let new_location = [...location];
            new_location.unshift(searchPlace); //검색한 주소를 새로운 배열에 선언
            setLocation(new_location);         // 검색 될 때 마다 값 바꿈

            let new_latlng = [...latlng];
            new_latlng.unshift([Number(lat), Number(lng)]); //검색한 주소의 좌표
            setLatlng(new_latlng);

            let new_Name = [...Name];
            new_Name.unshift([name]);
            setNameClickAdd(new_Name);

            new window.kakao.maps.Marker({
                map: map,
                position: coords
            });

            const infowindow = new window.kakao.maps.InfoWindow({
                content: `<div style="width:150px;text-align:center;padding:6px 0;">${name}</div>`,
                clickable: true
            });

            infowindow.open(map, new window.kakao.maps.Marker({ map, position: coords }));
        }

    }, [searchPlace, lat, lng, name])

    return (
        <>
            {midpoints.length > 0 && (
                <>
                    <Polyline
                        path={[
                            { lat: midpoints[0].lat, lng: midpoints[0].lng },
                            { lat: midpoints[1].lat, lng: midpoints[1].lng },
                        ]}
                        strokeWeight={5} // 선의 두께
                        strokeColor={"#FFAE00"} // 선의 색깔
                        strokeOpacity={0.7} // 선의 불투명도
                        strokeStyle={"solid"} // 선의 스타일
                    />
                    <MapMarker position={{ lat: midpoints[0].lat, lng: midpoints[0].lng }} />
                    <MapMarker position={{ lat: midpoints[1].lat, lng: midpoints[1].lng }} />
                </>
            )}
            {subwayStations.map((station, index) => (
                <MapMarker
                    key={index}
                    position={{ lat: station.y, lng: station.x }}
                    title={station.place_name}
                    onMouseOver={() => setHoveredStation(station.id)}
                    onMouseOut={() => setHoveredStation(null)}
                    onClick={() => setHoveredStation(prevId => (prevId === station.id ? null : station.id))}
                >
                    {hoveredStation === station.id && (
                        <div style={{
                            padding: "10px",
                            color: "#000",
                            textAlign: "center",
                            background: "white",
                            borderRadius: "5px",
                            border: "1px solid #ccc",
                            boxShadow: "0 2px 7px 1px rgba(0, 0, 0, 0.2)",
                            minWidth: "150px"
                        }}>
                            {station.place_name}
                            {station.pcbang && (
                                <div style={{ color: "blue", fontSize: "0.9em", marginTop: "3px" }}>
                                    <span role="img" aria-label="pc-bang">💻</span> {station.pcbang.place_name}
                                </div>
                            )}
                            {station.restaurant && (
                                <div style={{ color: "red", fontSize: "0.9em", marginTop: "3px" }}>
                                    <span role="img" aria-label="restaurant">🍽️</span> {station.restaurant.place_name}
                                </div>
                            )}
                            {station.billiards && (
                                <div style={{ color: "green", fontSize: "0.9em", marginTop: "3px" }}>
                                    <span role="img" aria-label="billiards">🎱</span> {station.billiards.place_name}
                                </div>
                            )}
                            {station.bowling && (
                                <div style={{ color: "purple", fontSize: "0.9em", marginTop: "3px" }}>
                                    <span role="img" aria-label="bowling">🎳</span> {station.bowling.place_name}
                                </div>
                            )}
                            {station.shopping && (
                                <div style={{ color: "orange", fontSize: "0.9em", marginTop: "3px" }}>
                                    <span role="img" aria-label="shopping">🛍️</span> {station.shopping.place_name}
                                </div>
                            )}
                            {station.coinKaraoke && (
                                <div style={{ color: "darkgreen", fontSize: "0.9em", marginTop: "3px" }}>
                                    <span role="img" aria-label="coin-karaoke">🎤</span> {station.coinKaraoke.place_name}
                                </div>
                            )}
                        </div>
                    )}
                </MapMarker>
            ))}
            {/* Overlay content moved to LandingPage.jsx */}

            <div className='hotPlace'>
                {hotPlace.length > 0 ? <div className='hotPlaceTitle'>hot place list</div> : null}
                {
                    hotPlace.map((a, i) => (
                        <div className='hotPlace1' key={i}>
                            <a className='hpName'>{a.name}</a>
                            <br />{a.address}
                            <br />리뷰 긍정도 : {a.keyword}%
                        </div>
                    ))
                }
            </div>
        </>
    )
}

export default ClickAdd;

// Functions moved to LandingPage.jsx
/*
function findCircleIntersection(c1, c2) {
    const dx = c2.x - c1.x;
    const dy = c2.y - c1.y;
    const d = Math.sqrt(dx * dx + dy * dy);

    if (d > c1.r + c2.r) {
        return [];
    }
    if (d < Math.abs(c1.r - c2.r)) {
        return [];
    }
    if (d === 0 && c1.r !== c2.r) {
        return [];
    }

    const a = (c1.r * c1.r - c2.r * c2.r + d * d) / (2 * d);
    const h = Math.sqrt(c1.r * c1.r - a * a);
    const p3x = c1.x + (dx * a) / d;
    const p3y = c1.y + (dy * a) / d;

    const intersection1 = {
        x: p3x + (h * dy) / d,
        y: p3y - (h * dx) / d,
    };

    const intersection2 = {
        x: p3x - (h * dy) / d,
        y: p3y + (h * dx) / d,
    };

    if (h === 0) {
        return [intersection1];
    }

    return [intersection1, intersection2];
}

function new_gtot(c_Lat, c_Lng) {     // WGS좌표계 리스트를 WTM좌표계로 변환
    let latlng = new window.kakao.maps.LatLng(c_Lat, c_Lng),
        coords = latlng.toCoords();
    return {
        x: coords.getX(),
        y: coords.getY()
    };
}

function ttog(center_x, center_y) {     // WTM좌표계인 무게중심 좌표를 WGS좌표계로 변환
    let coords = new window.kakao.maps.Coords(center_x, center_y),
        latlng = coords.toLatLng();
    return {
        lat: latlng.getLat(),
        lng: latlng.getLng()
    };
}
*/