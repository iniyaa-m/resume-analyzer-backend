const extractionService = require('../services/extractionService');
const analyzer = require('../utils/analyzer');

exports.uploadResume = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const fileBuffer = req.file.buffer;
        const mimeType = req.file.mimetype;
        const originalName = req.file.originalname;

        let extractedText = '';

        if (mimeType === 'application/pdf') {
            extractedText = await extractionService.extractFromPdf(fileBuffer);
        } else if (
            mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
            mimeType === 'application/msword' ||
            originalName.endsWith('.docx')
        ) {
            extractedText = await extractionService.extractFromDocx(fileBuffer);
        } else {
            return res.status(400).json({ error: 'Unsupported file type. Please upload a PDF or DOCX file.' });
        }

        res.json({ text: extractedText });
    } catch (error) {
        console.error('Error in uploadResume:', error);
        res.status(500).json({ error: 'Failed to extract text from resume', details: error.message });
    }
};

exports.analyzeResume = (req, res) => {
    try {
        const { resumeText, jobDescription } = req.body;

        if (!resumeText || !jobDescription) {
            return res.status(400).json({ error: 'Both resumeText and jobDescription are required.' });
        }

        const analysisResult = analyzer.analyzeMatch(resumeText, jobDescription);

        res.json(analysisResult);
    } catch (error) {
        console.error('Error in analyzeResume:', error);
        res.status(500).json({ error: 'Failed to analyze resume', details: error.message });
    }
};
