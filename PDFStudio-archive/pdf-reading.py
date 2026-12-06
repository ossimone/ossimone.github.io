#!/usr/bin/env python3
"""PDF okuma ve metin bulma - Pypdf kullanarak"""

import sys
from pypdf import PdfReader

def extract_text_from_pdf(filepath):
    print(f"\n{'='*60}")
    print(f"PDF OKUMA: {filepath}")
    print(f"{'='*60}\n")
    
    try:
        with PdfReader(filepath) as reader:
            pages = reader.pages
            
            # İlk sayfadan metin çıkar
            page1 = pages[0]
            content = page1.get_contents()
            
            print(f"\nSayfa 1 içerik uzunluğu: {len(content)} bytes")
            
            # Her stream'ı işle
            text_parts = []
            for obj in content:
                try:
                    # Stream'i hex olarak oku ve decode et
                    data = obj.get_object().get_data() if hasattr(obj, 'get_data') else b""
                    decoded = data.decode('utf-8', errors='replace').strip()
                    text_parts.append(decoded)
                    print(f"\nStream 1 decoded:")
                    print(decoded[:300] + "\n" + "-"*60 + "\n")
                except Exception as e:
                    print(f"Hata Stream 1'de: {type(e).__name__} - {str(e)}")
                
            return text_parts
    
    except Exception as e:
        print(f"\nHata: {type(e).__name__}: {e}\n")
        return []

if __name__ == "__main__":
    extract_text_from_pdf("ahmet_korhan_kose-test.pdf")