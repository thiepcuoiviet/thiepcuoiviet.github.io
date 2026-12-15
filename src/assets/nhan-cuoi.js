// Nhẫn cưới vàng 3D (Three.js qua CDN, khai báo trong importmap của trang) cho mọi khung có data-nhan="TEN":
// mục Bộ sưu tập (BST) và Về chúng tôi (VCT). Chỉ tải khi khung sắp vào màn hình; máy không có WebGL hoặc tải lỗi thì giữ nhẫn vẽ bằng CSS.
// Góc quay, độ nghiêng, độ lớn lấy từ window.TEN_NHAN (JS của mục cập nhật theo cuộn), vẽ lại khi gọi window.TEN_VE_NHAN().
const coWebGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();

if (coWebGL) document.querySelectorAll('[data-nhan]').forEach((khung) => {
  const io = new IntersectionObserver((ds) => {
    if (!ds.some((d) => d.isIntersecting)) return;
    io.disconnect();
    khoiDong(khung, khung.dataset.nhan).catch(() => {}); // lỗi mạng/CDN: nhẫn CSS vẫn đang hiện
  }, { rootMargin: '600px 0px' });
  io.observe(khung);
});

async function khoiDong(khung, ten) {
  const THREE = await import('three');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const canvas = khung.querySelector('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 900 ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const canh = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  canh.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; // phản chiếu kim loại
  pmrem.dispose();
  const may = new THREE.PerspectiveCamera(30, 1, 0.1, 200);

  // mặt cắt nhẫn trơn kiểu comfort-fit (hình chữ nhật bo tròn), xoay quanh trục để thành chiếc nhẫn
  const matCat = [];
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    matCat.push(new THREE.Vector2(1 + 0.085 * Math.sign(c) * Math.abs(c) ** 0.55, 0.17 * Math.sign(s) * Math.abs(s) ** 0.55));
  }
  const vang = new THREE.MeshPhysicalMaterial({ color: '#f1c56e', metalness: 0.94, roughness: 0.22, clearcoat: 0.5, clearcoatRoughness: 0.12, envMapIntensity: 1.15 });
  const N0 = window[ten + '_NHAN'] || {}; // mục nào muốn sắc vàng khác thì khai báo mau, chatLieu (thuộc tính MeshPhysicalMaterial)
  if (N0.mau) vang.color.set(N0.mau);
  if (N0.chatLieu) Object.assign(vang, N0.chatLieu);
  const than = new THREE.Mesh(new THREE.LatheGeometry(matCat, 256), vang);
  than.rotation.x = Math.PI / 2; // mặt nhẫn quay về phía người xem khi góc quay = 0
  const nhan = new THREE.Group();
  nhan.add(than);
  canh.add(nhan);
  const den = new THREE.DirectionalLight('#fff2d6', 1.6);
  canh.add(den);
  canh.add(new THREE.HemisphereLight('#fff4e0', '#a8834c', 1.2)); // nâng phần tối của mặt kim loại cho vàng ấm hơn

  const DO = Math.PI / 180;
  let cho = 0;
  function ve() {
    if (cho) return;
    cho = requestAnimationFrame(() => {
      cho = 0;
      const N = window[ten + '_NHAN'] || { quay: 135, nghieng: 18, to: 0.72, y: -0.32 };
      nhan.rotation.set(N.nghieng * DO, N.quay * DO, 0);
      nhan.scale.setScalar(N.to);
      nhan.position.y = N.y;
      den.position.set(Math.cos(N.quay * DO) * 4, 3, 4 + Math.sin(N.quay * DO) * 2); // vệt sáng trượt trên nhẫn khi quay
      renderer.render(canh, may);
    });
  }
  function doKhung() {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    renderer.setSize(r.width, r.height, false);
    const tiLe = r.width / r.height;
    may.aspect = tiLe;
    may.position.z = tiLe < 1 ? 6 * Math.min(1.9, 0.9 / tiLe) : 6; // màn hình dọc: lùi máy quay để nhẫn vừa khung
    may.updateProjectionMatrix();
    ve();
  }
  new ResizeObserver(doKhung).observe(canvas);
  doKhung();
  window[ten + '_VE_NHAN'] = ve;
  khung.classList.add('co-gl');
}
