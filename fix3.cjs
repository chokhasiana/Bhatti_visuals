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
  content = content.replace(/EditableText\(\{/g, "export default function EditableText({");
  content = content.replace(/updateProject\(project\.id, \{ imageUrl: url \}\}/g, "updateProject(project.id, { imageUrl: url })}");
  content = content.replace(/setInputTex'';/g, "setInputText('');");
  content = content.replace(/alert\("AI Translation failed\. Please check your connection\.";/g, 'alert("AI Translation failed. Please check your connection.");');

  if (content !== originalContent) {
    fs.writeFileSync(file, content, 'utf8');
    console.log(`Fixed ${file}`);
  }
});
