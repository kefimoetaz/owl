const pdfParse = require('pdf-parse');

class PDFService {
  static async extractText(buffer) {
    try {
      const data = await pdfParse(buffer);
      return data.text;
    } catch (error) {
      throw new Error(`PDF parsing failed: ${error.message}`);
    }
  }
}

module.exports = PDFService;