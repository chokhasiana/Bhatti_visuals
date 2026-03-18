const fs = require('fs');
const path = require('path');

const walkSync = (dir, filelist = []) => {
  fs.readdirSync(dir).forEach(file => {
    const dirFile = path.join(dir, file);
    try {
      filelist = walkSync(dirFile, filelist);
    } catch (err) {
      if (err.code === 'ENOTDIR' || err.code === 'EBADF') filelist.push(dirFile);
    }
  });
  return filelist;
};

const files = walkSync('./src').filter(f => f.endsWith('.tsx') || f.endsWith('.ts'));

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let originalContent = content;

  content = content.replace(/useEffec\( =>/g, 'useEffect(() =>');
  content = content.replace(/spli'/g, "split('");
  content = content.replace(/Contac \{/g, 'Contact() {');
  content = content.replace(/encodeURIComponencontact/g, 'encodeURIComponent(contact');
  content = content.replace(/preventDefaul;/g, 'preventDefault();');
  content = content.replace(/updateContac\{/g, 'updateContact({');
  content = content.replace(/aler'/g, "alert('");
  content = content.replace(/aler"/g, 'alert("');
  content = content.replace(/setTimeou\( =>/g, 'setTimeout(() =>');
  content = content.replace(/clearTimeoutranslationTimeouts/g, 'clearTimeout(translationTimeouts');
  content = content.replace(/parseIn/g, 'parseInt(');
  content = content.replace(/parseFloa/g, 'parseFloat(');
  content = content.replace(/LiveCha \{/g, 'LiveChat() {');
  content = content.replace(/setInputTexe\.target\.value\}/g, 'setInputText(e.target.value)}');
  content = content.replace(/useContexEditorContext/g, 'useContext(EditorContext)');
  content = content.replace(/useContexAppContext/g, 'useContext(AppContext)');
  content = content.replace(/translateTextext: string, from: 'en' \| 'de', to: 'en' \| 'de'/g, "translateText(text: string, from: 'en' | 'de', to: 'en' | 'de')");
  content = content.replace(/translateTexvalue, lang, targetLang;/g, 'translateText(value, lang, targetLang);');
  content = content.replace(/updateContentargetPath, translated;/g, 'updateContent(targetPath, translated);');
  content = content.replace(/getContex'2d'/g, "getContext('2d')");
  content = content.replace(/rejecnew Error/g, 'reject(new Error');
  content = content.replace(/ActiveSpreadshee\.getActiveShee;/g, 'ActiveSpreadsheet().getActiveSheet();');
  content = content.replace(/createTextOutpuJSON/g, 'createTextOutput(JSON');
  content = content.replace(/toString\( \}\)/g, 'toString() })');
  content = content.replace(/doPose \{/g, 'doPost(e) {');
  content = content.replace(/createRoodocument/g, 'createRoot(document');
  content = content.replace(/updateProjecproject/g, 'updateProject(project');
  content = content.replace(/AppConten \{/g, 'AppContent() {');

  if (content !== originalContent) {
    fs.writeFileSync(file, content, 'utf8');
    console.log(`Fixed ${file}`);
  }
});
