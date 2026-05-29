const fs = require('fs');
const path = require('path');

function scan(dir) {
  fs.readdirSync(dir).forEach(file => {
    const p = path.join(dir, file);
    if (file === 'node_modules' || file === '.expo' || file === '.git' || file === 'android' || file === 'ios') return;
    if (fs.statSync(p).isDirectory()) {
      scan(p);
    } else if (p.endsWith('.tsx') || p.endsWith('.ts')) {
      const content = fs.readFileSync(p, 'utf8');
      const match = content.match(/import[\s\S]*?from\s*['"]react-native['"]/g);
      if (match) {
        match.forEach(m => {
          if (m.includes('SafeAreaView')) {
            console.log("FOUND IN", p, ":\n", m);
          }
        });
      }
    }
  });
}

scan('.');
