const express = require('express');
const multer = require('multer');
const path = require('path');
const cors = require('cors');
const { execFile } = require('child_process');
const fs = require('fs');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

const upload = multer({ dest: path.join(__dirname, '../uploads/') });

app.post('/api/generate-mcq', upload.single('lessonFile'), (req, res) => {
  const filePath = req.file.path;

  execFile('python', [
    path.join(__dirname, '../nlp-engine/generate_mcq.py'),
    filePath
  ], (error, stdout) => {
    if (error) {
      console.error(error);
      return res.status(500).json({ error: 'Python error' });
    }

    try {
      const result = JSON.parse(stdout);
      res.json(result);
    } catch (err) {
      console.error('Invalid JSON:', err);
      res.status(500).json({ error: 'Invalid Python output' });
    }
  });
});

app.post('/api/accept-mcq', (req, res) => {
  const mcq = req.body;
  const outputFile = path.join(__dirname, '../output/accepted_mcqs.json');

  let accepted = [];
  if (fs.existsSync(outputFile)) {
    accepted = JSON.parse(fs.readFileSync(outputFile));
  }

  accepted.push(mcq);
  fs.writeFileSync(outputFile, JSON.stringify(accepted, null, 2));

  res.json({ message: 'Saved successfully' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
