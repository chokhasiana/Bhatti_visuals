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

  content = content.replace(/updateContenpath, tempValue;/g, "updateContent(path, tempValue);");
  content = content.replace(/updateContenpath, reader\.result as string;/g, "updateContent(path, reader.result as string);");
  content = content.replace(/translateContenlang;/g, "translateContent(lang);");
  content = content.replace(/removeProjecproject\.id/g, "removeProject(project.id)");
  content = content.replace(/new WebSocke`/g, "new WebSocket(`");
  content = content.replace(/const \{\} = useEditor\(\);/g, "const { language, setLanguage } = useEditor();");

  if (content !== originalContent) {
    fs.writeFileSync(file, content, 'utf8');
    console.log(`Fixed ${file}`);
  }
});
