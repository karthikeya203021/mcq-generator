import sys
import json
import os
import string
import random
import nltk

nltk.data.path.append('C:/Users/bbska/AppData/Roaming/nltk_data')

from sklearn.feature_extraction.text import TfidfVectorizer
from nltk.tokenize import sent_tokenize
from nltk.corpus import stopwords

STOPWORDS = set(stopwords.words('english'))

def clean_text(text):
    return text.lower().translate(str.maketrans('', '', string.punctuation))

def extract_keywords_tfidf(sentences, top_n=10):
    vectorizer = TfidfVectorizer(stop_words='english')
    X = vectorizer.fit_transform(sentences)
    keywords = zip(vectorizer.get_feature_names_out(), X.sum(axis=0).tolist()[0])
    return sorted(keywords, key=lambda x: x[1], reverse=True)[:top_n]

def generate_mcqs(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        raw = f.read()

    sentences = sent_tokenize(raw)
    cleaned = [clean_text(s) for s in sentences]
    keywords = [w for w, _ in extract_keywords_tfidf(cleaned, top_n=15)]

    mcqs = []
    for kw in keywords:
        for s in sentences:
            if kw in s.lower():
                q = s.replace(kw, '______', 1)
                options = random.sample([k for k in keywords if k != kw], k=3)
                options.append(kw)
                random.shuffle(options)
                mcqs.append({
                    "question": q.strip(),
                    "answer": kw,
                    "options": options
                })
                break
    return mcqs

if __name__ == "__main__":
    try:
        file_path = sys.argv[1]
        result = generate_mcqs(file_path)
        

        print(json.dumps(result, indent=2))
    
        
        os.makedirs("output", exist_ok=True)
        with open("output/mcq.json", "w", encoding="utf-8") as f:
            json.dump(result, f, indent=2)
        print("\n MCQs saved to output/mcq.json")

    except Exception as e:
        print(json.dumps({"error": str(e)}))
