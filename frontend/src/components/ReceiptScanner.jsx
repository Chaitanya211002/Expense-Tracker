import { useState } from 'react';
import Tesseract from 'tesseract.js';

const ReceiptScanner = ({ onDataExtracted }) => {
  const [image, setImage] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [extractedText, setExtractedText] = useState('');

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImage(URL.createObjectURL(file));
    setScanning(true);
    setExtractedText('');

    try {
      // Perform OCR
      const result = await Tesseract.recognize(
        file,
        'eng',
        {
          logger: (m) => {
            if (m.status === 'recognizing text') {
              setProgress(Math.round(m.progress * 100));
            }
          }
        }
      );

      const text = result.data.text;
      setExtractedText(text);

      // Try to extract amount (find numbers that look like money)
      const amountMatches = text.match(/\$?\d+\.?\d{0,2}/g);
      let amount = null;

      if (amountMatches) {
        // Get the largest number (likely the total)
        const amounts = amountMatches
          .map(m => parseFloat(m.replace('$', '')))
          .filter(n => !isNaN(n));
        amount = Math.max(...amounts);
      }

      // Extract date (simple pattern: MM/DD/YYYY or MM-DD-YYYY)
      const dateMatch = text.match(/\d{1,2}[/-]\d{1,2}[/-]\d{2,4}/);
      let date = null;

      if (dateMatch) {
        const parts = dateMatch[0].split(/[/-]/);
        const month = parts[0].padStart(2, '0');
        const day = parts[1].padStart(2, '0');
        let year = parts[2];
        if (year.length === 2) year = '20' + year;
        date = `${year}-${month}-${day}`;
      }

      onDataExtracted({ amount, date, text });

    } catch (error) {
      console.error('OCR Error:', error);
      alert('Failed to scan receipt');
    } finally {
      setScanning(false);
      setProgress(0);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-bold mb-4">Receipt Scanner (OCR)</h3>

      <input
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
      />

      {scanning && (
        <div className="mt-4">
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div
              className="bg-blue-600 h-2.5 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <p className="text-center mt-2 text-sm text-gray-600">
            Scanning... {progress}%
          </p>
        </div>
      )}

      {image && !scanning && (
        <div className="mt-4">
          <img
            src={image}
            alt="Receipt"
            className="max-w-full h-auto rounded-lg border"
          />
        </div>
      )}

      {extractedText && (
        <div className="mt-4 p-4 bg-gray-50 rounded border">
          <h4 className="font-semibold mb-2">Extracted Text:</h4>
          <pre className="text-sm whitespace-pre-wrap">{extractedText}</pre>
        </div>
      )}
    </div>
  );
};

export default ReceiptScanner;