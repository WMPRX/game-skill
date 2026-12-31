import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
// Çıktı tek dist/index.html dosyasıdır; çift tıklayınca açılır. Büyük varlıklı oyunda eklentiyi kaldır.
export default defineConfig({ plugins: [viteSingleFile()] });
