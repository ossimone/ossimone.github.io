#!/usr/bin/env python3
"""PDF Metin Analizi ve Değiştirme Scripti"""

from pypdf import PdfReader, PdfWriter
import sys

def analyze_pdf(filepath):
    print(f"\n{'='*60}")
    print(f"PDF ANALİZİ: {filepath}")
    print(f"{'='*60}\n")
    
    with PdfReader(filepath) as reader:
        pages = reader.pages
        
        for i, page in enumerate(pages):
            print(f"\n--- Sayfa {i+1} İçeriği ---\n")
            
            # PDF'in kendisini gösterir (raw content)
            try:
                # Metin çeken bir yöntem kullanmalıyız
                text = ""
                
                # Fontlarını alıp metni çıkar
                for font in page.get_fonts():
                    print(f"Font: {font}")
                
                # Stream'ları okuyup parse ederiz
                content = page.get_contents()
                for obj in content:
                    try:
                        text += str(obj)
                    except:
                        pass
                
                print(f"\nRaw Content (basit):")
                if text:
                    print(text[:500] + "..." if len(text) > 500 else text)
            except Exception as e:
                print(f"Hata: {e}")

if __name__ == "__main__":
    analyze_pdf("test.pdf")