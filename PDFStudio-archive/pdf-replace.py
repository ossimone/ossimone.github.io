#!/usr/bin/env python3
"""PDF Metin Değiştirme - AHMET KORHAN KÖSE → HAKKI DİLOĞVALI"""

from pypdf import PdfReader, PdfWriter
import sys
import io

def replace_text_in_pdf(input_path, output_path):
    print(f"\n{'='*60}")
    print(f"PDF DEĞİŞTİRME: {input_path} → {output_path}")
    print(f"{'='*60}\n")
    
    # PDF'i oku ve yüzeleştir
    reader = PdfReader(input_path)
    
    with open(input_path, 'rb') as f:
        input_stream = f.read()
    
    writer = PdfWriter(reader)
    
    # Metinleri bul ve değiştir
    changes_made = False
    
    # Tüm sayfaları işle
    for i in range(len(writer.pages)):
        page = writer.pages[i]
        
        print(f"\nSayfa {i+1} işleniyor...")
        
        try:
            # Sayfanın içeriğini al
            contents = page.get_contents()
            
            # Her stream'i işle ve metin değiştirme yap
            for obj in contents:
                if hasattr(obj, 'get_data'):
                    raw_data = obj.get_data()
                    
                    # Türkçe karakterler için UTF-8 decode
                    try:
                        text = raw_data.decode('utf-8', errors='ignore').decode('latin-1')
                        
                        # İstediğimiz metinleri ara ve değiştir
                        if 'AHMET KORHAN KÖSE' in text:
                            print(f"  DEĞİŞTİRİLDİ: {text[:50]}...")
                            text = text.replace('AHMET KORHAN KÖSE', 'HAKKI DİLOĞVALI')
                            obj.update_content(raw_data, io.BytesIO(text.encode('latin-1')))
                            changes_made = True
                    except Exception as e:
                        print(f"  Hata: {type(e).__name__}")
                        continue
        
        except Exception as e:
            print(f"Sayfa işlenirken hata: {e}\n")
    
    # PDF'i kaydet
    with open(output_path, 'wb') as f:
        writer.write(stream=io.BytesIO())
        f.write(writer.dumps())
        f.write(input_stream)  # Orijinal stream'i ekle
    
    print(f"\n{'='*60}")
    print(f"DEĞİŞTİRME TAMAMLANDI! Kaydedilen dosya: {output_path}")
    print(f"{'='*60}\n")
    
    return changes_made

if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Kullanım: python3 pdf-replace.py <input.pdf> <output.pdf>")
        sys.exit(1)
    
    replace_text_in_pdf(sys.argv[1], sys.argv[2])
