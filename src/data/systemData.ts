export type PresetKey = 'overview' | 'cam1' | 'cam2' | 'network' | 'office' | 'tv';

export interface HotspotSpec {
  label: string;
  value: string;
}

export interface HotspotInfo {
  id: string;
  badgeText: string;
  subText?: string;
  zone: string;
  title: string;
  description: string;
  preset: PresetKey;
  specs: HotspotSpec[];
  worldPos: [number, number, number];
  canOpenVms?: boolean;
  canToggleDayNight?: boolean;
}

export interface TourStep {
  id: string;
  title: string;
  description: string;
  preset: PresetKey;
  hotspotId?: string;
}

export interface CameraPreset {
  position: [number, number, number];
  target: [number, number, number];
}

export const CAMERA_PRESETS: Record<PresetKey, CameraPreset> = {
  overview: {
    position: [0.3, 6.1, 27.6],
    target: [0.0, 0.65, 0.6],
  },
  cam1: {
    position: [-12.2, 7.6, 9.5],
    target: [-5.8, 4.3, 0.2],
  },
  cam2: {
    position: [4.2, 6.1, 9.2],
    target: [5.6, 4.8, -2.5],
  },
  network: {
    position: [2.8, 3.8, 12.6],
    target: [2.2, 2.5, 2.8],
  },
  office: {
    position: [-4.6, 0.1, 8.6],
    target: [0.2, -1.6, 1.4],
  },
  tv: {
    position: [0.82, -1.02, 5.2],
    target: [1.38, -1.08, 1.0],
  },
};

export const HOTSPOTS: HotspotInfo[] = [
  {
    id: 'cam1',
    badgeText: 'Camera 1',
    subText: 'Khu vực bể xử lý',
    zone: 'HIỆN TRƯỜNG • NGOÀI TRỜI',
    title: 'Camera 1 (Khu vực bể xử lý)',
    description:
      'Camera thân trụ (Bullet IP) lắp trên cột thép cao tại góc bể xử lý nước thải, bao quát toàn bộ mặt bể, nắp thăm kỹ thuật, lan can inox và lối đi vận hành.',
    preset: 'cam1',
    worldPos: [-9.9, 7.65, 4.1],
    canOpenVms: true,
    canToggleDayNight: true,
    specs: [
      { label: 'Chủng loại', value: 'IP Bullet PoE Ngoài trời' },
      { label: 'Chuẩn bảo vệ', value: 'IP67 chống nước & bụi' },
      { label: 'Hồng ngoại đêm', value: 'IR thông minh 30–50m' },
      { label: 'Kết nối', value: 'Cáp mạng UTP Cat6 → Switch' },
    ],
  },
  {
    id: 'cam2',
    badgeText: 'Camera 2',
    subText: 'Trong nhà điều hành',
    zone: 'HIỆN TRƯỜNG • NHÀ ĐIỀU HÀNH',
    title: 'Camera 2 (Trong nhà điều hành)',
    description:
      'Camera bán cầu (Dome IP) gắn trần bên trong nhà điều hành, giám sát liên tục trạng thái đèn báo trên 3 tủ điện PLC, 2 máy thổi khí và hệ thống bồn châm hóa chất.',
    preset: 'cam2',
    worldPos: [9.2, 7.55, 2.4],
    canOpenVms: true,
    specs: [
      { label: 'Chủng loại', value: 'IP Dome Góc rộng 2.8mm' },
      { label: 'Vị trí lắp đặt', value: 'Trần nhà điều hành' },
      { label: 'Khu vực quét', value: 'Tủ điện • Máy thổi khí • Bồn hóa chất' },
      { label: 'Kết nối', value: 'Cáp mạng đi nẹp → Switch' },
    ],
  },
  {
    id: 'cabinets',
    badgeText: 'Tủ điện & Máy thổi khí',
    subText: 'Thiết bị vận hành chính',
    zone: 'NHÀ ĐIỀU HÀNH • THIẾT BỊ',
    title: 'Hệ thống Tủ điện, Máy thổi khí & Bồn hóa chất',
    description:
      'Cụm thiết bị công nghệ cốt lõi gồm 3 tủ điện điều khiển PLC có màn hình HMI, 2 máy thổi khí công nghiệp có ống giảm thanh đứng và 2 bồn định lượng hóa chất màu vàng.',
    preset: 'cam2',
    worldPos: [5.4, 7.05, -3.5],
    specs: [
      { label: 'Tủ điều khiển', value: '3 tủ điện PLC + Màn hình HMI' },
      { label: 'Cấp khí bể', value: '2 Máy thổi khí công suất lớn' },
      { label: 'Châm hóa chất', value: '2 Bồn 500L + 2 Bơm định lượng' },
      { label: 'Giám sát trực tiếp', value: 'Bao phủ bởi Camera 2' },
    ],
  },
  {
    id: 'switch',
    badgeText: 'Switch mạng',
    subText: 'Kết nối Internet trực tiếp vào Switch',
    zone: 'HẠ TẦNG MẠNG TẠI TRẠM',
    title: 'Switch mạng 8 cổng & Đường truyền Internet',
    description:
      'Trung tâm gom tín hiệu nội bộ: nhận luồng video từ Camera 1 (ngoài trời) và Camera 2 (trong nhà), đồng thời kết nối trực tiếp đường truyền Internet tốc độ cao để đẩy dữ liệu về Hà Nội.',
    preset: 'network',
    worldPos: [4.8, 4.95, 2.2],
    specs: [
      { label: 'Số cổng kết nối', value: '8 cổng Gigabit Ethernet' },
      { label: 'Cổng vào (Uplink Cam)', value: 'Port 1 (Cam 1) • Port 2 (Cam 2)' },
      { label: 'Đường ra WAN', value: 'Kết nối Internet trực tiếp' },
      { label: 'Băng thông đề xuất', value: '≥ 20 Mbps ổn định 24/7' },
    ],
  },
  {
    id: 'internet',
    badgeText: 'Internet',
    subText: 'Truyền tải dữ liệu từ xa',
    zone: 'KẾT NỐI ĐÁM MÂY & TỪ XA',
    title: 'Hạ tầng truyền dẫn Internet bảo mật',
    description:
      'Kết nối trạm xử lý tại hiện trường với trung tâm điều hành VESA tại Hà Nội theo thời gian thực, hỗ trợ xem trực tiếp đa điểm và lưu trữ đồng bộ dữ liệu an toàn.',
    preset: 'network',
    worldPos: [0.0, 2.15, 4.3],
    specs: [
      { label: 'Giao thức truyền', value: 'RTSP / P2P Cloud / VPN bảo mật' },
      { label: 'Độ trễ trung bình', value: '120 – 180 ms' },
      { label: 'Truy cập đa nền tảng', value: 'TV 55" • PC • Mobile' },
      { label: 'Độ sẵn sàng', value: 'Uptime 99.9%' },
    ],
  },
  {
    id: 'office',
    badgeText: 'Văn phòng VESA tại Hà Nội',
    subText: 'Trung tâm giám sát tập trung',
    zone: 'TRUNG TÂM ĐIỀU HÀNH • HÀ NỘI',
    title: 'Văn phòng VESA tại Hà Nội',
    description:
      'Kỹ sư vận hành VESA theo dõi toàn bộ tình trạng an ninh và hoạt động thiết bị của trạm xử lý từ xa ngay tại bàn điều khiển văn phòng Hà Nội, phản ứng kịp thời khi có cảnh báo.',
    preset: 'office',
    worldPos: [-2.7, -0.5, 2.2],
    canOpenVms: true,
    specs: [
      { label: 'Địa điểm', value: 'Trung tâm VESA Hà Nội' },
      { label: 'Thiết bị hiển thị', value: 'Màn hình TV 55 inch + PC Workstation' },
      { label: 'Chế độ trực', value: 'Theo dõi tập trung 24/7' },
      { label: 'Phần mềm', value: 'VESA VMS Client' },
    ],
  },
  {
    id: 'tv55',
    badgeText: 'Màn hình TV 55 inch',
    subText: 'Hiển thị camera trực tiếp',
    zone: 'HIỂN THỊ TRUNG TÂM • VESA VMS',
    title: 'Màn hình TV 55 inch (Hiển thị camera)',
    description:
      'Hiển thị chia đôi màn hình sắc nét đồng thời luồng hình ảnh từ Camera 1 (khu vực bể xử lý) và Camera 2 (trong nhà điều hành) trên giao diện VESA VMS trực quan.',
    preset: 'tv',
    worldPos: [1.45, 0.35, 1.0],
    canOpenVms: true,
    specs: [
      { label: 'Kích thước hiển thị', value: 'Smart Display 55 inch 4K' },
      { label: 'Bố cục mặc định', value: 'Split 2 kênh (Cam 1 + Cam 2)' },
      { label: 'Tính năng phần mềm', value: 'Live View • Playback • Alarm' },
      { label: 'Tương tác', value: 'Hiển thị 3D thời gian thực' },
    ],
  },
];

export const TOUR_STEPS: TourStep[] = [
  {
    id: 'step-overview',
    title: 'Bước 1: Tổng quan kiến trúc hệ thống VESA 3D',
    description:
      'Mô hình 3D trực quan hóa hai phân khu: Trạm xử lý nước thải hiện trường (tầng trên) truyền hình ảnh qua Internet về Văn phòng VESA tại Hà Nội (tầng dưới).',
    preset: 'overview',
  },
  {
    id: 'step-cam1',
    title: 'Bước 2: Camera 1 — Giám sát khu vực bể xử lý',
    description:
      'Camera 1 lắp trên cột cao ngoài trời quan sát toàn bộ cụm bể, nắp thăm và lan can bảo vệ. Tín hiệu cáp mạng màu xanh truyền thẳng vào Switch trong nhà điều hành.',
    preset: 'cam1',
    hotspotId: 'cam1',
  },
  {
    id: 'step-cam2',
    title: 'Bước 3: Camera 2 — Giám sát bên trong nhà điều hành',
    description:
      'Camera 2 gắn trần theo dõi liên tục 3 tủ điện điều khiển, 2 máy thổi khí công nghiệp và 2 bồn hóa chất màu vàng, giúp phát hiện sớm cảnh báo thiết bị.',
    preset: 'cam2',
    hotspotId: 'cam2',
  },
  {
    id: 'step-network',
    title: 'Bước 4: Switch mạng kết nối trực tiếp Internet',
    description:
      'Cáp mạng từ Camera 1 và Camera 2 tập trung về Switch mạng 8 cổng, sau đó kết nối trực tiếp ra Internet (các hạt sáng mô phỏng luồng dữ liệu video đang truyền đi).',
    preset: 'network',
    hotspotId: 'switch',
  },
  {
    id: 'step-office',
    title: 'Bước 5: Văn phòng VESA Hà Nội & Màn hình TV 55 inch',
    description:
      'Luồng hình ảnh hiển thị trực tiếp trên TV 55 inch tại văn phòng VESA Hà Nội (đang chiếu hình ảnh 3D trực tiếp từ Cam 1 & Cam 2!), đảm bảo giám sát 24/7 và lưu trữ dữ liệu.',
    preset: 'tv',
    hotspotId: 'tv55',
  },
];
