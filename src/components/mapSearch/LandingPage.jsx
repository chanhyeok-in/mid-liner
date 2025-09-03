import React, { useState, useEffect } from 'react'
import { Map, MapMarker, useKakaoLoader, useMap } from 'react-kakao-maps-sdk'
import ClickAdd from './ClickAdd';

const SearchResult = ({ places, onPlaceSelect }) => {
  return (
    <ul id="placesList">
      {places.map((place, i) => (
        <li key={i} className="item" onClick={() => onPlaceSelect(place)}>
          <span className={`markerbg marker_${i + 1}`}></span>
          <div className="info">
            <h5>{place.place_name}</h5>
            <span>{place.address_name}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}

const ConfirmationDialog = ({ position, onConfirm, onCancel }) => {
  const map = useMap();
  const [address, setAddress] = useState('');

  useEffect(() => {
    if (window.kakao && window.kakao.maps && window.kakao.maps.services) {
      const geocoder = new window.kakao.maps.services.Geocoder();
      geocoder.coord2Address(position.lng, position.lat, (result, status) => {
        if (status === window.kakao.maps.services.Status.OK) {
          setAddress(result[0].address.address_name);
        }
      });
    }
  }, [position]);

  return (
    <div style={{
      position: 'absolute',
      background: 'white',
      padding: '10px',
      borderRadius: '5px',
      zIndex: 2, // Above map and menu_wrap2
      top: '50%', // Center vertically on screen
      left: '50%', // Center horizontally on screen
      transform: 'translate(-50%, -50%)', // Adjust for dialog's own size to truly center
      border: '1px solid #ccc',
      boxShadow: '2px 2px 5px rgba(0,0,0,0.2)'
    }}>
      <p>{address || `위도: ${position.lat.toFixed(4)}, 경도: ${position.lng.toFixed(4)}`}</p>
      <p>이 지점을 추가하시겠습니까?</p>
      <button onClick={onConfirm}>O</button>
      <button onClick={onCancel}>X</button>
    </div>
  );
};

export function LandingPage() {
  const [inputText, setInputText] = useState('')
  const [places, setPlaces] = useState([])
  const [selectedPlaceMarker, setSelectedPlaceMarker] = useState(null); // New state for selected search result marker
  const [clickPlace, setClickPlace] = useState('');
  const [name, setName] = useState('');
  const [lat, setLat] = useState(37.566826004661);
  const [lng, setLng] = useState(126.978652258309);
  const [addLatlng, setAddLatlng] = useState([]); // Lifted state
  const [addName, setAddName] = useState([]); // Lifted state
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [tempClickedPosition, setTempClickedPosition] = useState(null);
  const [map, setMap] = useState()

  // States for ClickAdd content
  let [location, setLocation] = useState([]);       // 입력된 주소
  let [addLoc, setAddLoc] = useState([]);           // 추가된 주소
  let [latlng, setLatlng] = useState([]);           // 입력 좌표
  let [Name, setNameClickAdd] = useState([]);               // 입력된 출발지 이름
  let [hotPlace, setHotPlace] = useState([]);       // 추천 매장
  const [midpoints, setMidpoints] = useState([]);
  const [subwayStations, setSubwayStations] = useState([]);
  const [hoveredStation, setHoveredStation] = useState(null);

  const [loader] = useKakaoLoader({
    appkey: "41381a263a14952aebb7f045932ec5bc",
    libraries: ["services"],
  })

  console.log("Kakao Maps Loader state:", loader);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputText.trim() === '') {
      alert('검색어를 입력해주세요.');
      return;
    }
    const ps = new window.kakao.maps.services.Places();
    ps.keywordSearch(inputText, (data, status, _pagination) => {
      if (status === window.kakao.maps.services.Status.OK) {
        setPlaces(data);
      } else if (status === window.kakao.maps.services.Status.ZERO_RESULT) {
        alert('검색 결과가 존재하지 않습니다.');
      } else if (status === window.kakao.maps.services.Status.ERROR) {
        alert('검색 결과 중 오류가 발생했습니다.');
      }
    });
  }

  const onChange = (e) => {
    setInputText(e.target.value)
  }

  function er() {
    setInputText("")
  }

  function getAddr(lat, lng) {
    const geocoder = new window.kakao.maps.services.Geocoder();
    const coord = new window.kakao.maps.LatLng(lat, lng);
    const callback = function (result, status) {
      if (status === window.kakao.maps.services.Status.OK) {
        const addr = result[0].address.address_name;
        geocoder.addressSearch(addr, function (result, status) {
          if (status === window.kakao.maps.services.Status.OK) {
            setInputText(addr);
            setClickPlace(addr);
            setLat(result[0].y);
            setLng(result[0].x);
            setName(addr);
          }
        });
      }
    };
    geocoder.coord2Address(coord.getLng(), coord.getLat(), callback);
  }

  function set_loc() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(function (position) {
        const current_lat = position.coords.latitude;
        const current_lon = position.coords.longitude;
        getAddr(current_lat, current_lon);
      });
    }
  }

  const handleMapClick = (_map, mouseEvent) => {
    console.log("Map clicked!");
    console.log("Clicked LatLng:", mouseEvent.latLng.getLat(), mouseEvent.latLng.getLng());
    setTempClickedPosition({ lat: mouseEvent.latLng.getLat(), lng: mouseEvent.latLng.getLng() });
    setShowConfirmation(true);
  };

  const handleConfirmAdd = () => {
    if (tempClickedPosition) {
      const { lat: clickedLat, lng: clickedLng } = tempClickedPosition;
      if (window.kakao && window.kakao.maps && window.kakao.maps.services) {
        const geocoder = new window.kakao.maps.services.Geocoder();

        geocoder.coord2Address(clickedLng, clickedLat, (result, status) => {
          if (status === window.kakao.maps.services.Status.OK) {
            const addressName = result[0].address.address_name;
            setAddLatlng(prev => [...prev, [clickedLat, clickedLng]]);
            setAddName(prev => [...prev, addressName]);
          }
          setShowConfirmation(false);
          setTempClickedPosition(null);
        });
      } else {
        // Fallback if services not loaded yet
        setAddLatlng(prev => [...prev, [clickedLat, clickedLng]]);
        setAddName(prev => [...prev, `위도: ${clickedLat.toFixed(4)}, 경도: ${clickedLng.toFixed(4)}`]);
        setShowConfirmation(false);
        setTempClickedPosition(null);
      }
    }
  };

  const handleCancelAdd = () => {
    setShowConfirmation(false);
    setTempClickedPosition(null);
  };

  // Helper functions from ClickAdd.jsx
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

  const handlePlaceSelect = (place) => {
    setSelectedPlaceMarker(place);
    if (map) {
      map.setCenter(new window.kakao.maps.LatLng(place.y, place.x));
    }
    // Clear previous search results if desired
    setPlaces([]);
    setInputText(place.place_name); // Set input text to selected place name
  };

  const start = (map, addLatlng) => {
    if (addLatlng.length < 2) {
      alert("출발지를 2곳 이상 추가해주세요.");
      return;
    }

    let points = addLatlng.map(latlng => new_gtot(latlng[0], latlng[1]));
    let sum_x = 0, sum_y = 0;
    points.forEach(p => {
      sum_x += p.x;
      sum_y += p.y;
    });

    let center_x = sum_x / points.length;
    let center_y = sum_y / points.length;
    let center_WTM = { x: center_x, y: center_y };
    let center_WGS = ttog(center_x, center_y);

    map.setCenter(new window.kakao.maps.LatLng(center_WGS.lat, center_WGS.lng));
    map.setLevel(7); // 사용자가 요청한 확대 거리 조정을 위해 레벨을 5로 설정

    // Calculate radius for N points: max distance from centroid to any input point
    let max_dist_from_center = 0;
    points.forEach(p => {
      const d = Math.sqrt(Math.pow(center_WTM.x - p.x, 2) + Math.pow(center_WTM.y - p.y, 2));
      max_dist_from_center = Math.max(max_dist_from_center, d);
    });
    let radius = Math.min(max_dist_from_center, 20000); // 카카오 API는 반경 20km 제한이 있습니다.

    const ps = new window.kakao.maps.services.Places();
    ps.keywordSearch('지하철역', (data, status, _pagination) => {
      if (status === window.kakao.maps.services.Status.OK) {
        const stationsInRadius = data.filter(station => {
          const station_WTM = new_gtot(station.y, station.x);
          const d = Math.sqrt(Math.pow(center_WTM.x - station_WTM.x, 2) + Math.pow(center_WTM.y - station_WTM.y, 2));
          return d <= radius;
        });

        if (stationsInRadius.length === 0) {
          setSubwayStations([]);
          alert("중간 지점 근처에 지하철역이 없습니다.");
          return;
        }

        const placesService = new window.kakao.maps.services.Places();

        const searchPromises = stationsInRadius.map(station => {
          return new Promise(async (resolve) => {
            const stationLocation = new window.kakao.maps.LatLng(station.y, station.x);

            const search = (keyword) => new Promise(res => {
              placesService.keywordSearch(keyword, (data, status) => {
                if (status === window.kakao.maps.services.Status.OK && data.length > 0) {
                  res(data[0]);
                } else {
                  res(null);
                }
              }, { location: stationLocation, radius: 1000, sort: window.kakao.maps.services.SortBy.ACCURACY });
            });

            // PC방 검색
            let pcbang = await search("제로백PC방");
            if (!pcbang) {
              pcbang = await search("레드포스PC방");
            }

            // 맛집 검색
            const restaurant = await search("맛집");

            // 당구장 검색
            const billiards = await search("당구장");

            // 볼링장 검색
            const bowling = await search("볼링장");

            // 쇼핑센터 검색
            const shopping = await search("쇼핑센터");

            // 코인노래방 검색
            const coinKaraoke = await search("코인노래방");

            resolve({ 
                ...station, 
                pcbang, 
                restaurant,
                billiards,
                bowling,
                shopping,
                coinKaraoke
            });
          });
        });

        Promise.all(searchPromises).then(stationsWithInfo => {
          setSubwayStations(stationsWithInfo);
          const pcbangCount = stationsWithInfo.filter(s => s.pcbang).length;
          const restaurantCount = stationsWithInfo.filter(s => s.restaurant).length;
          const billiardsCount = stationsWithInfo.filter(s => s.billiards).length;
          const bowlingCount = stationsWithInfo.filter(s => s.bowling).length;
          const shoppingCount = stationsWithInfo.filter(s => s.shopping).length;
          const coinKaraokeCount = stationsWithInfo.filter(s => s.coinKaraoke).length;

          if (pcbangCount === 0 && restaurantCount === 0 && billiardsCount === 0 && bowlingCount === 0 && shoppingCount === 0 && coinKaraokeCount === 0) {
            alert("주변 지하철역 근처에 PC방이나 맛집, 당구장, 볼링장, 쇼핑센터, 코인노래방이 없습니다.");
          } else if (pcbangCount === 0) {
            alert("주변 지하철역 근처에 '제로백PC방' 또는 '레드포스PC방'이 없습니다.");
          } else if (restaurantCount === 0) {
            alert("주변 지하철역 근처에 맛집이 없습니다.");
          } else if (billiardsCount === 0) {
            alert("주변 지하철역 근처에 당구장이 없습니다.");
          } else if (bowlingCount === 0) {
            alert("주변 지하철역 근처에 볼링장이 없습니다.");
          }
           else if (shoppingCount === 0) {
            alert("주변 지하철역 근처에 쇼핑센터가 없습니다.");
          } else if (coinKaraokeCount === 0) {
            alert("주변 지하철역 근처에 코인노래방이 없습니다.");
          }
        });
      } else {
          alert("지하철역 검색 중 오류가 발생했습니다.");
      }
    }, {
      location: new window.kakao.maps.LatLng(center_WGS.lat, center_WGS.lng),
      radius: radius
    });
  };

  return (
    <div className='start_b'>
      <hr style={{ margin: '20px' }}></hr>
      <div className="map_wrap">
        {console.log("Rendering Map component. Loader is:", loader)}
        {loader ? <p>Loading...</p> :
          <Map
            center={{ lat: lat, lng: lng }}
            style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}
            level={3}
            onClick={handleMapClick}
            onCreate={setMap}
          >
            {selectedPlaceMarker && (
              <MapMarker
                position={{ lat: selectedPlaceMarker.y, lng: selectedPlaceMarker.x }}
                title={selectedPlaceMarker.place_name}
              />
            )}
            <ClickAdd
              searchPlace={clickPlace}
              lat={lat}
              lng={lng}
              name={name}
              addLatlng={addLatlng}
              addName={addName}
              setAddLatlng={setAddLatlng}
              setAddName={setAddName}
              start={start} // Pass start function
              midpoints={midpoints} // Pass midpoints
              setMidpoints={setMidpoints} // Pass setMidpoints
              subwayStations={subwayStations} // Pass subwayStations
              setSubwayStations={setSubwayStations} // Pass setSubwayStations
              hoveredStation={hoveredStation} // Pass hoveredStation
              setHoveredStation={setHoveredStation} // Pass setHoveredStation
              hotPlace={hotPlace} // Pass hotPlace
              setHotPlace={setHotPlace} // Pass setHotPlace
            />
            {showConfirmation && tempClickedPosition && (
              <ConfirmationDialog
                position={tempClickedPosition}
                onConfirm={handleConfirmAdd}
                onCancel={handleCancelAdd}
              />
            )}
            <div id="menu_wrap2" className="bg_white">
              <div className="option">
                <div>
                  <form id="form_2" onSubmit={handleSubmit}>
                    <button className='searchBtn' type="button" onClick={set_loc}
                      style={{ margin: '5px' }}>
                      <i class="fas fa-location-crosshairs"></i>
                    </button>
                    <input type="text" placeholder=' 출발지를 입력해 주세요!' onChange={onChange} value={inputText} id="keyword" size="30"></input>
                    <button className='searchBtn' type="button" onClick={er}>X</button>
                    <button className='searchBtn' type="submit" id="ser"><i class="fas fa-search"></i></button>
                  </form>
                </div>
              </div>
              <hr />
              <SearchResult places={places} onPlaceSelect={handlePlaceSelect} />
              <div id="pagination"></div>
            </div>
            {/* Overlay content moved from ClickAdd.jsx */}
            <div id="overlay" className="bg_white">
                <div id="menu_wrap" className="bg_white">
                    <div className='start_bd'>
                        <h3>추가한 지점</h3>
                        <button id="addbtn2" className='addbtn' onClick={() => start(map, addLatlng)}>중간 장소 찾기</button>
                        <div>{addName.map((a, i) => (

                            <div key={i} className='submitAddress'>
                                <div>{a}</div>
                                <button className="deleteBtn" onClick={() => {
                                    // This logic needs to be moved to LandingPage as addLatlng is here
                                    // For now, just remove from display
                                    const newAddLatlng = [...addLatlng];
                                    newAddLatlng.splice(i, 1);
                                    setAddLatlng(newAddLatlng);

                                    const newAddName = [...addName];
                                    newAddName.splice(i, 1);
                                    setAddName(newAddName);
                                }}>X</button>
                            </div>))}
                        </div>
                    </div>
                    <hr></hr>
                </div>
                <div id="sta_wrap" className="bg_white">
                </div>
            </div>
          </Map>
        }
      </div>
    </div>
  )
}

export default LandingPage