import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'

const updateMockDataPlugin = () => ({
  name: 'update-mock-data',
  configureServer(server: any) {
    server.middlewares.use((req: any, res: any, next: any) => {
      if (req.method === 'POST' && req.url?.startsWith('/api/')) {
        let body = '';
        req.on('data', (chunk: any) => {
          body += chunk.toString();
        });
        req.on('end', () => {
          try {
            const mockDataPath = path.resolve(__dirname, 'src/mockData.ts');
            let content = fs.readFileSync(mockDataPath, 'utf-8');
            res.setHeader('Content-Type', 'application/json');

            if (req.url === '/api/update-image') {
              const { id, imageUrl } = JSON.parse(body);
              if (!id || !imageUrl) return res.end(JSON.stringify({ error: 'Missing id/url' }));
              
              const regex = new RegExp(`(id:\\s*'${id}'[\\s\\S]*?imageUrl:\\s*')[^']+(')`);
              if (regex.test(content)) {
                content = content.replace(regex, `$1${imageUrl}$2`);
                fs.writeFileSync(mockDataPath, content, 'utf-8');
                return res.end(JSON.stringify({ success: true }));
              }
              res.statusCode = 404;
              return res.end(JSON.stringify({ error: 'Not found' }));
            } 
            
            if (req.url === '/api/add-item') {
              const { item } = JSON.parse(body);
              if (!item) return res.end(JSON.stringify({ error: 'Missing item' }));
              
              const itemString = `,\n  {
    id: '${item.id}',
    name: '${item.name}',
    description: '${item.description.replace(/'/g, "\\'")}',
    price: ${item.price},
    category: '${item.category}',
    imageUrl: '${item.imageUrl}',
    isAvailable: ${item.isAvailable},
    isVeg: ${item.isVeg}
  }\n];`;
              
              content = content.replace(/\s*\];?\s*$/, itemString);
              fs.writeFileSync(mockDataPath, content, 'utf-8');
              return res.end(JSON.stringify({ success: true }));
            }

            if (req.url === '/api/delete-item') {
              const { id } = JSON.parse(body);
              if (!id) return res.end(JSON.stringify({ error: 'Missing id' }));
              
              const regex = new RegExp(`\\s*\\{\\s*id:\\s*'${id}'[\\s\\S]*?\\},?`, 'g');
              if (regex.test(content)) {
                content = content.replace(regex, '');
                fs.writeFileSync(mockDataPath, content, 'utf-8');
                return res.end(JSON.stringify({ success: true }));
              }
              res.statusCode = 404;
              return res.end(JSON.stringify({ error: 'Not found' }));
            }

            res.statusCode = 404;
            res.end(JSON.stringify({ error: 'Endpoint not found' }));
          } catch (e) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: 'Server error' }));
          }
        });
      } else {
        next();
      }
    });
  }
});

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  // Use empty base for production (Capacitor) and root base for dev
  base: mode === 'production' ? '' : '/',
  plugins: [react(), updateMockDataPlugin()],
}))
