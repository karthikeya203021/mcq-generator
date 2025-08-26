document.getElementById('uploadForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fileInput = document.getElementById('fileInput');
  const file = fileInput.files[0];
  if (!file) return alert("Please select a file.");

  const formData = new FormData();
  formData.append('lessonFile', file);

  document.getElementById('loading').classList.remove('hidden');
  document.getElementById('mcqContainer').innerHTML = '';

  try {
    const res = await fetch('/api/generate-mcq', {
      method: 'POST',
      body: formData,
    });

    const mcqs = await res.json();
    document.getElementById('loading').classList.add('hidden');

    if (!Array.isArray(mcqs)) {
  
      console.warn("Invalid MCQ response", mcqs);
      return;
    }

    mcqs.forEach((mcq, index) => {
      const card = document.createElement('div');
      card.className = 'mcq-card';
      card.innerHTML = `
        <p><strong>Q${index + 1}:</strong> ${mcq.question}</p>
        <div class="options">
          ${mcq.options.map(opt => `<label>${opt}</label>`).join('')}
        </div>
        <div class="actions">
          <button onclick="acceptMCQ(${encodeURIComponent(JSON.stringify(mcq))}, this)">Accept</button>
          <button class="reject" onclick="this.parentElement.parentElement.remove()">Reject</button>
        </div>
      `;
      document.getElementById('mcqContainer').appendChild(card);
    });
  } catch (err) {
    document.getElementById('loading').classList.add('hidden');
    console.error("Error while generating MCQs:", err);
    
  }
});

function acceptMCQ(mcqData, btn) {
  fetch('/api/accept-mcq', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: decodeURIComponent(mcqData),
  }).then(() => {
    btn.parentElement.parentElement.remove(); 
  }).catch((err) => {
    console.error("Failed to save MCQ:", err);
  });
}
