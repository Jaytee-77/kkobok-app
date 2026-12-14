// 태어난 지역 → 경도(동경). 진태양시 보정에 사용. 해외는 보정하지 않음.
export type Region = { id: string; name: string; longitude: number | null };

export const REGIONS: Region[] = [
  { id: 'seoul', name: '서울특별시', longitude: 126.978 },
  { id: 'busan', name: '부산광역시', longitude: 129.075 },
  { id: 'daegu', name: '대구광역시', longitude: 128.601 },
  { id: 'incheon', name: '인천광역시', longitude: 126.705 },
  { id: 'gwangju', name: '광주광역시', longitude: 126.851 },
  { id: 'daejeon', name: '대전광역시', longitude: 127.385 },
  { id: 'ulsan', name: '울산광역시', longitude: 129.311 },
  { id: 'sejong', name: '세종특별자치시', longitude: 127.289 },
  { id: 'gyeonggi', name: '경기도', longitude: 127.009 },
  { id: 'gangwon', name: '강원특별자치도', longitude: 127.73 },
  { id: 'chungbuk', name: '충청북도', longitude: 127.489 },
  { id: 'chungnam', name: '충청남도', longitude: 127.152 },
  { id: 'jeonbuk', name: '전북특별자치도', longitude: 127.148 },
  { id: 'jeonnam', name: '전라남도', longitude: 126.463 },
  { id: 'gyeongbuk', name: '경상북도', longitude: 128.729 },
  { id: 'gyeongnam', name: '경상남도', longitude: 128.681 },
  { id: 'jeju', name: '제주특별자치도', longitude: 126.531 },
  { id: 'abroad', name: '해외 (보정 안 함)', longitude: null },
];

export function regionById(id: string): Region {
  return REGIONS.find((r) => r.id === id) ?? REGIONS[0];
}
