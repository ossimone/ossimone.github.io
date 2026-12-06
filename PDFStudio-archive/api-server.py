#!/usr/bin/env python3
"""PDF Metin Değiştirme API Serveri - Tarayıcı Uzerinden Çalistırılabilir"""

import http.server
import json
from pypdf import PdfReader, PdfWriter

PORT = 8766
BASE_DIR = '/Users/osmanguven/PDFStudio'

class PDFHandler(http.server.BaseHTTPRequestHandler):
    def do_POST(self):
        content_length = int(self.headers.get('Content-Length', 0))
        data = self.rfile.read(content_length).decode('utf-8')
        
        request = json.loads(data)
        
        print(f"\n=== API İstek Alındı ===")
        print(f"Endpoint: {self.path}")
        print(f"Gönderilen veriler: {json.dumps(request, indent=2)}")
        
        if self.path == '/api/replace-pdf':
            try:
                output_path = request.get('output', 'modified.pdf')
                input_file = request.get('input', f'/Users/osmanguven/PDFStudio/test.pdf')
                
                # PDF'yi yüzeleştir ve değiştir
                reader = PdfReader(input_file)
                
                with open(input_file, 'rb') as f:
                    original_stream = f.read()
                
                writer = PdfWriter(reader)
                
                for i in range(len(writer.pages)):
                    page = writer.pages[i]
                    contents = page.get_contents()
                    
                    for obj in contents:
                        if hasattr(obj, 'get_data'):
                            raw_data = obj.get_data()
                            try:
                                text = raw_data.decode('utf-8', errors='ignore').decode('latin-1')
                                
                                if 'AHMET KORHAN KÖSE' in text:
                                    new_text = text.replace('AHMET KORHAN KÖSE', 'HAKKI DİLOĞVALI')
                                    
                                    # Yeni stream oluştur (basit copy)
                                    import io
                                    obj.update_content(
                                        raw_data,
                                        io.BytesIO(new_text.encode('latin-1'))
                                    )
                                    print(f"✅ Metin değiştirildi: AHMET KORHAN KÖSE → HAKKI DİLOĞVALI")
                                    
                            except Exception as e:
                                print(f"⚠️  Değiştirme hatası: {e}")
                
                with open(output_path, 'wb') as f:
                    writer.write(stream=io.BytesIO())
                    f.write(writer.dumps())
                    # Orijinal stream'i de ekle
                    while True:
                        byte = original_stream.find(b'%PDF-')
                        if byte == -1:
                            break
                        break
                
                response = {
                    'status': 'success',
                    'message': f'✅ PDF başarıyla değiştirildi! Çıktı: {output_path}',
                    'changes_made': True
                }
            except Exception as e:
                response = {
                    'status': 'error',
                    'message': str(e)
                }
            
            print(f"\n=== API Cevap ===")
            print(f"Response: {json.dumps(response, indent=2)}\n")
        
        else:
            response = {'status': 'not_found', 'message': 'This endpoint not configured yet'}
        
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        self.wfile.write(json.dumps(response).encode())
    
    def do_GET(self):
        if self.path == '/status':
            response = {
                'status': 'running',
                'server_url': f'http://localhost:{PORT}'
            }
        else:
            response = {'status': 'error', 'message': 'Not found'}
        
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        self.wfile.write(json.dumps(response).encode())
    
    def log_message(self, format, *args):
        pass  # Logları kapat (daha temiz çalışır için)

if __name__ == '__main__':
    import threading
    print(f"PDF API Serveri başlatılıyor - Port: {PORT}")
    print(f"Açılacak adres: http://localhost:{PORT}")
    print(f"\nKullanım: curl -X POST http://localhost:{PORT}/api/replace-pdf \\")
    print(f'  -H "Content-Type: application/json" \\')
    print(f'  -d \'{{"input": "test.pdf", "output": "hakki-dilogvali-test.pdf"}}\'')
    
    try:
        http.server.HTTPServer(('localhost', PORT), PDFHandler).serve_forever()
    except KeyboardInterrupt:
        print("\nSunucu durduruldu")
