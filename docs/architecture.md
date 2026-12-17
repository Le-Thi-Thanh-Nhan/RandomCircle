# Kiến trúc kỹ thuật — RandomCircle

## 1. Luồng dữ liệu & State (`src/App.jsx`)

`App` đóng vai trò single source of truth cho toàn bộ ứng dụng:

- `names: string[]` — Danh sách tên hiện tại trên vòng quay (đồng bộ với `localStorage`).
- `history: Array<{ id, name, time }>` — Tối đa 30 kết quả quay gần nhất.
- `isSpinning: boolean` — Khóa các thao tác chỉnh sửa danh sách trong lúc vòng đang quay.
- `spinDurationMs: number` — Thời gian quay (`3000`, `5000`, `8000` ms).
- `soundEnabled: boolean` — Bật/tắt âm thanh Web Audio.
- `winner: { index, name } | null` — Kết quả vừa quay xong để hiển thị `WinnerModal`.

## 2. Toán học vòng quay (`src/utils/wheelMath.js`)

Trong hệ tọa độ HTML5 Canvas, góc `0` nằm ở hướng **3 giờ** và tăng theo chiều kim đồng hồ. Kim chỉ của vòng quay được đặt cố định ở hướng **12 giờ**:

$$\text{POINTER\_ANGLE} = \frac{3\pi}{2}$$

Với $N$ tên, mỗi ô có góc rộng $\Delta = \frac{2\pi}{N}$. Khi vòng quay đang ở góc `rotation`, ô thứ $i$ chiếm khoảng góc:

$$[\text{rotation} + i\Delta,\ \text{rotation} + (i + 1)\Delta]$$

Để xác định ô đang nằm dưới kim chỉ tại thời điểm bất kỳ:

$$\text{relative} = \text{normalizeAngle}(\text{POINTER\_ANGLE} - \text{rotation})$$
$$\text{index} = \left\lfloor \frac{\text{relative}}{\Delta} \right\rfloor \bmod N$$

Khi bắt đầu quay:
1. `pickRandomIndex(N)` chọn ngẫu nhiên chỉ số thắng `targetIndex` bằng `crypto.getRandomValues`.
2. `computeTargetRotation` tính góc đích sao cho phần giữa (khoảng `15%`–`85%`) của ô `targetIndex` dừng đúng tại `POINTER_ANGLE` sau `6–8` vòng quay thêm.
3. Vòng lặp `requestAnimationFrame` nội suy góc theo hàm `easeOutQuint(t) = 1 - (1 - t)^5` để tạo cảm giác hãm phanh tự nhiên.

## 3. Render Canvas (`src/components/WheelCanvas.jsx`)

- Tự động nhân kích thước canvas theo `window.devicePixelRatio` để chữ và viền sắc nét trên màn hình mật độ điểm ảnh cao.
- Tên dài hơn bán kính khả dụng được tự động cắt gọn kèm dấu `…` thông qua `truncateLabel`.
- Mỗi lần `getSliceIndexAtPointer` đổi giá trị trong lúc quay, component phát tiếng tick (`playTickSound`) và kích hoạt class `.tick` để kim chỉ nảy nhẹ.

## 4. Âm thanh (`src/utils/sound.js`)

Sử dụng `AudioContext` thuần của trình duyệt:
- `playTickSound()`: Oscillator sóng `triangle` quét tần số `720Hz -> 220Hz` trong `35ms`.
- `playWinSound()`: Chuỗi 4 nốt arpeggio (`C5 - E5 - G5 - C6`) với sóng `sine`.
