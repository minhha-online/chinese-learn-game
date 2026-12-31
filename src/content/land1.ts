// Waits for Land 1 before the world is built: its signs are drawn from the loaded strokes.
import { loadLand } from './content';

try { await loadLand(1); await loadLand(2); await loadLand(3); await loadLand(4); await loadLand(5); } catch (e) {
  const how = document.getElementById('how')!;
  how.textContent = 'Không tải được chữ. Kiểm tra mạng rồi mở lại trang. / The words could not be loaded. Check the connection and reload.';
  throw e;
}
