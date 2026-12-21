const hindi = () => db.lang === "Hindi";
const tr = (en, hi) => (hindi() ? hi : en);
const translations = Object.fromEntries(
  `Dashboard|डैशबोर्ड
My Notes|मेरे नोट्स
AI Summary|एआई सारांश
Quiz Generator|क्विज़ बनाएँ
AI Assistant|एआई सहायक
Analytics|प्रगति का विश्लेषण
Smart Revision|स्मार्ट दोहराई
Settings|सेटिंग्स
Summary|सारांश
Note Search|नोट्स में खोजें
Workspace|अध्ययन
Progress|प्रगति
Menu|मेन्यू
Theme|थीम
Demo mode|डेमो मोड
Add notes|नोट्स जोड़ें
Upload PDF|पीडीएफ अपलोड करें
Your AI study companion|पढ़ाई में आपका एआई साथी
Your study companion|पढ़ाई में आपका साथी
Ready to study?|पढ़ाई के लिए तैयार हैं?
Turn your notes into summaries, quizzes, and smarter revision.|अपने नोट्स से सारांश और क्विज़ बनाकर ज़रूरी विषय दोहराएँ।
Quick actions|तुरंत शुरू करें
Summarize notes|सारांश बनाएँ
Generate quiz|क्विज़ बनाएँ
Ask AI|एआई से पूछें
Search notes|नोट्स में खोजें
Get key points and definitions|मुख्य बिंदु और परिभाषाएँ देखें
Review key passages|ज़रूरी अंश पढ़ें
Test yourself with custom quizzes|क्विज़ से अपनी समझ परखें
Chat with your study material|अपने नोट्स के बारे में पूछें
Find answers by keyword|शब्दों से उत्तर खोजें
Recent notes|हाल के नोट्स
View all|सभी देखें
Your progress|आपकी प्रगति
Quizzes taken|पूरी की गई क्विज़
Average score|औसत अंक
Topics to revise|दोहराने के विषय
View analytics|विश्लेषण देखें
Sample notes|उदाहरण
words|शब्द
Paste your first note or import a PDF to start studying.|शुरू करने के लिए नोट्स पेस्ट करें या पीडीएफ अपलोड करें।
View source passage|मूल अंश देखें
Study material|अध्ययन सामग्री
Preview notes|नोट्स देखें
Selected notes and questions are sent to Gemini. Check answers against the source.|चुने हुए नोट्स और सवाल Gemini को भेजे जाते हैं। मूल पाठ से उत्तर जाँचें।
Demo mode · Uses excerpts, missing words and keyword search in the original language.|डेमो मोड · मूल भाषा के अंशों, रिक्त स्थानों और शब्दों की खोज पर आधारित।
Study guide|अध्ययन गाइड
Overview, definitions and takeaways|सार, परिभाषाएँ और मुख्य बातें
Extract key sentences for a quick review.|दोहराने के लिए ज़रूरी वाक्य चुनें।
Regenerate|फिर से बनाएँ
Generate summary|सारांश बनाएँ
Overview|एक नज़र में
Key concepts|मुख्य अवधारणाएँ
Revision notes|दोहराने के लिए नोट्स
Quiz me on this|इस पर क्विज़ लें
Ask about your notes|नोट्स के बारे में पूछें
Find a passage|अंश खोजें
Ask a follow-up or check a source quotation.|आगे का सवाल पूछें या मूल अंश देखें।
Type a keyword from your notes. Demo mode returns matching sentences.|नोट्स से कोई शब्द लिखें। डेमो मोड में मेल खाने वाले वाक्य दिखेंगे।
Ask about your notes…|नोट्स के बारे में पूछें…
Ask|पूछें
Question|प्रश्न
Build your quiz|अपनी क्विज़ बनाएँ
Four choices per question, with evidence after scoring.|हर प्रश्न के चार विकल्प हैं। परिणाम के साथ मूल अंश भी देखें।
One blank per sentence. Difficulty changes how similar the choices are in length.|हर वाक्य में एक रिक्त स्थान है। कठिन स्तर पर विकल्पों की लंबाई मिलती-जुलती है।
Difficulty|कठिनाई
Questions|प्रश्नों की संख्या
Easy|आसान
Medium|मध्यम
Hard|कठिन
Start quiz|क्विज़ शुरू करें
Quiz results|क्विज़ का परिणाम
Smart revision|स्मार्ट दोहराई
New quiz|नई क्विज़
✓ Correct|✓ सही
✗ Review|✗ दोहराएँ
Your answer|आपका उत्तर
Correct answer|सही उत्तर
Study preferences|पढ़ाई की प्राथमिकताएँ
Switch theme|थीम बदलें
Privacy and storage|गोपनीयता और संग्रह
Saved on this device|इस डिवाइस पर सहेजा गया
Clear local data|स्थानीय डेटा मिटाएँ
Study library|अध्ययन संग्रह
Open a note to edit it or generate a summary.|नोट्स में बदलाव करने या सारांश बनाने के लिए उन्हें खोलें।
Quiz history|क्विज़ का इतिहास
Recent attempts first · Each quiz counts equally|हाल के प्रयास पहले · हर प्रयास का भार बराबर है
Complete a quiz to see your scores and track what needs practice.|अपने अंक और अभ्यास के विषय देखने के लिए क्विज़ पूरी करें।
Average|औसत
Latest|नवीनतम
Attempts|प्रयास
Quiz score|क्विज़ के अंक
Take a quiz|क्विज़ लें
Review missed topics|गलत उत्तरों के विषय दोहराएँ
No missed topics|कोई विषय बाकी नहीं है
Your review list is clear. Try a harder quiz next.|दोहराने के लिए कुछ बाकी नहीं है। अब कठिन क्विज़ आज़माएँ।
Take a quiz to build a personal review list.|अपनी दोहराई सूची बनाने के लिए क्विज़ लें।
Study notes|अध्ययन नोट्स
Close|बंद करें
Title|शीर्षक
Note title|नोट्स का शीर्षक
Import a PDF · up to 5 MB, 40 pages|पीडीएफ चुनें · अधिकतम 5 एमबी, 40 पृष्ठ
Notes|नोट्स
Paste at least 30 characters…|कम से कम 30 अक्षर पेस्ट करें…
Save notes|नोट्स सहेजें
Summarize|सारांश बनाएँ
Delete|मिटाएँ
Read notes|नोट्स पढ़ें
Practice weak topics|कमज़ोर विषयों का अभ्यास करें
Delete these notes and their quiz history?|ये नोट्स और इनका क्विज़ इतिहास मिटाएँ?
Erase all saved notes and progress?|सभी सहेजे गए नोट्स और प्रगति मिटाएँ?
Replacing the text will reset quiz history for this note. Continue?|पाठ बदलने से इस नोट का क्विज़ इतिहास हट जाएगा। आगे बढ़ें?
Untitled notes|बिना शीर्षक के नोट्स
Enter a question or keyword first.|पहले कोई सवाल या शब्द लिखें।
Browser storage full. Changes will last only this session.|ब्राउज़र में जगह नहीं है। बदलाव केवल इस सत्र में रहेंगे।
Use 30 to 30,000 characters.|30 से 30,000 अक्षर लिखें।
Choose a PDF up to 5 MB.|अधिकतम 5 एमबी की पीडीएफ चुनें।
Browser storage unavailable. Existing data was left untouched. Changes are temporary.|ब्राउज़र में सहेजना संभव नहीं है। पुराना डेटा सुरक्षित है। बदलाव अस्थायी हैं।
Server unavailable. Try again shortly.|सर्वर उपलब्ध नहीं है। थोड़ी देर बाद फिर कोशिश करें।
Unable to reach StudySpark. Reload to retry.|StudySpark से संपर्क नहीं हो सका। पेज फिर से लोड करें।
Invalid PDF header.|यह मान्य पीडीएफ नहीं है।
Choose a PDF file.|पीडीएफ फ़ाइल चुनें।
No selectable text found. Try a text PDF or paste your notes.|पढ़ने योग्य पाठ नहीं मिला। टेक्स्ट वाली पीडीएफ चुनें या नोट्स पेस्ट करें।
Use an unlocked, readable PDF with up to 40 pages and 30,000 characters.|बिना पासवर्ड वाली पीडीएफ चुनें जिसमें अधिकतम 40 पृष्ठ और 30,000 अक्षर हों।
PDF took too long. Try a shorter document.|पीडीएफ पढ़ने में अधिक समय लगा। छोटी फ़ाइल चुनें।
Too many requests. Please wait a minute.|बहुत से अनुरोध आए हैं। एक मिनट बाद फिर प्रयास करें।
Gemini quota reached. Try again later.|Gemini की उपयोग सीमा पूरी हो गई है। बाद में फिर प्रयास करें।
Gemini timed out. Try shorter notes.|Gemini ने समय पर जवाब नहीं दिया। छोटे नोट्स आज़माएँ।
Gemini unavailable. Retry or check the server key and model.|Gemini उपलब्ध नहीं है। थोड़ी देर बाद फिर प्रयास करें।
Use 30 to 30,000 characters of notes.|नोट्स में 30 से 30,000 अक्षर होने चाहिए।
Check your study settings or question.|अपना सवाल या सेटिंग्स जाँचें।
Add more detail or request fewer questions.|अधिक जानकारी दें या कम प्रश्न चुनें।
Unexpected response language. Please retry.|उत्तर सही भाषा में नहीं मिला। फिर प्रयास करें।
Could not verify the response format or its quotes against your notes. Try more context or fewer questions.|नोट्स से उत्तर की पुष्टि नहीं हो सकी। अधिक जानकारी दें या कम प्रश्न चुनें।`
    .split("\n")
    .map((row) => row.split("|")),
);
const t = (key) => (hindi() ? translations[key] || key : key);
