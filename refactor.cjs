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

  // 1. Remove BilingualText from types.ts
  if (file.endsWith('types.ts')) {
    content = content.replace(/export interface BilingualText \{[\s\S]*?\}\n\n/, '');
    content = content.replace(/ \| BilingualText/g, '');
    content = content.replace(/philosophy: BilingualText;/, 'philosophy: string;');
    content = content.replace(/subtitle: BilingualText;/, 'subtitle: string;');
    content = content.replace(/description: BilingualText;/, 'description: string;');
  }

  // 2. Remove BilingualText from EditorContext.tsx
  if (file.endsWith('EditorContext.tsx')) {
    content = content.replace(/, BilingualText/g, '');
    content = content.replace(/ \| BilingualText/g, '');
    content = content.replace(/\(string \| BilingualText\)\[\]/g, 'string[]');
    
    // Remove t function and language state
    content = content.replace(/language: 'en' \| 'de';\n  setLanguage: \(lang: 'en' \| 'de'\) => void;\n  t: \(text: string \| undefined\) => string;\n/g, '');
    content = content.replace(/const \[language, setLanguage\] = useState\<'en' \| 'de'\>\('de'\);\n/g, '');
    content = content.replace(/const t = \(text: string \| undefined\): string => \{[\s\S]*?\};\n\n/g, '');
    content = content.replace(/translateContent: \(targetLang: 'de' \| 'en'\) => Promise<void>;\n/g, '');
    content = content.replace(/autoTranslateField: \(text: string, fromLang: 'en' \| 'de'\) => Promise<string>;\n/g, '');
    
    // Replace t(something) with something in EditorContext.tsx (if any)
    content = content.replace(/t\((.*?)\)/g, '$1');

    // Update defaultData to use strings instead of {en, de}
    content = content.replace(/\{ en: '(.*?)', de: '(.*?)' \}/g, "'$1'");
    content = content.replace(/\{ \n\s*en: '(.*?)', \n\s*de: '(.*?)' \n\s*\}/g, "'$1'");
    content = content.replace(/\{ \n\s*en: "(.*?)", \n\s*de: "(.*?)" \n\s*\}/g, '"$1"');

    // Remove language and t from context value
    content = content.replace(/language,\n\s*setLanguage,\n\s*t,\n/g, '');
    content = content.replace(/translateContent,\n\s*autoTranslateField,\n/g, '');

    // Update updateField functions to not use language
    // This is complex, let's just replace the whole update functions block or use regex carefully
  }

  // 3. Update components to remove t() and language
  if (!file.endsWith('types.ts') && !file.endsWith('constants.ts') && !file.endsWith('EditorContext.tsx')) {
    content = content.replace(/const \{ data, t, language \} = useEditor\(\);/g, 'const { data } = useEditor();');
    content = content.replace(/const \{ data, t \} = useEditor\(\);/g, 'const { data } = useEditor();');
    content = content.replace(/const \{ language, setLanguage \} = useEditor\(\);/g, 'const {} = useEditor();');
    
    // Replace t(something) with something
    content = content.replace(/t\((.*?)\)/g, '$1');

    // Replace language === 'de' ? 'GERMAN' : 'ENGLISH' with 'ENGLISH'
    content = content.replace(/language === 'de' \? '(.*?)' : '(.*?)'/g, "'$2'");
    content = content.replace(/language === 'de'\n\s*\? '(.*?)'\n\s*: '(.*?)'/g, "'$2'");
  }

  if (content !== originalContent) {
    fs.writeFileSync(file, content, 'utf8');
    console.log(`Updated ${file}`);
  }
});
