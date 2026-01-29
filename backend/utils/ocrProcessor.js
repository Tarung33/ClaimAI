import Tesseract from 'tesseract.js';
import path from 'path';
import fs from 'fs';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

/**
 * Extract text from PDF using pdfjs-dist
 */
const extractPdfText = async (filePath) => {
    const dataBuffer = new Uint8Array(fs.readFileSync(filePath));
    const pdf = await getDocument({ data: dataBuffer }).promise;

    let fullText = '';
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(' ');
        fullText += pageText + '\n';
    }

    return {
        text: fullText.trim(),
        numPages: pdf.numPages
    };
};

/**
 * Process image with OCR or extract text from PDF
 * @param {string} filePath - Path to the file
 * @param {string} language - Language code (default: 'eng')
 * @returns {Promise<{text: string, confidence: number}>}
 */
export const processOCR = async (filePath, language = 'eng') => {
    try {
        console.log(`🔍 Starting OCR processing for: ${filePath}`);

        // Check if file is PDF - use pdfjs-dist for text extraction
        const isPDF = filePath.toLowerCase().endsWith('.pdf');
        if (isPDF) {
            console.log('📄 PDF detected - extracting text with pdfjs-dist');
            try {
                const pdfData = await extractPdfText(filePath);

                if (pdfData.text && pdfData.text.trim().length > 0) {
                    console.log(`✅ PDF text extracted. Pages: ${pdfData.numPages}, Characters: ${pdfData.text.length}`);
                    return {
                        text: pdfData.text.trim(),
                        confidence: 100,
                        words: pdfData.text.split(/\s+/).length,
                        pages: pdfData.numPages,
                        isPDF: true
                    };
                } else {
                    console.log('⚠️ PDF has no extractable text (likely scanned image)');
                    return {
                        text: '[Scanned PDF - No text layer found. Please upload the document as an image (JPG/PNG) for OCR processing.]',
                        confidence: 0,
                        words: 0,
                        isPDF: true,
                        isScanned: true
                    };
                }
            } catch (pdfError) {
                console.error('PDF parsing error:', pdfError);
                return {
                    text: `[PDF Error: Could not extract text. ${pdfError.message}]`,
                    confidence: 0,
                    words: 0,
                    error: true
                };
            }
        }

        const result = await Tesseract.recognize(filePath, language, {
            logger: (m) => {
                if (m.status === 'recognizing text') {
                    console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
                }
            }
        });

        const text = result.data.text.trim();
        const confidence = result.data.confidence;

        console.log(`✅ OCR completed. Confidence: ${confidence}%`);

        return {
            text,
            confidence,
            words: result.data.words?.length || 0
        };
    } catch (error) {
        console.error('❌ OCR processing error:', error);
        // Return graceful error instead of crashing
        return {
            text: `[OCR Error: Unable to process this file. Please try a clearer image (JPG, PNG).]`,
            confidence: 0,
            words: 0,
            error: true
        };
    }
};

/**
 * Extract structured data from OCR text
 * This is a basic implementation - can be enhanced with AI/ML
 * @param {string} text - OCR extracted text
 * @param {string} documentType - Type of document
 * @returns {object} - Structured data
 */
export const extractStructuredData = (text, documentType) => {
    const structuredData = {
        rawText: text,
        extractedFields: {}
    };

    // Common patterns to extract
    const patterns = {
        // Policy number patterns
        policyNumber: /(?:policy\s*(?:no|number|#)?[:\s]*)([\w\-\/]+)/i,

        // Amount patterns
        amount: /(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d{2})?)/gi,
        totalAmount: /(?:total|grand\s*total|net\s*amount)[:\s]*(?:rs\.?|inr|₹)?\s*([\d,]+(?:\.\d{2})?)/i,

        // Date patterns
        date: /(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/g,

        // Hospital name (common patterns)
        hospitalName: /(?:hospital|medical\s*centre|clinic)[:\s]*([\w\s]+?)(?:\n|,|$)/i,

        // Patient name
        patientName: /(?:patient\s*name|name\s*of\s*patient)[:\s]*([\w\s]+?)(?:\n|,|$)/i,

        // Diagnosis
        diagnosis: /(?:diagnosis|condition|ailment)[:\s]*([\w\s]+?)(?:\n|,|$)/i
    };

    // Extract based on document type
    switch (documentType) {
        case 'bill':
            const amountMatches = text.match(patterns.amount);
            if (amountMatches) {
                structuredData.extractedFields.amounts = amountMatches;
            }
            const totalMatch = text.match(patterns.totalAmount);
            if (totalMatch) {
                structuredData.extractedFields.totalAmount = totalMatch[1].replace(/,/g, '');
            }
            break;

        case 'policy':
            const policyMatch = text.match(patterns.policyNumber);
            if (policyMatch) {
                structuredData.extractedFields.policyNumber = policyMatch[1];
            }
            break;

        case 'discharge_summary':
            const hospitalMatch = text.match(patterns.hospitalName);
            if (hospitalMatch) {
                structuredData.extractedFields.hospitalName = hospitalMatch[1].trim();
            }
            const patientMatch = text.match(patterns.patientName);
            if (patientMatch) {
                structuredData.extractedFields.patientName = patientMatch[1].trim();
            }
            const diagnosisMatch = text.match(patterns.diagnosis);
            if (diagnosisMatch) {
                structuredData.extractedFields.diagnosis = diagnosisMatch[1].trim();
            }
            break;
    }

    // Extract all dates found
    const dates = text.match(patterns.date);
    if (dates) {
        structuredData.extractedFields.dates = [...new Set(dates)];
    }

    return structuredData;
};

export default { processOCR, extractStructuredData };
