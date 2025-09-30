// -- vectorFieldTemplates.js
// 새롭게 만든 벡터 필드 템플릿 코드

// 격자 크기에 맞게 설정
const GRID_WIDTH = 256;
const GRID_HEIGHT = 128;
const GRID_SIZE = GRID_WIDTH * GRID_HEIGHT;

// // --- 템플릿 1번: 전체적으로 오른쪽으로 부는 바람 ---
// export const TEMPLATE_1 = [];
// const WIND_SOURCE_WIDTH = 10; // 바람이 시작되는 영역의 너비 (픽셀)

// for (let y = 0; y < GRID_HEIGHT; y++) {
//     for (let x = 0; x < GRID_WIDTH; x++) {
//         // 왼쪽 가장자리(x 좌표가 10보다 작은 영역)에서만 힘을 가함!
//         if (x < WIND_SOURCE_WIDTH) {
//             TEMPLATE_1.push(0.5, 0); // 오른쪽으로 미는 힘
//         } else {
//             TEMPLATE_1.push(0, 0); // 나머지 영역은 힘 0
//         }
//     }
// }

// // --- 템플릿 2번: 중앙에서 소용돌이치는 바람 ---
// export const TEMPLATE_2 = [];
// //손바람 크기(반경), 중심 위치
// const HAND_RADIUS = 10;
// const STRENGTH = 1;
// const centerX = GRID_WIDTH / 2;
// const centerY = GRID_HEIGHT / 2;

// const BORDER_MARGIN = 20; // 가장자리에서 5픽셀 안쪽에는 힘을 주지 않음

// for (let y = 0; y < GRID_HEIGHT; y++) {
//     for (let x = 0; x < GRID_WIDTH; x++) {
//         const dx = x - centerX;
//         const dy = y - centerY;
//         // 중심으로부터의 거리 계산
//         const distance = Math.sqrt(dx * dx + dy * dy);

//         // 3. 손바람 반경(RADIUS) 안에 있을 때만 힘을 계산!
//         if (distance < HAND_RADIUS && 
//             x > BORDER_MARGIN && x < GRID_WIDTH - BORDER_MARGIN &&
//             y > BORDER_MARGIN && y < GRID_HEIGHT - BORDER_MARGIN &&
//             distance > 0) {
//             // 4. (보너스) 가장자리로 갈수록 부드럽게 힘 줄이기 (Falloff)
//             const falloff = 1.0 - (distance / HAND_RADIUS);

//             const forceX = (dx / distance) * STRENGTH * falloff;
//             const forceY = (dy / distance) * STRENGTH * falloff;

//             TEMPLATE_2.push(forceX, forceY);
//         } else {
//             // 5. 반경 밖은 힘을 0으로 설정
//             TEMPLATE_2.push(0, 0);
//         }
//     }
// }