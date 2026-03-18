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

  content = content.replace(/split\('\./g, "split('.')" );
  content = content.replace(/export default function export default function EditableText\(\{ path, value, className = '', as: Component = 'span' \}: EditableTextProps \{/g, "export default function EditableText({ path, value, className = '', as: Component = 'span' }: EditableTextProps) {");
  content = content.replace(/updateProject\(project\.id, \{ imageUrl: url \}\}/g, "updateProject(project.id, { imageUrl: url })}");
  content = content.replace(/onChange=\{\(e\) => handleImageUpload\(\{ url \) => updateProject\(project\.id, \{ imageUrl: url \}\}\}/g, "onChange={(e) => handleImageUpload(e, (url) => updateProject(project.id, { imageUrl: url }))}");
  content = content.replace(/onChange=\{\(e\) => handleImageUpload\(e, \(url\) => updateProject\(project\.id, \{ imageUrl: url \}\}\}/g, "onChange={(e) => handleImageUpload(e, (url) => updateProject(project.id, { imageUrl: url }))}");

  if (content !== originalContent) {
    fs.writeFileSync(file, content, 'utf8');
    console.log(`Fixed ${file}`);
  }
});
