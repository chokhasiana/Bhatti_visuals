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

  content = content.replace(/split\('\./g, "split('.");
  content = content.replace(/alert\('Error sending inquiry\. Please try again later\.';/g, "alert('Error sending inquiry. Please try again later.');");
  content = content.replace(/encodeURIComponent\(contact\.address\}/g, "encodeURIComponent(contact.address)}");
  content = content.replace(/EditableTex\{/g, "EditableText({");
  content = content.replace(/updateProject\(project\.id, \{ title: e\.target\.value \}\}/g, "updateProject(project.id, { title: e.target.value })}");
  content = content.replace(/updateProject\(project\.id, \{ category: e\.target\.value \}\}/g, "updateProject(project.id, { category: e.target.value })}");
  content = content.replace(/updateProject\(project\.id, \{ description: e\.target\.value \}\}/g, "updateProject(project.id, { description: e.target.value })}");
  content = content.replace(/updateProject\(project\.id, \{ imageUrl: url \}\}/g, "updateProject(project.id, { imageUrl: url })}");
  content = content.replace(/updateContact\(\{ title: e\.target\.value \}\}/g, "updateContact({ title: e.target.value })}");
  content = content.replace(/updateContact\(\{ description: e\.target\.value \}\}/g, "updateContact({ description: e.target.value })}");
  content = content.replace(/updateContact\(\{ email: e\.target\.value \}\}/g, "updateContact({ email: e.target.value })}");
  content = content.replace(/updateContact\(\{ phone: e\.target\.value \}\}/g, "updateContact({ phone: e.target.value })}");
  content = content.replace(/updateContact\(\{ address: e\.target\.value \}\}/g, "updateContact({ address: e.target.value })}");
  content = content.replace(/translatedTitle\.split\(' '\.map/g, "translatedTitle.split(' ').map");
  content = content.replace(/alert\('Storage limit reached\. Please remove some projects or use smaller images to save your changes\.';/g, "alert('Storage limit reached. Please remove some projects or use smaller images to save your changes.');");
  content = content.replace(/clearTimeout\(translationTimeouts\.current\[timeoutKey\];/g, "clearTimeout(translationTimeouts.current[timeoutKey]);");
  content = content.replace(/alert\("The AI generated an invalid response\. Please try again or translate sections individually\.";/g, 'alert("The AI generated an invalid response. Please try again or translate sections individually.");');
  content = content.replace(/createRoot\(document\.getElementById\('root'!\)\.render\(/g, "createRoot(document.getElementById('root')!).render(");
  content = content.replace(/submitToGoogleSheedata: any \{/g, "submitToGoogleSheet(data: any) {");
  content = content.replace(/document\.createElemen'canvas';/g, "document.createElement('canvas');");
  content = content.replace(/reject\(new Error\('Could not get canvas context'\);/g, "reject(new Error('Could not get canvas context'));");
  content = content.replace(/rejecerr;/g, "reject(err);");

  if (content !== originalContent) {
    fs.writeFileSync(file, content, 'utf8');
    console.log(`Fixed ${file}`);
  }
});
