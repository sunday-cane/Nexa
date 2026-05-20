const fs = require('fs');

let api = fs.readFileSync('src/lib/supabase/api.ts', 'utf8');
api = api.replace(
  `  const type = file.type.startsWith("video/")`,
  `  const mime = file.type || (ext.match(/^(jpg|jpeg|png|gif|webp)$/i) ? "image/" : ext.match(/^(mp4|webm|mov)$/i) ? "video/" : "");
  const type = mime.startsWith("video/")`
);
fs.writeFileSync('src/lib/supabase/api.ts', api);

let upload = fs.readFileSync('src/lib/media-upload.ts', 'utf8');
upload = upload.replace(
  `const file = raw.type.startsWith("image/") ? await scrubImageFile(raw) : raw;`,
  `const isImg = raw.type.startsWith("image/") || /\\.(jpg|jpeg|png|gif|webp)$/i.test(raw.name);
    const file = isImg ? await scrubImageFile(raw) : raw;`
);
fs.writeFileSync('src/lib/media-upload.ts', upload);
